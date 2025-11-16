import os
from openai import OpenAI
from datetime import datetime, timedelta
import json
import hashlib

class AIService:
    """AI service for generating recommendations and insights"""
    
    def __init__(self):
        api_key = os.getenv('OPENAI_API_KEY', 'lm-studio')
        base_url = os.getenv('OPENAI_BASE_URL', None)
        
        # Use LM Studio local endpoint if configured
        if base_url:
            self.client = OpenAI(api_key=api_key, base_url=base_url)
        elif api_key and api_key != 'lm-studio':
            self.client = OpenAI(api_key=api_key)
        else:
            self.client = None
            
        self.model = os.getenv('OPENAI_MODEL', 'gpt-3.5-turbo')
        
        # Simple in-memory cache
        self.cache = {}
        self.cache_timeout = timedelta(minutes=5)
    
    def _get_cache_key(self, *args):
        """Generate a cache key from function arguments"""
        # Create a hash of the arguments
        key_string = json.dumps(args, sort_keys=True, default=str)
        return hashlib.md5(key_string.encode()).hexdigest()
    
    def _get_from_cache(self, key):
        """Get value from cache if not expired"""
        if key in self.cache:
            cached_item = self.cache[key]
            if datetime.utcnow() - cached_item['timestamp'] < self.cache_timeout:
                return cached_item['value']
            else:
                # Remove expired item
                del self.cache[key]
        return None
    
    def _set_cache(self, key, value):
        """Set value in cache with timestamp"""
        self.cache[key] = {
            'value': value,
            'timestamp': datetime.utcnow()
        }
    
    def generate_daily_advice(self, sleep_logs, productivity_logs, user_id):
        """Generate personalized daily advice based on sleep and productivity data"""
        
        # Create cache key
        cache_key = self._get_cache_key('daily_advice', user_id, len(sleep_logs), len(productivity_logs))
        
        # Try to get from cache first
        cached_result = self._get_from_cache(cache_key)
        if cached_result:
            print("Returning cached daily advice")
            return cached_result
        
        if not self.client:
            result = self._fallback_advice(sleep_logs, productivity_logs)
            self._set_cache(cache_key, result)
            return result
        
        # Prepare context from user data
        context = self._prepare_context(sleep_logs, productivity_logs)
        
        prompt = f"""You are a compassionate AI sleep and productivity coach. Based on the user's recent data:

{context}

Provide a brief, personalized recommendation (2-3 sentences) to help them improve their sleep quality and productivity. Be encouraging and specific. Focus on actionable advice."""
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a helpful sleep and productivity coach focused on student wellness."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=150,
                temperature=0.7
            )
            
            result = response.choices[0].message.content.strip()
            self._set_cache(cache_key, result)
            return result
        
        except Exception as e:
            print(f"OpenAI API error: {str(e)}")
            result = self._fallback_advice(sleep_logs, productivity_logs)
            self._set_cache(cache_key, result)
            return result
    
    def chat_response(self, user_query, user_id):
        """Generate chat response for quick tips"""
        
        # Create cache key
        cache_key = self._get_cache_key('chat_response', user_query, user_id)
        
        # Try to get from cache first
        cached_result = self._get_from_cache(cache_key)
        if cached_result:
            print("Returning cached chat response")
            return cached_result
        
        if not self.client:
            result = self._fallback_chat_response(user_query)
            self._set_cache(cache_key, result)
            return result
        
        prompt = f"""You are a friendly AI assistant specializing in sleep hygiene and productivity tips for students. 
        
User question: {user_query}

Provide a helpful, concise response (2-3 sentences) with actionable advice."""
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a supportive wellness coach for students."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=150,
                temperature=0.7
            )
            
            result = response.choices[0].message.content.strip()
            self._set_cache(cache_key, result)
            return result
        
        except Exception as e:
            print(f"OpenAI API error: {str(e)}")
            result = self._fallback_chat_response(user_query)
            self._set_cache(cache_key, result)
            return result
    
    def predict_low_focus_days(self, sleep_logs, productivity_logs):
        """Predict potential low-focus days based on patterns"""
        
        if len(sleep_logs) < 1:
            return {
                'prediction': 'insufficient_data',
                'message': 'Start tracking your sleep to receive personalized insights',
                'preventive_strategies': [
                    'Begin by logging at least 3 nights of sleep data',
                    'Track your daily productivity levels',
                    'Check back here for AI-powered predictions'
                ]
            }
        
        # Handle limited data (1-2 entries) with a disclaimer
        if len(sleep_logs) < 3:
            limited_avg_quality = sum(log['sleep_quality'] for log in sleep_logs) / len(sleep_logs)
            limited_avg_duration = sum(log['duration_hours'] for log in sleep_logs) / len(sleep_logs)
            
            strategies = [
                f'Currently analyzing {len(sleep_logs)} sleep log(s). Add more data for better insights.',
            ]
            
            if limited_avg_quality < 3:
                strategies.append('Early data suggests lower sleep quality. Focus on consistent sleep schedule.')
            if limited_avg_duration < 7:
                strategies.append('Consider aiming for 7-9 hours of sleep per night.')
            
            return {
                'prediction': 'preliminary',
                'recent_sleep_quality': round(limited_avg_quality, 2),
                'recent_sleep_duration': round(limited_avg_duration, 2),
                'preventive_strategies': strategies,
                'message': 'Preliminary analysis available. Add more sleep logs for accurate predictions.'
            }
        
        # Analyze recent sleep quality
        recent_avg_quality = sum(log['sleep_quality'] for log in sleep_logs[:3]) / 3
        recent_avg_duration = sum(log['duration_hours'] for log in sleep_logs[:3]) / 3
        
        # Determine risk level
        risk_level = 'low'
        strategies = []
        
        if recent_avg_quality < 3:
            risk_level = 'high'
            strategies.append("Your recent sleep quality is low. Try to maintain a consistent sleep schedule.")
            strategies.append("Consider reducing screen time 1 hour before bed.")
        
        if recent_avg_duration < 6:
            risk_level = 'high' if risk_level == 'high' else 'medium'
            strategies.append("You're not getting enough sleep. Aim for 7-9 hours per night.")
        
        if recent_avg_duration > 9.5:
            strategies.append("Oversleeping detected. Try to maintain a more consistent wake time.")
        
        if risk_level == 'low':
            strategies.append("Your sleep patterns look good! Keep up the healthy habits.")
        
        return {
            'prediction': risk_level,
            'recent_sleep_quality': round(recent_avg_quality, 2),
            'recent_sleep_duration': round(recent_avg_duration, 2),
            'preventive_strategies': strategies,
            'message': f"Based on recent data, you have a {risk_level} risk of low focus days."
        }
    
    def _prepare_context(self, sleep_logs, productivity_logs):
        """Prepare context string from user data"""
        
        if not sleep_logs:
            return "No recent sleep data available."
        
        recent_sleep = sleep_logs[:3]
        avg_quality = sum(log['sleep_quality'] for log in recent_sleep) / len(recent_sleep)
        avg_duration = sum(log['duration_hours'] for log in recent_sleep) / len(recent_sleep)
        
        context = f"Recent sleep: Average {avg_duration:.1f} hours per night, quality rating {avg_quality:.1f}/5."
        
        if productivity_logs:
            recent_prod = productivity_logs[:3]
            avg_prod = sum(log['productivity_score'] for log in recent_prod) / len(recent_prod)
            context += f" Productivity score: {avg_prod:.1f}/10."
        
        return context
    
    def _fallback_advice(self, sleep_logs, productivity_logs):
        """Fallback advice when OpenAI is unavailable"""
        
        if not sleep_logs:
            return "Start tracking your sleep consistently to receive personalized recommendations!"
        
        recent = sleep_logs[0]
        
        if recent['sleep_quality'] < 3:
            return "Your recent sleep quality is low. Try establishing a consistent bedtime routine and reducing screen time before bed."
        elif recent['duration_hours'] < 6:
            return "You're not getting enough sleep. Aim for 7-9 hours per night to improve focus and energy levels."
        elif recent['duration_hours'] > 9:
            return "Oversleeping can reduce productivity. Try setting a consistent wake-up time, even on weekends."
        else:
            return "Your sleep patterns look healthy! Maintain consistency and consider tracking how it affects your daily productivity."
    
    def _fallback_chat_response(self, query):
        """Fallback chat response"""
        
        query_lower = query.lower()
        
        if 'sleep' in query_lower or 'insomnia' in query_lower:
            return "For better sleep: maintain a consistent schedule, avoid caffeine after 2 PM, and create a relaxing bedtime routine. Your bedroom should be cool, dark, and quiet."
        elif 'focus' in query_lower or 'concentrate' in query_lower:
            return "To improve focus: ensure 7-9 hours of quality sleep, take regular breaks using the Pomodoro technique, and minimize distractions during study sessions."
        elif 'stress' in query_lower or 'anxiety' in query_lower:
            return "To manage stress: practice deep breathing exercises, maintain regular sleep patterns, and consider brief meditation sessions. Quality sleep is crucial for emotional regulation."
        else:
            return "I'm here to help with sleep and productivity tips! Ask me about sleep hygiene, focus techniques, or managing stress."
