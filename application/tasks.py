from celery import shared_task
from datetime import datetime
from .models import *
import csv
from sqlalchemy import text
from flask_security import current_user
import time
from .utils import format_report
from .mail import send_email

@shared_task(ignore_results = False, name="dailyreminder")
def dailyreminder():
    quiz=Quiz.query.all()
    quiz_dict={}
    for i in quiz:
        quiz_dict[i.id]=0
    
    user=User.query.all()

    for user in user[1:]:
        for i in quiz_dict:
            quiz_dict[i]=0

        user_data={}
        user_data['name']=user.name
        user_data['email']=user.email
        user_d=[]
        for i in user.quizzes:
            quiz_dict[i.quiz_id]+=1

        for i in quiz_dict:
            quiz_details={}
            if quiz_dict[i]==0:
                quiz_d = Quiz.query.get(i)
                quiz_details['id'] = i
                quiz_details['name'] = quiz_d.chapter.name
                quiz_details['start_date'] = quiz_d.date_of_quiz.strftime("%A, %B %d, %Y, %I:%M %p")
                quiz_details['end_date'] = quiz_d.end_date.strftime("%A, %B %d, %Y, %I:%M %p")
                quiz_details['time_duration'] = quiz_d.time_duration
                user_d.append(quiz_details)
        user_data['quiz_details']=user_d
        if user_data['quiz_details']:
            message= format_report('templates/mail_quiz.html',user_data)
            send_email(user.email,subject=" Daily Quiz Reminder - Quiz App",message=message)
        
        
    return "task complete"

@shared_task(ignore_results = False, name="monthlyreport")
def monthlyreport():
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
        message= format_report('templates/mail.html',user_data)
        send_email(user.email,subject=" Monthly Quiz Report - Quiz App",message=message)

    return "monthly report"


@shared_task(ignore_results = False, name="admin_csv_report")
def admin_csv_report():
    arr=[]
    query=db.session.execute(text("SELECT user_id,quiz_id,round(avg(total_scored),2),count(quiz_id) from Scores group by user_id,quiz_id")).fetchall()
    for i in query:
        scored={}
        scored['user_id'] = i[0]
        scored['user_name']= User.query.get(i[0]).name
        scored['quiz_id']= i[1]
        scored['quiz_name']= Quiz.query.get(i[1]).chapter.name
        scored['attempts'] = i[3]
        scored['avg'] = i[2]
        arr.append(scored)
    csv_file_name = f"Admin_{datetime.now().strftime("%f")}.csv"
    with open(f'static/{csv_file_name}','w',newline="") as csvfile:
        sr_no=1
        user_csv = csv.writer(csvfile,delimiter=',')
        user_csv.writerow(['sr no','user_id','user_name','quiz_id','quiz_name','no_of_attempts','average marks'])
        for a in arr:
            this_arr = [sr_no,a["user_id"],a["user_name"],a["quiz_id"],a["quiz_name"],a["attempts"],a["avg"]]
            user_csv.writerow(this_arr)
            sr_no+=1
    
    return csv_file_name


@shared_task(ignore_results = False, name="user_csv_report")

def user_csv_report(id,name):
    arr=[]
    score=Scores.query.filter_by(user_id=id).all()
    for i in score:
        scored={}
        scored['quiz_id']=i.quiz_id
        scored['chapter_id']=i.quiz.chapter.id
        scored['chapter_name']=i.quiz.chapter.name
        scored['date_of_quiz']=i.time_stamp_of_attempt
        scored['score']=i.total_scored
        scored['total_marks']=len(i.quiz.questions)
        if(i.total_scored/len(i.quiz.questions) <0.5):
            scored['remark'] = 'try harder'
        elif(i.total_scored/len(i.quiz.questions) <1):
            scored['remark'] = 'good'
        else:
            scored['remark'] = 'excellent'
        arr.append(scored)
    csv_file_name = f"{name}_{datetime.now().strftime("%f")}.csv"
    with open(f'static/{csv_file_name}','w',newline="") as csvfile:
        sr_no=1
        user_csv = csv.writer(csvfile,delimiter=',')
        user_csv.writerow(['sr no','quiz_id','chapter_id','chapter_name','date_of_quiz','score','total_marks','remark'])
        for a in arr:
            this_arr = [sr_no,a["quiz_id"],a["chapter_id"],a["chapter_name"],a["date_of_quiz"],a["score"],a['total_marks'],a["remark"]]
            user_csv.writerow(this_arr)
            sr_no+=1
    
    return csv_file_name