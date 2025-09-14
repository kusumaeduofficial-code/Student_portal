import bcrypt
from flask import request
from flask_restx import Namespace, Resource, fields
from flask_jwt_extended import create_access_token
from extensions import db
import re

auth_ns = Namespace('auth', description='Authentication APIs')

student_model = auth_ns.model('Student', {
    'name': fields.String(required=True),
    'email': fields.String(required=True),
    'password': fields.String(required=True),
})

login_model = auth_ns.model('Login', {
    'email': fields.String(required=True),
    'password': fields.String(required=True),
    'role': fields.String(required=True, enum=['student', 'admin'], default='student')
})

@auth_ns.route('/register')
class Register(Resource):
    def post(self):
        data = request.json
        name = data.get("name", "").strip()
        email = data.get("email", "").strip()
        password = data.get("password", "").strip()

        email_regex = r"[^@]+@[^@]+\.[^@]+"
        if not re.match(email_regex, email):
            return {"message": "Invalid email format"}, 400

        password_regex = r"^(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})"
        if not re.match(password_regex, password):
            return {"message": "Password must be at least 8 characters long, include a number and a special character"}, 400

        if db.students.find_one({"email": email}):
            return {"message": "Email already exists"}, 400

        hashed_pw = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())
        student = {
            "name": name,
            "email": email,
            "password": hashed_pw.decode("utf-8"),
            "profile_pic": "",
            "role": "student"
        }
        db.students.insert_one(student)
        return {"message": "Student registered successfully"}, 201


@auth_ns.route('/login')
class Login(Resource):
    @auth_ns.expect(login_model)
    def post(self):
        data = request.json
        email = data.get("email", "").strip()
        password = data.get("password", "").strip()
        role = data.get("role", "student").strip()

        user = db.students.find_one({"email": email, "role": role})
        if not user:
            return {"message": "User not found or role mismatch"}, 404

        if not bcrypt.checkpw(password.encode("utf-8"), user["password"].encode("utf-8")):
            return {"message": "Invalid password"}, 401

        access_token = create_access_token(identity=str(user["_id"]))
        return {"access_token": access_token, "role": role}, 200
