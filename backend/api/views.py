from django.shortcuts import render
from django.contrib.auth.models import User
from rest_framework import generics, permissions
from .serializers import UserSerializer
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializers import UploadedFileSerializer
from .models import UploadedFile
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
import os
from pathlib import Path


# Create your views here.
class UserCreateView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

# Upload File View
class FileUploadView(generics.CreateAPIView):
    serializer_class = UploadedFileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        file = request.FILES.get('file')

        if not file:
            return Response({"error": "No file provided"}, status=400)

        uploaded_file = UploadedFile.objects.create(user=request.user, file=file)
        serializer = self.get_serializer(uploaded_file)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class FileListView(generics.ListAPIView):
    serializer_class = UploadedFileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UploadedFile.objects.filter(user=self.request.user)


# Test GCP Credentials and Bucket
class CheckGCPCredentialsView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    
    def get(self, request, *args, **kwargs):
        """Test and verify GCP credentials and bucket access"""
        results = {}
        
        # Check 1: Environment Variables
        creds_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
        bucket_name = os.getenv("GS_BUCKET_NAME")
        
        results["env_variables"] = {
            "GOOGLE_APPLICATION_CREDENTIALS": creds_path,
            "GS_BUCKET_NAME": bucket_name,
        }
        
        # Check 2: Credentials File Exists
        if creds_path:
            creds_file_exists = Path(creds_path).exists()
            results["credentials_file_exists"] = creds_file_exists
            if creds_file_exists:
                results["credentials_file_path"] = str(Path(creds_path).resolve())
        else:
            results["credentials_file_exists"] = False
            results["error"] = "GOOGLE_APPLICATION_CREDENTIALS env var not set"
        
        # Check 3: Try to authenticate with GCP
        try:
            from google.cloud import storage
            client = storage.Client()
            results["gcp_authentication"] = "Success ✓"
            
            # Check 4: Try to access bucket
            try:
                bucket = client.bucket(bucket_name)
                bucket.reload()
                results["bucket_access"] = "Success ✓"
                results["bucket_details"] = {
                    "name": bucket.name,
                    "location": bucket.location,
                }
            except Exception as e:
                results["bucket_access"] = f"Failed: {str(e)}"
                
        except Exception as e:
            results["gcp_authentication"] = f"Failed: {str(e)}"
            results["error_details"] = str(e)
        
        return Response(results, status=status.HTTP_200_OK)

