from pymongo import MongoClient
from datetime import datetime

db = None
client = None

def init_db(app):
    """Initialize MongoDB connection"""
    global db, client
    try:
        client = MongoClient(app.config['MONGODB_URI'])
        db = client.get_database()
        print("✓ Database connected successfully")
        
        # Create indexes for better performance
        create_indexes()
        
    except Exception as e:
        print(f"✗ Database connection failed: {str(e)}")
        raise

def create_indexes():
    """Create database indexes for optimal performance"""
    global db
    
    # Sleep data indexes
    db.sleep_logs.create_index([("user_id", 1), ("date", -1)])
    db.sleep_logs.create_index([("date", -1)])
    
    # Productivity data indexes
    db.productivity_logs.create_index([("user_id", 1), ("date", -1)])
    
    # User indexes
    db.users.create_index([("email", 1)], unique=True)
    
    print("✓ Database indexes created")

def get_db():
    """Get database instance"""
    return db

def close_db():
    """Close database connection"""
    global client
    if client:
        client.close()
        print("✓ Database connection closed")
