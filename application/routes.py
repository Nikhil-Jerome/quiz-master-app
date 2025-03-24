from .models import *
from .database import db
from flask import current_app as app, jsonify,request,render_template, send_from_directory
from flask_security import auth_required, roles_required,current_user,login_user,roles_accepted
from werkzeug.security import check_password_hash,generate_password_hash
from datetime import datetime,time
from sqlalchemy import text
from celery.result import AsyncResult
from .tasks import *
import time

@app.route('/')
#@auth_required('token')
#@roles_required('user')
def home():
    return render_template('index.html')


@app.route('/api/admin') #admin dashboard
@auth_required('token')
@roles_required('admin')
def admin_home():
    return jsonify({
        "message":"admin logged in successfully"
    })
    

@app.route('/api/home') #user dashboard
@auth_required('token')
@roles_accepted('user','admin')
def user_home():
    user= current_user
    return jsonify({
        "username":user.name,
        "email":user.email,
        "password":user.password
    })


@app.route('/api/login', methods=['POST']) #user/admin login
def user_login():
    body = request.get_json()
    email = body['email']
    password = body['password']

    if not email:
        return jsonify({
            "message":"email is required"
        }),400

    user = app.security.datastore.find_user(email=email)
    
    if user:
        if check_password_hash(user.password,password):
            login_user(user)
            return jsonify({
                "id":user.id,
                "username":user.name,
                "Authentication-token":user.get_auth_token()
            }),201
        else:
            return jsonify({
                "message":"Incorrect Password"
            }),401

    else:
        return jsonify({
            "message":"user not found"
        }),402

@app.route('/api/register', methods=['POST']) #user reistration
def create_user():
    credentials = request.get_json()
    if not app.security.datastore.find_user(email=credentials['email']):
        app.security.datastore.create_user(email=credentials['email'],
                                       password=generate_password_hash(credentials['password']),name=credentials['name'],
                                       dob=credentials['dob'],qualification=credentials['qualification'],roles=['user'])

        db.session.commit()
        return jsonify({
            "message":"user created successfully"
        }),201

    return jsonify({
        "message":"user already exists"
    }),400

@app.route('/api/subject/create', methods=['POST'] ) #add subject
@auth_required('token')
@roles_required('admin')
def create_subject():
    body = request.get_json()
    name = body['name']
    description = body['description']
    if Subject.query.filter_by(name=name).first():
        return jsonify({
            "message":"subject already exists"
        }),400
    
    else:
        subject = Subject(name=name,description=description)
        db.session.add(subject)
        db.session.commit()
        return jsonify({
            "message":"subject added successfully"
        })


@app.route('/api/subject/get', methods=['GET'] ) #get subject
@auth_required('token')
@roles_accepted('user','admin')
def get_subject():
    sub_json =[]
    subjects = Subject.query.all()
    for subject in subjects:
        json1 = {}
        json1["id"]=subject.id
        json1["name"]=subject.name
        json1["description"]=subject.description
        sub_json.append(json1)

    if sub_json:
        return jsonify(sub_json)
    
    else:
        return jsonify({"message":"no subjects found"}),401



@app.route('/api/subject/update/<int:id>', methods=['POST'] ) #update subject
@auth_required('token')
@roles_accepted('admin')
def update_subject(id):
    body = request.get_json()
    name = body['name']
    description = body['description']
    subject = Subject.query.get(id)
    subject.name=name
    subject.description=description
    db.session.commit()
    return jsonify({
        "message":"subject updated successfully"
    })
    

@app.route('/api/subject/delete/<int:id>', methods=['DELETE'] ) #delete subject
@auth_required('token')
@roles_accepted('admin')
def delete_subject(id):
    subject = Subject.query.get(id)
    if subject:
        db.session.delete(subject)
        db.session.commit()
        return jsonify({
            "message":"subject deleted successfully"
        })
    else:
        return jsonify({
            "message":"subject not found"
        }),401
    


@app.route('/api/chapter/delete/<int:id>', methods=['DELETE'] ) #delete chapter
@auth_required('token')
@roles_accepted('admin')
def delete_chapter(id):
    chapter = Chapter.query.get(id)
    if chapter:
        db.session.delete(chapter)
        db.session.commit()
        return jsonify({
            "message":"chapter deleted successfully"
        })
    else:
        return jsonify({
            "message":"chapter not found"
        }),401
    

@app.route('/api/subject/<int:id>/create_chapter', methods=['POST'] ) #add chapter
@auth_required('token')
@roles_required('admin')
def create_chapter(id):
    body = request.get_json()
    name = body['name']
    description = body['description']
    subject_id = id
    if Chapter.query.filter_by(name=name).first():
        return jsonify({
            "message":"chapter already exists"
        }),400
    
    else:
        chapter = Chapter(name=name,description=description,subject_id=subject_id)
        db.session.add(chapter)
        db.session.commit()
        return jsonify({
            "message":"chapter added successfully"
        })
    
