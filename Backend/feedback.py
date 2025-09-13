from flask_restx import Namespace, Resource, fields
from flask import request
from extensions import db
from bson import ObjectId
from flask_jwt_extended import jwt_required, get_jwt_identity
from utils import role_required
from datetime import datetime

feedback_ns = Namespace("feedback", description="Feedback APIs")

feedback_model = feedback_ns.model(
    "Feedback",
    {
        "course": fields.String(required=True, description="Course Name"),
        "rating": fields.Integer(required=True, description="Rating 1-5"),
        "message": fields.String(required=True, description="Feedback message"),
    }
)

COURSES = ["Python Basics", "Data Science", "ReactJS", "Flask API", "MongoDB"]

@feedback_ns.route("/")
class StudentFeedback(Resource):
    @jwt_required()
    def get(self):
        """Get logged-in student's feedback (paginated)"""
        user_id = get_jwt_identity()
        page = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", 5))
        skip = (page - 1) * per_page

        feedbacks = list(db.feedback.find({"student_id": ObjectId(user_id)}).skip(skip).limit(per_page))
        for f in feedbacks:
            f["_id"] = str(f["_id"])
            f["student_id"] = str(f["student_id"])
        return {"feedbacks": feedbacks}, 200

    @jwt_required()
    @feedback_ns.expect(feedback_model)
    def post(self):
        """Submit feedback"""
        data = request.json
        user_id = get_jwt_identity()
        student = db.students.find_one({"_id": ObjectId(user_id)})
        feedback = {
            "student_id": ObjectId(user_id),
            "student_name": student["name"],
            "course": data["course"],
            "rating": data["rating"],
            "message": data["message"],
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        db.feedback.insert_one(feedback)
        return {"message": "Feedback submitted successfully"}, 201

@feedback_ns.route("/<feedback_id>")
class FeedbackEditDelete(Resource):
    @jwt_required()
    @feedback_ns.expect(feedback_model)
    def put(self, feedback_id):
        """Edit own feedback"""
        user_id = get_jwt_identity()
        feedback = db.feedback.find_one({"_id": ObjectId(feedback_id)})
        if not feedback or str(feedback["student_id"]) != user_id:
            return {"message": "Unauthorized"}, 403

        data = request.json
        db.feedback.update_one(
            {"_id": ObjectId(feedback_id)},
            {"$set": {
                "course": data["course"],
                "rating": data["rating"],
                "message": data["message"],
                "updated_at": datetime.utcnow()
            }}
        )
        return {"message": "Feedback updated"}, 200

    @jwt_required()
    def delete(self, feedback_id):
        """Delete own feedback"""
        user_id = get_jwt_identity()
        feedback = db.feedback.find_one({"_id": ObjectId(feedback_id)})
        if not feedback or str(feedback["student_id"]) != user_id:
            return {"message": "Unauthorized"}, 403

        db.feedback.delete_one({"_id": ObjectId(feedback_id)})
        return {"message": "Feedback deleted"}, 200


@feedback_ns.route("/admin/all")
class AdminFeedback(Resource):
    @role_required("admin")
    def get(self):
        """Admin: Get all feedbacks with optional filters"""
        course = request.args.get("course")
        rating = request.args.get("rating")
        student_name = request.args.get("student")

        query = {}
        if course:
            query["course"] = course
        if rating:
            query["rating"] = int(rating)
        if student_name:
            query["student_name"] = {"$regex": student_name, "$options": "i"}

        feedbacks = list(db.feedback.find(query))
        for f in feedbacks:
            f["_id"] = str(f["_id"])
            f["student_id"] = str(f["student_id"])
        return {"feedbacks": feedbacks}, 200

@feedback_ns.route("/admin/export")
class AdminExportFeedback(Resource):
    @role_required("admin")
    def get(self):
        """Export feedbacks to CSV"""
        import csv
        from io import StringIO
        from flask import Response

        feedbacks = list(db.feedback.find())
        si = StringIO()
        cw = csv.writer(si)
        cw.writerow(["Student Name", "Course", "Rating", "Message", "Created At"])
        for f in feedbacks:
            cw.writerow([f["student_name"], f["course"], f["rating"], f["message"], f["created_at"]])
        output = si.getvalue()
        return Response(output, mimetype="text/csv",
                        headers={"Content-Disposition": "attachment;filename=feedback.csv"})
