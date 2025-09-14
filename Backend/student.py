from flask_restx import Namespace, Resource, fields
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from bson import ObjectId
import bcrypt
from datetime import datetime
from utils import serialize_user  # utility to serialize data

student_ns = Namespace('student', description='Student profile APIs')

# Model definitions
change_password_model = student_ns.model("ChangePassword", {
    "current_password": fields.String(required=True),
    "new_password": fields.String(required=True),
})

profile_model = student_ns.model("Profile", {
    "name": fields.String(required=True),
    "email": fields.String(required=True),
    "phone": fields.String,
    "dob": fields.String,
    "address": fields.String,
    "profile_pic": fields.String,
})

@student_ns.route('/profile')
class StudentProfile(Resource):
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        user = db.students.find_one({"_id": ObjectId(user_id)})
        if not user:
            return {"message": "User not found"}, 404

        return jsonify(serialize_user(user))

    @jwt_required()
    @student_ns.expect(profile_model)
    def put(self):
        """Update student profile"""
        user_id = get_jwt_identity()
        data = request.json
        update_fields = {
            "name": data.get("name"),
            "phone": data.get("phone"),
            "dob": data.get("dob"),
            "address": data.get("address"),
            "profile_pic": data.get("profile_pic"),
            "updated_at": datetime.utcnow()
        }
        db.students.update_one({"_id": ObjectId(user_id)}, {"$set": update_fields})
        return {"message": "Profile updated successfully"}, 200

@student_ns.route('/profile/upload')
class UploadProfile(Resource):
    @jwt_required()
    def post(self):
        data = request.json
        user_id = get_jwt_identity()
        db.students.update_one({"_id": ObjectId(user_id)}, {"$set": {"profile_pic": data.get("profile_pic", "")}})
        return {"message": "Profile picture updated"}, 200

@student_ns.route('/profile/change-password')
class ChangePassword(Resource):
    @jwt_required()
    @student_ns.expect(change_password_model)
    def post(self):
        """Change student password"""
        user_id = get_jwt_identity()
        data = request.json
        user = db.students.find_one({"_id": ObjectId(user_id)})
        if not user:
            return {"message": "User not found"}, 404

        if not bcrypt.checkpw(data["current_password"].encode("utf-8"), user["password"].encode("utf-8")):
            return {"message": "Current password is incorrect"}, 400

        import re
        if len(data["new_password"]) < 8 or not re.search(r'[0-9]', data["new_password"]) or not re.search(r'[!@#$%^&*]', data["new_password"]):
            return {"message": "Password must be at least 8 characters and include a number and special character"}, 400

        hashed_pw = bcrypt.hashpw(data["new_password"].encode("utf-8"), bcrypt.gensalt())
        db.students.update_one({"_id": ObjectId(user_id)}, {"$set": {"password": hashed_pw.decode("utf-8"), "updated_at": datetime.utcnow()}})
        return {"message": "Password changed successfully"}, 200
