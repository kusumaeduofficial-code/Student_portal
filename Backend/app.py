# app.py
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
from datetime import timedelta
import os
from extensions import init_db, db

# Load env variables
load_dotenv()

app = Flask(__name__)

CORS(app)
# JWT Configuration
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=1)
jwt = JWTManager(app)

# Initialize DB
init_db(app)

# Import and register namespaces
from auth import auth_ns
from admin import admin_ns
from feedback import feedback_ns
from profile import profile_ns
from courses import course_ns

from flask_restx import Api

api = Api(app)
api.add_namespace(auth_ns, path='/auth')
api.add_namespace(admin_ns, path='/admin')
api.add_namespace(feedback_ns, path='/feedback')
api.add_namespace(profile_ns, path='/profile')
api.add_namespace(course_ns, path='/courses')

if __name__ == "__main__":
    app.run(debug=True)
