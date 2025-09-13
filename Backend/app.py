from flask import Flask
from flask_cors import CORS
from config import Config
import cloudinary
from extensions import jwt, api, client, db


authorizations = {
    'Bearer Auth': {
        'type': 'apiKey',
        'in': 'header',
        'name': 'Authorization'
    }
}


app = Flask(__name__)
app.config.from_object(Config)

# Initialize JWT
jwt.init_app(app)

# Initialize MongoDB
from pymongo import MongoClient
client = MongoClient(app.config['MONGO_URI'])
db = client.get_database()

# Assign to extensions for reuse
import sys
sys.modules['extensions'].client = client
sys.modules['extensions'].db = db

# Initialize Cloudinary
cloudinary.config(
    cloud_name=app.config['CLOUD_NAME'],
    api_key=app.config['API_KEY'],
    api_secret=app.config['API_SECRET']
)

# Initialize API
api.init_app(app)

CORS(app)

api.authorizations = authorizations
api.security = 'Bearer Auth'

# Register namespaces here
from auth import auth_ns
from student import student_ns
from admin import admin_ns
from feedback import feedback_ns

api.add_namespace(auth_ns, path='/auth')
api.add_namespace(student_ns, path='/student')
api.add_namespace(admin_ns, path="/admin")
api.add_namespace(feedback_ns, path="/feedback")

if __name__ == "__main__":
    app.run(debug=True)
