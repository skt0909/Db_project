from django.contrib import admin
from .models import UploadedFile

# Register your models here.

# Admin interface for UploadedFile model to manage uploaded files in the admin panel.
admin.site.register(UploadedFile)

