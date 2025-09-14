from flask import request
from flask_restx import Namespace, Resource
from utils import role_required, serialize_user
from extensions import db
from flask_jwt_extended import get_jwt_identity
import bcrypt
from bson import ObjectId
import cloudinary
import cloudinary.uploader
from config import Config

cloudinary.config(url=Config.CLOUDINARY_URL)

profile_ns = Namespace('profile', description="Student profile APIs")

@profile_ns.route('/')
class Profile(Resource):
    @role_required("student")
    def get(self):
        user_id = get_jwt_identity()
        user = db.students.find_one({"_id": ObjectId(user_id)})
        return serialize_user(user), 200

    @role_required("student")
    def put(self):
        data = request.json
        user_id = get_jwt_identity()
        update_data = {}

        if "name" in data:
            update_data["name"] = data["name"]
        if "phone" in data:
            update_data["phone"] = data["phone"]
        if "dob" in data:
            update_data["dob"] = data["dob"]
        if "address" in data:
            update_data["address"] = data["address"]

        db.students.update_one({"_id": ObjectId(user_id)}, {"$set": update_data})
        return {"message": "Profile updated successfully"}, 200

@profile_ns.route('/change-password')
class ChangePassword(Resource):
    @role_required("student")
    def post(self):
        data = request.json
        user_id = get_jwt_identity()
        current_pw = data.get("current_password")
        new_pw = data.get("new_password")

        user = db.students.find_one({"_id": ObjectId(user_id)})
        if not bcrypt.checkpw(current_pw.encode("utf-8"), user["password"].encode("utf-8")):
            return {"message": "Current password is incorrect"}, 401

        password_regex = r"^(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})"
        if not re.match(password_regex, new_pw):
            return {"message": "Password must be at least 8 characters, include number & special char"}, 400

        hashed_pw = bcrypt.hashpw(new_pw.encode("utf-8"), bcrypt.gensalt())
        db.students.update_one({"_id": ObjectId(user_id)}, {"$set": {"password": hashed_pw.decode("utf-8")}})
        return {"message": "Password updated successfully"}, 200

@profile_ns.route('/upload-pic')
class UploadPic(Resource):
    @role_required("student")
    def post(self):
        file = request.files.get("file")
        if not file:
            return {"message": "No file uploaded"}, 400

        result = cloudinary.uploader.upload(file)
        url = result.get("secure_url")
        user_id = get_jwt_identity()
        db.students.update_one({"_id": ObjectId(user_id)}, {"$set": {"profile_pic": url}})
        return {"message": "Profile picture updated", "url": url}, 200
