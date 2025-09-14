from flask_restx import Namespace, Resource, fields
from utils import admin_required
from extensions import db
from bson import ObjectId
from flask import request

course_ns = Namespace('courses', description="Courses Management")

course_model = course_ns.model('Course', {
    'name': fields.String(required=True),
    'description': fields.String(required=True)
})

@course_ns.route('/')
class Courses(Resource):
    @admin_required
    def get(self):
        courses = list(db.courses.find())
        for course in courses:
            course["_id"] = str(course["_id"])
        return {"courses": courses}, 200

    @admin_required
    @course_ns.expect(course_model)
    def post(self):
        data = request.json
        db.courses.insert_one(data)
        return {"message": "Course added successfully"}, 201

@course_ns.route('/<course_id>')
class CourseDetail(Resource):
    @admin_required
    @course_ns.expect(course_model)
    def put(self, course_id):
        data = request.json
        db.courses.update_one({"_id": ObjectId(course_id)}, {"$set": data})
        return {"message": "Course updated successfully"}, 200

    @admin_required
    def delete(self, course_id):
        result = db.courses.delete_one({"_id": ObjectId(course_id)})
        if result.deleted_count == 0:
            return {"message": "Course not found"}, 404
        return {"message": "Course deleted successfully"}, 200
