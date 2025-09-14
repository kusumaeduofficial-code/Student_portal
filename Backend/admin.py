from flask_restx import Namespace, Resource
from extensions import db
from utils import admin_required
from bson import ObjectId
from flask import request

admin_ns = Namespace('admin', description="Admin dashboard APIs")

@admin_ns.route('/stats')
class AdminStats(Resource):
    @admin_required
    def get(self):
        total_feedback = db.feedback.count_documents({})
        total_students = db.students.count_documents({"role": "student"})
        return {
            "total_feedback": total_feedback,
            "total_students": total_students
        }, 200

@admin_ns.route('/students')
class ManageStudents(Resource):
    @admin_required
    def get(self):
        students = list(db.students.find({"role": "student"}))
        for student in students:
            student["_id"] = str(student["_id"])
        return {"students": students}, 200

@admin_ns.route('/students/<student_id>/block')
class BlockStudent(Resource):
    @admin_required
    def post(self, student_id):
        student = db.students.find_one({"_id": ObjectId(student_id), "role": "student"})
        if not student:
            return {"message": "Student not found"}, 404
        new_status = not student.get("is_blocked", False)
        db.students.update_one({"_id": ObjectId(student_id)}, {"$set": {"is_blocked": new_status}})
        return {"message": f"Student {'blocked' if new_status else 'unblocked'} successfully"}, 200

@admin_ns.route('/students/<student_id>')
class DeleteStudent(Resource):
    @admin_required
    def delete(self, student_id):
        result = db.students.delete_one({"_id": ObjectId(student_id), "role": "student"})
        if result.deleted_count == 0:
            return {"message": "Student not found"}, 404
        return {"message": "Student deleted successfully"}, 200

@admin_ns.route('/feedback/trends')
class FeedbackTrends(Resource):
    @admin_required
    def get(self):
        pipeline = [
            {"$group": {
                "_id": "$course_id",
                "average_rating": {"$avg": "$rating"},
                "count": {"$sum": 1}
            }}
        ]
        trends = list(db.feedback.aggregate(pipeline))
        for trend in trends:
            trend["_id"] = str(trend["_id"])
        return {"trends": trends}, 200
