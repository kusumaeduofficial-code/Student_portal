from flask_jwt_extended import get_jwt_identity, jwt_required
from functools import wraps
from extensions import db
from bson import ObjectId
from datetime import datetime

def role_required(required_role):
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            user_id = get_jwt_identity()
            user = db.students.find_one({"_id": ObjectId(user_id)})
            if not user:
                return {"message": "User not found"}, 404
            if user.get("role") != required_role:
                return {"message": f"Access forbidden: requires {required_role} role"}, 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator

def serialize_user(user):
    if "_id" in user and isinstance(user["_id"], ObjectId):
        user["_id"] = str(user["_id"])
    if "dob" in user and isinstance(user["dob"], datetime):
        user["dob"] = user["dob"].isoformat()
    return user

def admin_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = get_jwt_identity()
        user = db.students.find_one({"_id": ObjectId(user_id)})
        if not user or user.get("role") != "admin":
            return {"message": "Access forbidden: Admins only"}, 403
        return fn(*args, **kwargs)
    return wrapper
