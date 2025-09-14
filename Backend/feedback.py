from flask_restx import Namespace, Resource, fields
from flask import request
from extensions import db
from utils import jwt_required, get_jwt_identity
from bson import ObjectId

feedback_ns = Namespace('feedback', description="Feedback APIs")

feedback_model = feedback_ns.model('Feedback', {
    'course_id': fields.String(required=True),
    'rating': fields.Integer(required=True, min=1, max=5),
    'message': fields.String(required=True)
})

@feedback_ns.route('/')
class FeedbackList(Resource):
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        feedbacks = list(db.feedback.find({"student_id": ObjectId(user_id)}))
        for fb in feedbacks:
            fb["_id"] = str(fb["_id"])
            fb["student_id"] = str(fb["student_id"])
        return {"feedbacks": feedbacks}, 200

    @jwt_required()
    @feedback_ns.expect(feedback_model)
    def post(self):
        user_id = get_jwt_identity()
        data = request.json
        data["student_id"] = ObjectId(user_id)
        db.feedback.insert_one(data)
        return {"message": "Feedback submitted successfully"}, 201

@feedback_ns.route('/<feedback_id>')
class FeedbackDetail(Resource):
    @jwt_required()
    @feedback_ns.expect(feedback_model)
    def put(self, feedback_id):
        user_id = get_jwt_identity()
        feedback = db.feedback.find_one({"_id": ObjectId(feedback_id), "student_id": ObjectId(user_id)})
        if not feedback:
            return {"message": "Feedback not found or unauthorized"}, 404
        db.feedback.update_one({"_id": ObjectId(feedback_id)}, {"$set": request.json})
        return {"message": "Feedback updated successfully"}, 200

    @jwt_required()
    def delete(self, feedback_id):
        user_id = get_jwt_identity()
        result = db.feedback.delete_one({"_id": ObjectId(feedback_id), "student_id": ObjectId(user_id)})
        if result.deleted_count == 0:
            return {"message": "Feedback not found or unauthorized"}, 404
        return {"message": "Feedback deleted successfully"}, 200
