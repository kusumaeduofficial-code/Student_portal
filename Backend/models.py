from werkzeug.security import generate_password_hash, check_password_hash

class Student:
    def __init__(self, data):
        self.name = data.get('name')
        self.email = data.get('email')
        self.password = data.get('password')
        self.profile_pic = data.get('profile_pic', '')

    def hash_password(self):
        self.password = generate_password_hash(self.password)

    def check_password(self, password):
        return check_password_hash(self.password, password)

    def to_dict(self):
        return {
            'name': self.name,
            'email': self.email,
            'password': self.password,
            'profile_pic': self.profile_pic
        }
