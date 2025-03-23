from celery import shared_task
from datetime import datetime
from .models import *
import csv
from sqlalchemy import text
from flask_security import current_user
import time

@shared_task(ignore_results = False, name="dailyreminder")
def dailyreminder():
    return "reminder sent"

@shared_task(ignore_results = False, name="monthlyreport")
def monthlyreport():
    return "monthly report"


@shared_task(ignore_results = False, name="admin_csv_report")
def admin_csv_report():
    arr=[]
    query=db.session.execute(text("SELECT user_id,quiz_id,round(avg(total_scored)*100,2),count(quiz_id) from Scores group by user_id,quiz_id")).fetchall()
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
        user_csv.writerow(['sr no','user_id','user_name','quiz_id','quiz_name','no_of_attempts','average %'])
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