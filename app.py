from flask import Flask
from application.database import db
from application.models import *
from application.config import LocalDevelopmentConfig
from flask_security import Security, SQLAlchemyUserDatastore
from werkzeug.security import generate_password_hash
from application.celery_init import celery_init_app
from celery.schedules import crontab
from flask_caching import Cache

def create_app():
    app=Flask(__name__)
    app.config.from_object(LocalDevelopmentConfig)
    db.init_app(app)
    datastore=SQLAlchemyUserDatastore(db,User,Role)
    app.security=Security(app,datastore)
    cache = Cache(app)
    app.cache=cache
    app.app_context().push()
    return app

app=create_app()
celery= celery_init_app(app)
celery.autodiscover_tasks()




with app.app_context():
    db.create_all()


    app.security.datastore.find_or_create_role(name='admin',description='admin of app')
    app.security.datastore.find_or_create_role(name='user',description='user of app')
    db.session.commit()

    if not app.security.datastore.find_user(email='user@admin.com'):
        app.security.datastore.create_user(email='user@admin.com',password=generate_password_hash("123"),name="admin",roles=['admin'])

    db.session.commit()

from application.routes import *

@celery.on_after_finalize.connect
def setup_periodic_tasks(sender, **kwargs):
    sender.add_periodic_task(
        crontab(0, 0, day_of_month='1'),
        monthlyreport.s(),
    ) 
    sender.add_periodic_task(
        crontab(minute=0, hour=17),
        dailyreminder.s(),
    ) 

if __name__=="__main__":
    app.run()
