from flask_restx import Namespace, Resource
from utils import role_required

admin_ns = Namespace("admin", description="Admin APIs")

@admin_ns.route("/dashboard")
class AdminDashboard(Resource):
    @role_required("admin")
    def get(self):
        # Example: return total students
        from extensions import db
        total_students = db.students.count_documents({"role": "student"})
        return {"message": "Welcome Admin!", "total_students": total_students}, 200