@app.route('/api/chapter/update/<int:id>', methods=['POST'] ) #update chapter
@auth_required('token')
@roles_accepted('admin')
def update_chapter(id):
    body = request.get_json()
    name = body['name']
    description = body['description']
    chapter = Chapter.query.get(id)
    chapter.name=name
    chapter.description=description
    db.session.commit()
    return jsonify({
        "message":"chapter updated successfully"
    })

@app.route('/api/subject_all/get', methods=['GET'] ) #get all subjects and chapters
@auth_required('token')
@roles_accepted('user','admin')
def get_subject_all():
    sub_json_arr =[]
    subjects = Subject.query.all()
    for subject in subjects:
        sub_json = {}
        sub_json["subject_id"]=subject.id
        sub_json["subject_name"]=subject.name
        sub_json["subject_description"]=subject.description
        sub_json["chapter"]=[]
        for chapter in subject.chapter:
            chap_json={}
            chap_json["chapter_id"]=chapter.id
            chap_json["chapter_name"]=chapter.name
            chap_json["chapter_description"]=chapter.description
            sub_json["chapter"].append(chap_json)
        sub_json_arr.append(sub_json)

    return jsonify(sub_json_arr)
    
@app.route('/api/chapter/create_quiz', methods=['POST'] ) #add chapter
@auth_required('token')
@roles_required('admin')
def create_quiz():
    body = request.get_json()
    chapter_id = body['id']
    date_of_quiz = datetime.strptime(body['date'], "%Y-%m-%dT%H:%M")
    end_date = datetime.strptime(body['enddate'], "%Y-%m-%dT%H:%M")
    time_duration = datetime.strptime(body['time'], "%H:%M").time()
    if Quiz.query.filter_by(chapter_id=chapter_id).first():
        return jsonify({
            "message":"quiz for the chapter already exists"
        }),400
    
    else:
        quiz = Quiz(date_of_quiz=date_of_quiz,end_date=end_date,time_duration=time_duration,chapter_id=chapter_id)
        db.session.add(quiz)
        db.session.commit()
        return jsonify({
            "message":"quiz created successfully"
        })


@app.route('/api/quiz_questions/get', methods=['GET'] ) #get chapter title,subject title, quiz info and questions
@auth_required('token')
@roles_accepted('admin','user')
def get_quiz_questions_all():
    quiz_json_arr =[]
    quiz = Quiz.query.all()
    for quiz in quiz:
        quiz_json = {}
        quiz_json["quiz_id"]=quiz.id
        quiz_json["quiz_time"]=quiz.time_duration.isoformat()
        quiz_json["quiz_date"]=quiz.date_of_quiz.isoformat()
        quiz_json["end_date"]=quiz.end_date.isoformat()
        quiz_json["title"]= quiz.chapter.name
        quiz_json["subject_name"]=quiz.chapter.subject.name
        quiz_json["questions"]=[]
        quiz_json["question_count"]=0
        for question in quiz.questions:
            ques_json={}
            ques_json["question_id"]=question.id
            ques_json["questiontitle"]=question.question_title
            ques_json["question_statement"]=question.question_statement
            ques_json["option1"]=question.option1
            ques_json["option2"]=question.option2
            ques_json["option3"]=question.option3
            ques_json["option4"]=question.option4
            ques_json["correct_option"]=question.correct_option
            quiz_json["question_count"]+=1
            ques_json["question_no"]=quiz_json["question_count"]
            quiz_json["questions"].append(ques_json)
        quiz_json_arr.append(quiz_json)

    return jsonify(quiz_json_arr)

@app.route('/api/updatequiz/<int:id>', methods=['POST'] ) #update quiz
@auth_required('token')
@roles_accepted('admin')
def update_quiz(id):
    body = request.get_json()
    date_of_quiz = datetime.strptime(body['date'], "%Y-%m-%dT%H:%M")
    end_date = datetime.strptime(body['enddate'], "%Y-%m-%dT%H:%M")
    time_duration = datetime.strptime(body['time'], "%H:%M").time()
    #date_of_quiz = datetime(int(body['date'][:4]),int(body['date'][5:7]),int(body['date'][8:]))
    #time_duration = time(int(body['time'][:2]),int(body['time'][3:5]) )
    quiz = Quiz.query.get(id)
    quiz.end_date=end_date
    quiz.date_of_quiz=date_of_quiz
    quiz.time_duration=time_duration
    db.session.commit()
    return jsonify({
        "message":"quiz updated successfully"
    })


