# models.py
from django.db import models
from django.contrib.auth.models import User

def user_directory_path(instance, filename):
    return f'user_{instance.user.id}/{filename}'


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    image_profile = models.ImageField(upload_to='profiles/', blank=True, null=True)
    biography = models.TextField(blank=True)

    def __str__(self):
        return self.user.username

