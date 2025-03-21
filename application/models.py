from .database import db
from flask_security import UserMixin,RoleMixin
from datetime import datetime
from pytz import timezone 


class User(db.Model,UserMixin):
    id = db.Column(db.Integer,primary_key =True)
    email = db.Column(db.String,unique=True,nullable=False)
    password = db.Column(db.String,nullable=False)
    name = db.Column(db.String,nullable=False)
    qualification = db.Column(db.String)
    dob = db.Column(db.String)
    fs_uniquifier = db.Column(db.String,unique=True,nullable=False)
    active = db.Column(db.Boolean,nullable=False)
    roles= db.relationship('Role',backref='bearer',secondary='user_roles')
    quizzes = db.relationship('Scores', backref='taker',cascade="all, delete-orphan")

class Role(db.Model,RoleMixin):
    id = db.Column(db.Integer,primary_key=True)
    name = db.Column(db.String,unique=True,nullable=False)
    description=db.Column(db.String)

class UserRoles(db.Model):
    id=db.Column(db.Integer,primary_key=True)
    user_id = db.Column(db.Integer,db.ForeignKey('user.id', ondelete="CASCADE"))
    role_id = db.Column(db.Integer,db.ForeignKey('role.id'))

class Subject(db.Model):
    id = db.Column(db.Integer,primary_key=True)
    name = db.Column(db.String,unique=True,nullable=False)
    description=db.Column(db.String)
    chapter  = db.relationship('Chapter',backref='subject',cascade="all, delete-orphan")

class Chapter(db.Model):
    id = db.Column(db.Integer,primary_key=True)
    name = db.Column(db.String,unique=True,nullable=False)
    description=db.Column(db.String)
    subject_id = db.Column(db.Integer, db.ForeignKey('subject.id', ondelete="CASCADE"))
    quiz  = db.relationship('Quiz',backref='chapter',cascade="all, delete-orphan")

class Quiz(db.Model):
    id = db.Column(db.Integer,primary_key=True)
    date_of_quiz = db.Column(db.DateTime,nullable=False)
    end_date = db.Column(db.DateTime,nullable=False)
    time_duration = db.Column(db.Time,nullable=False)
    remarks=db.Column(db.String)
    chapter_id = db.Column(db.Integer, db.ForeignKey('chapter.id', ondelete="CASCADE"))
    questions  = db.relationship('Questions',backref='quiz',cascade="all, delete-orphan")
    quizzes = db.relationship('Scores', backref='quiz',cascade="all, delete-orphan")


class Questions(db.Model):
    id = db.Column(db.Integer,primary_key=True)
    question_title = db.Column(db.String,nullable=False)
    question_statement = db.Column(db.String,nullable=False)
    option1 = db.Column(db.String,nullable=False)
    option2 = db.Column(db.String,nullable=False)
    option3 = db.Column(db.String,nullable=False)
    option4 = db.Column(db.String,nullable=False)
    correct_option = db.Column(db.String,nullable=False)
    quiz_id =  db.Column(db.Integer, db.ForeignKey('quiz.id', ondelete="CASCADE"))



class Scores(db.Model):
    id=db.Column(db.Integer,primary_key=True)
    user_id = db.Column(db.Integer,db.ForeignKey('user.id', ondelete="CASCADE"), nullable=False)
    quiz_id = db.Column(db.Integer,db.ForeignKey('quiz.id', ondelete="CASCADE"), nullable=False)
    time_stamp_of_attempt = db.Column(db.DateTime,nullable=False)
    total_scored  = db.Column(db.Integer,nullable=False)