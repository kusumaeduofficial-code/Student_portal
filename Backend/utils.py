from flask_jwt_extended import get_jwt_identity, jwt_required
from functools import wraps
from extensions import db
from bson import ObjectId

def role_required(required_role):
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            user_id = get_jwt_identity()
            user = db.students.find_one({"_id": ObjectId(user_id)})
            if not user or user.get("role") != required_role:
                return {"message": "Access forbidden: insufficient privileges"}, 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator
