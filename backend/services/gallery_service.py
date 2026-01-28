class GalleryService:
    def __init__(self):
        self.images = []
        # Initialize with some sample data
        self.images = [
            {
                "id": 1,
                "title": "Attack on Titan",
                "description": "Epic scene from the final season",
                "url": "https://example.com/aot.jpg"
            },
            # Add more sample images
        ]

    def get_all_images(self):
        return self.images

    def get_new_images(self):
        # In a real application, this would check for new images
        # from a database or external service
        return None  # Return None if no new images

    def add_image(self, image_data):
        self.images.append(image_data)
        return image_data