import os


class Config:
    SQLALCHEMY_DATABASE_URI = "mysql+pymysql://root:@localhost:3306/anime_db"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SECRET_KEY = os.getenv("SECRET_KEY", "supersecretkey")
