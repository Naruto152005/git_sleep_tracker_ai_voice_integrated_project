from flask import Blueprint, request, jsonify
from database.db_connection import get_db
from models.models import AIRecommendation
from services.ai_service import AIService
from datetime import datetime, timedelta

ai_coach_bp = Blueprint('ai_coach', __name__)
ai_service = AIService()

@ai_coach_bp.route('/recommendation/<user_id>', methods=['GET'])
def get_daily_recommendation(user_id):
    """Get daily AI-generated recommendation"""
    try:
        db = get_db()
        
        # Get user's recent data (limit to 7 days for performance)
        sleep_logs = list(db.sleep_logs.find({
            'user_id': user_id
        }).sort('date', -1).limit(7))
        
        prod_logs = list(db.productivity_logs.find({
            'user_id': user_id
        }).sort('date', -1).limit(7))
        
        # Generate AI recommendation
        recommendation = ai_service.generate_daily_advice(sleep_logs, prod_logs, user_id)
        
        # Save recommendation
        rec_doc = AIRecommendation.create_recommendation(
            user_id=user_id,
            recommendation_type='daily',
            content=recommendation,
            priority='medium'
        )
        db.ai_recommendations.insert_one(rec_doc)
        
        return jsonify({
            'recommendation': recommendation,
            'generated_at': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        print(f"Error in AI recommendation: {str(e)}")
        # Return a fallback response instead of error
        return jsonify({
            'recommendation': 'Welcome! Start tracking your sleep to get personalized recommendations.',
            'generated_at': datetime.utcnow().isoformat()
        }), 200

@ai_coach_bp.route('/chat', methods=['POST'])
def chat_assistant():
    """Quick-tip chat assistant"""
    try:
        data = request.get_json()
        user_query = data.get('query', '')
        user_id = data.get('user_id')
        
        if not user_query:
            return jsonify({'error': 'Query is required'}), 400
        
        print(f"Chat query received: {user_query}")
        
        # Get AI response
        response = ai_service.chat_response(user_query, user_id)
        
        print(f"Chat response: {response}")
        
        return jsonify({
            'response': response,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        print(f"Error in chat: {str(e)}")
        # Return fallback response
        fallback = ai_service._fallback_chat_response(user_query if 'user_query' in locals() else '')
        return jsonify({
            'response': fallback,
            'timestamp': datetime.utcnow().isoformat()
        }), 200

@ai_coach_bp.route('/insights/<user_id>', methods=['GET'])
def get_predictive_insights(user_id):
    """Get predictive insights about low-focus days"""
    try:
        db = get_db()
        
        # Get historical data (limit to 30 days for performance)
        sleep_logs = list(db.sleep_logs.find({
            'user_id': user_id
        }).sort('date', -1).limit(30))
        
        prod_logs = list(db.productivity_logs.find({
            'user_id': user_id
        }).sort('date', -1).limit(30))
        
        # Generate predictive insights
        insights = ai_service.predict_low_focus_days(sleep_logs, prod_logs)
        
        return jsonify({
            'insights': insights,
            'generated_at': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ai_coach_bp.route('/recommendations/<user_id>', methods=['GET'])
def get_all_recommendations(user_id):
    """Get all recommendations for a user"""
    try:
        db = get_db()
        
        days = int(request.args.get('days', 7))
        start_date = datetime.utcnow() - timedelta(days=days)
        
        recommendations = list(db.ai_recommendations.find({
            'user_id': user_id,
            'created_at': {'$gte': start_date}
        }).sort('created_at', -1))
        
        for rec in recommendations:
            rec['_id'] = str(rec['_id'])
        
        return jsonify({
            'count': len(recommendations),
            'recommendations': recommendations
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
