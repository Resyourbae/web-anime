import requests
from models import db, Schedule

API_URL = "https://www.sankavollerei.com/anime/home"

def fetch_schedule_from_api():
    """Fetch anime schedule data from Sanka Vollerei API"""
    print("Starting fetch_schedule_from_api...")
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        response = requests.get("https://www.sankavollerei.com/anime/samehadaku/ongoing", headers=headers, timeout=10)
        response.raise_for_status()
        data = response.json()

        if not isinstance(data, dict) or 'data' not in data:
            raise ValueError("Invalid API response format")

        # Get ongoing and complete anime from API
        anime_list = []
        if data['data'] and data['data'].get('animeList') and isinstance(data['data']['animeList'], list):
            for anime_str in data['data']['animeList']:
                try:
                    # Parse anime data if it's a string
                    anime = anime_str
                    if isinstance(anime_str, str):
                        clean_str = anime_str.replace('@{', '{').replace('}', '}')
                        import json
                        try:
                            anime = json.loads(clean_str)
                        except:
                            import ast
                            anime = ast.literal_eval(clean_str)
                    
                    # Extract day of week from the title or use a default
                    day_mappings = {
                        'senin': ['senin', 'monday'],
                        'selasa': ['selasa', 'tuesday'],
                        'rabu': ['rabu', 'wednesday'],
                        'kamis': ['kamis', 'thursday'],
                        'jumat': ['jumat', 'friday'],
                        'sabtu': ['sabtu', 'saturday'],
                        'minggu': ['minggu', 'sunday']
                    }
                    
                    release_day = 'senin'  # default day
                    title_lower = anime.get('title', '').lower()
                    for day, keywords in day_mappings.items():
                        if any(keyword in title_lower for keyword in keywords):
                            release_day = day
                            break

                    anime_list.append({
                        'title': anime.get('title', ''),
                        'poster': anime.get('poster', ''),
                        'current_episode': anime.get('latest_episode', 'N/A'),
                        'release_day': release_day,
                        'newest_release_date': 'Weekly'
                    })
                except Exception as e:
                    print(f"Error processing anime: {e}")
                    continue

        # Group anime by day
        schedule_data = {
            "ongoing_anime": anime_list
        }

        return {
            "status": "success",
            "data": schedule_data
        }

    except requests.RequestException as e:
        print(f"API request failed: {str(e)}")
        return {"status": "error", "message": f"API request failed: {str(e)}"}, 503
    except Exception as e:
        print(f"Unexpected error: {str(e)}")
        return {"status": "error", "message": str(e)}, 500

def get_all_schedules():
    """Get all schedules from database"""
    print("Starting get_all_schedules...")
    try:
        ongoing = Schedule.query.filter_by(status="ongoing").all()
        complete = Schedule.query.filter_by(status="complete").all()

        return {
            "status": "success",
            "creator": "Sanka Vollerei",
            "data": {
                "ongoing_anime": [{
                    "title": s.title,
                    "slug": s.slug,
                    "poster": s.poster,
                    "current_episode": s.current_episode,
                    "release_day": s.release_day,
                    "newest_release_date": s.newest_release_date,
                    "otakudesu_url": s.otakudesu_url
                } for s in ongoing],
                "complete_anime": [{
                    "title": s.title,
                    "slug": s.slug,
                    "poster": s.poster,
                    "episode_count": s.current_episode.replace(" eps", ""),
                    "rating": "7.00",  # Default rating since we don't store it
                    "last_release_date": s.newest_release_date,
                    "otakudesu_url": s.otakudesu_url
                } for s in complete]
            }
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}, 500
