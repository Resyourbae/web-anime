from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from extensions import db
from models import Schedule
import os
import sys

# Add the backend directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Inisialisasi extensions
    CORS(app)
    db.init_app(app)

    # Import dan daftarkan route
    from routes.schedule import schedule_bp
    from routes.gallery import gallery_bp
    
    app.register_blueprint(schedule_bp)
    app.register_blueprint(gallery_bp)

    @app.errorhandler(500)
    def handle_500(error):
        print("Server Error:", str(error))
        return jsonify({"status": "error", "message": str(error)}), 500

    @app.route('/')
    def home():
        return {"message": "Flask Anime API is running!"}

    # Buat semua tabel
    with app.app_context():
        db.create_all()
        print("Database tables created successfully!")

    return app

app = create_app()

if __name__ == "__main__":
    app.run(debug=True)
