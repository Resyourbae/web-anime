from flask import Blueprint, jsonify, Response
import json
import sys
import os
import time

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from services.gallery_service import GalleryService

gallery_bp = Blueprint('gallery', __name__)
gallery_service = GalleryService()

@gallery_bp.route('/api/gallery', methods=['GET'])
def get_gallery():
    images = gallery_service.get_all_images()
    return jsonify(images)

@gallery_bp.route('/api/gallery/stream')
def stream_gallery():
    def event_stream():
        while True:
            # Get new images from the service
            new_image = gallery_service.get_new_images()
            if new_image:
                yield f"data: {json.dumps(new_image)}\n\n"
            time.sleep(1)  # Poll every second

    return Response(event_stream(), mimetype="text/event-stream")