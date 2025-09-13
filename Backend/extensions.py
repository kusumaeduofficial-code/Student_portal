from flask_jwt_extended import JWTManager
from flask_restx import Api
from pymongo import MongoClient

jwt = JWTManager()
api = Api()
client = None  # initialize later
db = None      # initialize later
