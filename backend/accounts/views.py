
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated

from .models import UserProfile
from .serializers import (
    RegisterSerializer,
    UserProfileSerializer,
    DoctorRegisterSerializer
)


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class UserProfileView(generics.RetrieveAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user.profile


class PatientDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = request.user.profile

        if profile.role != UserProfile.Role.PATIENT:
            return Response(
                {"detail": "Patient access only."},
                status=status.HTTP_403_FORBIDDEN
            )

        return Response({
            "username": request.user.username,
            "full_name": request.user.get_full_name(),
            "email": request.user.email,
            "phone_number": profile.phone_number,
            "role": profile.role,
            "is_verified": profile.is_verified,
            "registered_on": profile.created_at
        })


class DoctorRegisterView(generics.CreateAPIView):
    serializer_class = DoctorRegisterSerializer
    permission_classes = [AllowAny]


class DoctorDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = request.user.profile

        if profile.role != UserProfile.Role.DOCTOR:
            return Response(
                {"detail": "Doctor access only."},
                status=status.HTTP_403_FORBIDDEN
            )

        doctor = getattr(request.user, "doctor_profile", None)

        if doctor is None:
            return Response(
                {"detail": "Doctor profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            "username": request.user.username,
            "full_name": request.user.get_full_name(),
            "email": request.user.email,
            "phone_number": profile.phone_number,
            "role": profile.role,
            "medical_registration_number": doctor.medical_registration_number,
            "qualification": doctor.qualification,
            "specialization": doctor.specialization,
            "years_of_experience": doctor.years_of_experience,
            "bio": doctor.bio,
            "verification_status": doctor.verification_status,
        })

