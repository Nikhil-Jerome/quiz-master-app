class Config():
    DEBUG = False
    SQLALCHEMY_TRACK_MODIFICATIONS = True

class LocalDevelopmentConfig(Config):
    SQLALCHEMY_DATABASE_URI = "sqlite:///quiz.sqlite3"
    DEBUG = True
    SECRET_KEY= "secret-key"
    SECURITY_PASSWORD_HASH = "bcrypt"
    SECURITY_PASSWORD_SALT = "password-salt"
    WTF_CRSF_ENABLED = False
    SECURITY_TOKEN_AUTHENTICATION_HEADER = "Authentication-token"
    WTF_CSRF_CHECK_DEFAULT = False
    SECURITY_CSRF_IGNORE_UNAUTH_ENDPOINTS = True
    CACHE_TYPE = 'RedisCache'