from flask import Blueprint, request, jsonify
from database.db_connection import get_db
from models.models import User
import jwt
import os
from datetime import datetime, timedelta

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        data = request.get_json()
        
        email = data.get('email')
        name = data.get('name')
        
        if not email or not name:
            return jsonify({'error': 'Email and name are required'}), 400
        
        db = get_db()
        
        # Check if user exists
        existing_user = db.users.find_one({'email': email})
        if existing_user:
            return jsonify({'error': 'User already exists'}), 409
        
        # Create new user
        user_doc = User.create_user(email, name)
        result = db.users.insert_one(user_doc)
        
        # Generate JWT token
        token = generate_token(str(result.inserted_id))
        
        return jsonify({
            'message': 'User registered successfully',
            'user_id': str(result.inserted_id),
            'token': token
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """Login user"""
    try:
        data = request.get_json()
        email = data.get('email')
        
        if not email:
            return jsonify({'error': 'Email is required'}), 400
        
        db = get_db()
        user = db.users.find_one({'email': email})
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Generate JWT token
        token = generate_token(str(user['_id']))
        
        return jsonify({
            'message': 'Login successful',
            'user_id': str(user['_id']),
            'name': user['name'],
            'token': token
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/google-auth', methods=['POST'])
def google_auth():
    """Google OAuth authentication"""
    try:
        data = request.get_json()
        
        email = data.get('email')
        name = data.get('name')
        google_id = data.get('google_id')
        
        if not email or not google_id:
            return jsonify({'error': 'Email and Google ID are required'}), 400
        
        db = get_db()
        
        # Check if user exists
        user = db.users.find_one({'email': email})
        
        if user:
            # Update Google ID if needed
            if not user.get('google_id'):
                db.users.update_one(
                    {'_id': user['_id']},
                    {'$set': {'google_id': google_id}}
                )
            user_id = str(user['_id'])
        else:
            # Create new user
            user_doc = User.create_user(email, name, google_id)
            result = db.users.insert_one(user_doc)
            user_id = str(result.inserted_id)
        
        # Generate JWT token
        token = generate_token(user_id)
        
        return jsonify({
            'message': 'Authentication successful',
            'user_id': user_id,
            'token': token
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def generate_token(user_id):
    """Generate JWT token"""
    payload = {
        'user_id': user_id,
        'exp': datetime.utcnow() + timedelta(days=30)
    }
    secret_key = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    token = jwt.encode(payload, secret_key, algorithm='HS256')
    return token
