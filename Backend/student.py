from flask import request
from flask_restx import Namespace, Resource, fields
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from bson import ObjectId
import cloudinary.uploader

student_ns = Namespace('student', description='Student profile APIs')

profile_model = student_ns.model('Profile', {
    'name': fields.String,
    'email': fields.String,
    'profile_pic': fields.String,
})

@student_ns.route("/profile")
class Profile(Resource):
    @student_ns.doc(security="Bearer Auth")
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        student = db.students.find_one(
            {"_id": ObjectId(user_id)}, {"password": 0}
        )
        if not student:
            return {"message": "Student not found"}, 404

        student["_id"] = str(student["_id"])
        # Ensure profile_pic is included
        if "profile_pic" not in student:
            student["profile_pic"] = ""
        return student, 200

@student_ns.route("/profile/upload")
class UploadProfile(Resource):
    @jwt_required()
    def post(self):
        data = request.json
        user_id = get_jwt_identity()
        db.students.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"profile_pic": data.get("profile_pic", "")}}
        )
        return {"message": "Profile picture updated"}, 200