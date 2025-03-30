# quiz-master-app
this is a project for users to be quizzed on various topics
# Description
This is a simple quiz app that allows admin to create quizzes and users to attempt the quizzes It is built with Vue and Python(Flask).

# Installation
# Create the python virtual environment:

python3 -m venv .env

# Activate the virtual environment

source .env/bin/activate

# Install dependencies

pip install -r requirements.txt

# Run App

pythin3 app.py

# for celery jobs, in a new terminal

redis-server

# in another terminal run the worker:

 celery -A app.celery worker --loglevel INFO

# In another terminal run the beat:

celery -A app.celery beat --loglevel INFO

ps: make sure to enable virtual environment in each terminal .You have completed the setupr for you Quiz Application