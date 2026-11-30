
from django.contrib.auth.models import User
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import UserProfile, DoctorProfile


class PlatformAdminUserListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = getattr(request.user, "profile", None)

        if (
            profile is None
            or profile.role != UserProfile.Role.PLATFORM_ADMIN
        ):
            return Response(
                {"error": "Only Platform Admin can view users."},
                status=status.HTTP_403_FORBIDDEN
            )

        users = User.objects.select_related(
            "profile"
        ).order_by("-date_joined")

        data = []

        for user in users:

            user_profile = getattr(user, "profile", None)

            if user_profile is None:
                continue

            if user_profile.role == UserProfile.Role.PLATFORM_ADMIN:
                continue

            doctor_profile = getattr(user, "doctor_profile", None)

            data.append({
                "id": user.id,
                "username": user.username,
                "full_name": user.get_full_name(),
                "email": user.email,
                "phone_number": user_profile.phone_number,
                "role": user_profile.role,
                "is_active": user.is_active,
                "is_verified": user_profile.is_verified,
                "date_joined": user.date_joined,
                "doctor_specialization": (
                    doctor_profile.specialization
                    if doctor_profile else None
                ),
                "doctor_verification_status": (
                    doctor_profile.verification_status
                    if doctor_profile else None
                ),
            })

        return Response(data, status=status.HTTP_200_OK)
