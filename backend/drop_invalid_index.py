"""
Script to drop invalid user_id index from MongoDB
Run this once to fix the duplicate key error
"""
from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

# Connect to MongoDB
MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/sleep_coach_db')
client = MongoClient(MONGODB_URI)
db = client.get_database()

try:
    # Drop the invalid user_id index
    db.users.drop_index('user_id_1')
    print("✓ Successfully dropped user_id_1 index")
except Exception as e:
    print(f"Note: {str(e)}")

# List remaining indexes
print("\nCurrent indexes on users collection:")
for index in db.users.list_indexes():
    print(f"  - {index['name']}: {index.get('key', {})}")

client.close()
print("\n✓ Done! You can now restart your Flask app.")
