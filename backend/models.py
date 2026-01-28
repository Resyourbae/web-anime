from extensions import db

class Schedule(db.Model):
    __tablename__ = "schedules"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    slug = db.Column(db.String(255), nullable=False)
    poster = db.Column(db.String(500))
    current_episode = db.Column(db.String(50))
    release_day = db.Column(db.String(50))
    newest_release_date = db.Column(db.String(50))
    otakudesu_url = db.Column(db.String(500))
    status = db.Column(db.String(50))  # "ongoing" atau "complete"

    def __repr__(self):
        return f"<Schedule {self.title} ({self.status})>"