@app.route('/api/quiz/delete/<int:id>', methods=['DELETE'] ) #delete subject
@auth_required('token')
@roles_accepted('admin')
def delete_quiz(id):
    quiz = Quiz.query.get(id)
    if quiz:
        db.session.delete(quiz)
        db.session.commit()
        return jsonify({
            "message":"quiz deleted successfully"
        })
    else:
        return jsonify({
            "message":"quiz not found"
        }),401
    

   
@app.route('/api/chapter/create_question', methods=['POST'] ) #add question
@auth_required('token')
@roles_required('admin')
def create_question():
    body = request.get_json()
    question_title = body['questiontitle']
    question_statement = body['questionstatement']
    option1 = body['option1']
    option2 = body['option2']
    option3 = body['option3']
    option4 = body['option4']
    correct_option = body['correctoption']
    quiz_id = body['quizid']
    question = Questions(question_title=question_title,question_statement=question_statement,quiz_id=quiz_id
                        ,option1=option1,option2=option2,option3=option3,option4=option4,correct_option=correct_option)
    db.session.add(question)
    db.session.commit()
    return jsonify({
        "message":"quiz created successfully"
    })


@app.route('/api/question/delete/<int:id>', methods=['DELETE'] ) #delete question
@auth_required('token')
@roles_accepted('admin')
def delete_question(id):
    question = Questions.query.get(id)
    if question:
        db.session.delete(question)
        db.session.commit()
        return jsonify({
            "message":"question deleted successfully"
        })
    else:
        return jsonify({
            "message":"question not found"
        }),401
    


@app.route('/api/question/get/<int:id>', methods=['GET'] ) #get question
@auth_required('token')
@roles_accepted('user','admin')
def get_question(id):
    ques={}
    question = Questions.query.get(id)
    ques['questionid']=question.id
    ques['questiontitle']=question.question_title
    ques['questionstatement']=question.question_statement
    ques['option1']=question.option1
    ques['option2']=question.option2
    ques['option3']=question.option3
    ques['option4']=question.option4
    ques['correctoption']=question.correct_option
    

    if question:
        return jsonify(ques)
    
    else:
        return jsonify({"message":"no questions found"}),401


  
@app.route('/api/question/update', methods=['POST'] ) #update question
@auth_required('token')
@roles_accepted('admin')
def update_question():
    body = request.get_json()
    question = Questions.query.get(body['questionid'])
    question.question_title=body['questiontitle']
    question.question_statement=body['questionstatement']
    question.option1=body['option1']
    question.option2=body['option2']
    question.option3=body['option3']
    question.option4=body['option4']
    question.correct_option=body['correctoption']

    db.session.commit()
    return jsonify({
        "message":"question updated successfully"
    })


@app.route('/api/users/get', methods=['GET'] ) #get all user
@auth_required('token')
@roles_accepted('admin')
def get_users():
    user_json =[]
    users = User.query.all()
    for user in users:
        json1 = {}
        json1["email"]=user.email
        json1["name"]=user.name
        json1["qualification"]=user.qualification
        json1["dob"]=user.dob
        user_json.append(json1)

    return jsonify(user_json)


@app.route('/api/add_user_scores', methods=['POST'] ) #add scores for user and quiz
@auth_required('token')
@roles_accepted('user','admin')
def create_userscore():
    body = request.get_json()
    user_id = current_user.id
    quiz_id = body['quiz_id']
    total_scored = body['score']
    time_stamp_of_attempt = datetime.now(timezone("Asia/Kolkata"))
    userscore = Scores(user_id=user_id,quiz_id=quiz_id
                        ,total_scored=total_scored,time_stamp_of_attempt=time_stamp_of_attempt)
    db.session.add(userscore)
    db.session.commit()
    return jsonify({
        "message":"Scores added successfully"
    })

@app.route('/api/users_scores/get', methods=['GET'] ) #get scores of user
@auth_required('token')
@roles_accepted('admin','user')
def get_user_scores():
    user_json =[]
    userscore = Scores.query.filter_by(user_id = current_user.id).all()
    for i in userscore:
        json1={}
        quiz = Quiz.query.filter_by(id = i.quiz_id).first()
        json1["subject"]=quiz.chapter.subject.name
        json1["chapter"]=quiz.chapter.name
        json1["score"]=i.total_scored
        json1["time"]=i.time_stamp_of_attempt.strftime("%A, %B %d, %Y, %I:%M %p")
        json1["count"]=len(quiz.questions)
        user_json.append(json1)


    return jsonify(user_json)


@app.route('/api/charts/subject_wise/get/<int:id>', methods=['GET'] ) #get user scores for each quiz
@auth_required('token')
@roles_accepted('admin','user')
def get_subjectwise(id):
    score = Scores.query.filter_by(user_id = current_user.id).filter_by(quiz_id = id).all()
    arr=[]
    for i in score:
        score_dict={}
        score_dict['name'] = i.quiz.chapter.name
        score_dict['quiz_id'] = i.quiz_id
        score_dict['date'] = i.time_stamp_of_attempt.strftime("%A, %B %d, %Y, %I:%M %p")
        score_dict['score'] = i.total_scored
        arr.append(score_dict)
    return jsonify(arr)


