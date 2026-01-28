from app import app, db

with app.app_context():
    try:
        # Cek koneksi database
        from sqlalchemy import text
        db.session.execute(text('SELECT 1'))
        print("Database connection successful!")
        
        # Cek tabel yang ada
        print("Existing tables:", db.engine.table_names())
        
    except Exception as e:
        print("Database error:", str(e))