from flask import Blueprint, jsonify, current_app
import sys
import os

# Add the backend directory to Python path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.append(backend_dir)

from extensions import db
from models import Schedule
import requests
import traceback

schedule_bp = Blueprint('schedule', __name__)

API_URL = "https://www.sankavollerei.com/anime/home"

# Ambil data dari API dan simpan ke DB
@schedule_bp.route('/api/schedule/refresh', methods=['POST'])
def refresh_schedule():
    try:
        # Make API request with proper headers
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        response = requests.get(API_URL, headers=headers, timeout=10)
        response.raise_for_status()
        data = response.json()

        if not isinstance(data, dict) or 'data' not in data:
            raise ValueError("Invalid API response format")

        ongoing = data['data'].get('ongoing_anime', [])
        complete = data['data'].get('complete_anime', [])

        try:
            # Start a transaction
            db.session.begin_nested()

            # Clear existing data
            Schedule.query.delete()

            # Add ongoing anime
            for anime in ongoing:
                db.session.add(Schedule(
                    title=anime['title'],
                    slug=anime['slug'],
                    poster=anime['poster'],
                    current_episode=anime['current_episode'],
                    release_day=anime['release_day'],
                    newest_release_date=anime['newest_release_date'],
                    otakudesu_url=anime['otakudesu_url'],
                    status="ongoing"
                ))

            # Add complete anime
            for anime in complete:
                db.session.add(Schedule(
                    title=anime['title'],
                    slug=anime['slug'],
                    poster=anime['poster'],
                    current_episode=f"{anime.get('episode_count', '0')} eps",
                    release_day="-",
                    newest_release_date=anime['last_release_date'],
                    otakudesu_url=anime['otakudesu_url'],
                    status="complete"
                ))

            # Commit the transaction
            db.session.commit()

            return jsonify({
                "status": "success",
                "message": "Schedule updated successfully",
                "data": {
                    "ongoing_count": len(ongoing),
                    "complete_count": len(complete),
                    "total_count": len(ongoing) + len(complete)
                }
            })

        except Exception as e:
            db.session.rollback()
            raise Exception(f"Database error: {str(e)}")

    except requests.RequestException as e:
        return jsonify({
            "status": "error",
            "message": f"API request failed: {str(e)}"
        }), 503

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    except Exception as e:
        print("Error:", str(e))
        print("Traceback:", traceback.format_exc())
        return jsonify({"error": f"Gagal mengambil data dari API: {str(e)}"}), 500


# Ambil data dari DB
# Route for local database schedule
@schedule_bp.route('/api/schedule', methods=['GET'])
def get_schedule():
    try:
        # Get ongoing anime grouped by release day
        ongoing = Schedule.query.filter_by(status="ongoing").all()
        
        # Initialize schedule structure
        schedule_data = {
            "senin": [],
            "selasa": [],
            "rabu": [],
            "kamis": [],
            "jumat": [],
            "sabtu": [],
            "minggu": []
        }
        
        # Group anime by release day
        for anime in ongoing:
            day = anime.release_day.lower() if anime.release_day else None
            if day and day in schedule_data:
                schedule_data[day].append({
                    "title": anime.title,
                    "poster": anime.poster,
                    "episode": anime.current_episode,
                    "time": anime.newest_release_date
                })

        response = {
            "success": True,
            "data": schedule_data
        }

        return jsonify(response)
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

# Route for samehadaku schedule
@schedule_bp.route('/api/anime/samehadaku/schedule', methods=['GET'])
def get_samehadaku_schedule():
    try:
        from services.schedule_service import fetch_schedule_from_api
        schedule_data = fetch_schedule_from_api()
        
        # Transform the data into the expected format
        transformed_data = {
            "senin": [],
            "selasa": [],
            "rabu": [],
            "kamis": [],
            "jumat": [],
            "sabtu": [],
            "minggu": []
        }
        
        # Process ongoing anime and organize by day
        if schedule_data.get('data') and schedule_data['data'].get('ongoing_anime'):
            for anime in schedule_data['data']['ongoing_anime']:
                day = anime.get('release_day', '').lower()
                if day in transformed_data:
                    transformed_data[day].append({
                        "title": anime.get('title', ''),
                        "poster": anime.get('poster', ''),
                        "episode": anime.get('current_episode', 'N/A'),
                        "time": anime.get('newest_release_date', 'TBA')
                    })

        return jsonify({
            "success": True,
            "data": transformed_data
        })
    except Exception as e:
        print("Error in get_samehadaku_schedule:", str(e))
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
