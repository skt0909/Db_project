from .views import FileUploadView, FileListView, CheckGCPCredentialsView
from django.urls import path

urlpatterns = [
    path('upload/v1/', FileUploadView.as_view(), name='file-upload'),
    path('files/v1/', FileListView.as_view(), name='file-list'),
    path('check-gcp/v1/', CheckGCPCredentialsView.as_view(), name='check-gcp'),
]