@app.route('/api/charts/quiz_attempt/get', methods=['GET'] ) #get no, of attempts user has for each quiz
@auth_required('token')
@roles_accepted('admin','user')
def get_quiz_attempt():
    quiz_json ={}
    score = Scores.query.filter_by(user_id = current_user.id).all()
    for i in score:
        if i.quiz.chapter.name not in quiz_json:
            quiz_json[i.quiz.chapter.name] = 1
        else:
            quiz_json[i.quiz.chapter.name] += 1

    return jsonify(quiz_json)


@app.route('/api/charts/admin_chart_topper/get', methods=['GET'] ) #get toppers admin
@auth_required('token')
@roles_accepted('admin','user')
def get_toppers():

    arr=[]
    query=db.session.execute(text("SELECT user_id,quiz_id,max(total_scored) FROM Scores group by quiz_id")).fetchall()
    for i in query:
        quiz_json ={}
        user = User.query.get(i[0])
        quiz = Quiz.query.get(i[1])
        quiz_json['user']=user.name
        quiz_json['chapter']=quiz.chapter.name
        quiz_json['score']=i[2]
        arr.append(quiz_json)
    return jsonify(arr)

@app.route('/api/charts/all_user_quiz_attempt/get', methods=['GET'] ) #get no, of attempts for each quiz
@auth_required('token')
@roles_accepted('admin','user')
def get_all_quiz_attempt():
    quiz_json ={}
    score = Scores.query.all()
    for i in score:
        if i.quiz.chapter.name not in quiz_json:
            quiz_json[i.quiz.chapter.name] = 1
        else:
            quiz_json[i.quiz.chapter.name] += 1

    return jsonify(quiz_json)



@app.route('/api/quiz/get', methods=['GET'] ) #get quiz, chapter name details
@auth_required('token')
@roles_accepted('admin','user')
def get_quiz_name():
    quiz = Quiz.query.all()
    arr=[]
    for i in quiz:
        quiz_json={}
        quiz_json['name']=i.chapter.name
        quiz_json['quiz_id']=i.id
        arr.append(quiz_json)
    return jsonify(arr)

@app.route('/api/admin_export')
@auth_required('token')
@roles_accepted('admin')
def admin_export_csv():
    result = admin_csv_report.delay()
    return jsonify({
        "id":result.id,
        "result":result.result
})

@app.route('/api/csv_results/<id>')
def csv_results(id):
    res = AsyncResult(id)
    while not res.ready():
        time.sleep(1)
    return send_from_directory('static',res.result )



@app.route('/api/user_export')
@auth_required('token')
@roles_accepted('user')
def user_export_csv():
    result = user_csv_report.delay(current_user.id,current_user.name)
    return jsonify({
        "id":result.id,
        "result":result.result
})

@app.route('/api/user_csv_report/<id>')
def user_csv_results(id):
    res1 = AsyncResult(id)
    while not res1.ready():
        time.sleep(1)
    return send_from_directory('static',res1.result )


@app.route('/test', methods=['GET'])
def test():
    query = text("""
    WITH scores1 as (
        select user_id,quiz_id,time_stamp_of_attempt, total_scored, 
               ROW_NUMBER() OVER (PARTITION BY user_id,quiz_id ORDER BY time_stamp_of_attempt desc) AS rn
        FROM scores where time_stamp_of_attempt >= DATETIME('now', '-30 days')
    )
select user_id,quiz_id,total_scored,RANK() OVER (PARTITION BY quiz_id ORDER BY total_scored DESC) AS rank,time_stamp_of_attempt from scores1 where rn=1
                 ORDER BY quiz_id, rank 
""")
    results = db.session.execute(query).fetchall()
    
    user = User.query.all()
    for user in user[1:]:
        user_data={}
        user_data['name']=user.name
        user_data['email']=user.email
        user_data['attempts']=len(user.quizzes)
        user_d=[]
        for i in results:
            quiz_details={}
            if i[0] ==user.id:
                quiz_details['quiz_id'] = i[1]
                quiz_details['name'] = Quiz.query.get(i[1]).chapter.name
                quiz_details['score'] = i[2]
                quiz_details['rank'] = i[3]
                quiz_details['date'] = i[4]

                user_d.append(quiz_details)
        user_data['quiz_details']=user_d
        #message= format_report('templates/mail.html',user_data)
        #send_email(user.email,subject=" Monthly Quiz Report - Quiz App",message=message)
        print(user_data)

    return "monthly report"