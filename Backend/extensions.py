# extensions.py
from pymongo import MongoClient
import os

db = None

def init_db(app):
    global db
    mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017/student_portal")
    client = MongoClient(mongo_uri)
    db = client.get_database()
