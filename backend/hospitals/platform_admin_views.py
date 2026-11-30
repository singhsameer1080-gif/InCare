
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from accounts.models import UserProfile
from .models import Hospital


class PlatformAdminHospitalListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = getattr(request.user, "profile", None)

        if (
            profile is None
            or profile.role != UserProfile.Role.PLATFORM_ADMIN
        ):
            return Response(
                {"error": "Only Platform Admin can view all hospitals."},
                status=status.HTTP_403_FORBIDDEN
            )

        hospitals = Hospital.objects.select_related(
            "created_by"
        ).all().order_by("-created_at")

        data = []

        for hospital in hospitals:
            data.append({
                "id": hospital.id,
                "name": hospital.name,
                "registration_number": hospital.registration_number,
                "email": hospital.email,
                "phone_number": hospital.phone_number,
                "address": hospital.address,
                "city": hospital.city,
                "state": hospital.state,
                "pincode": hospital.pincode,
                "status": hospital.status,
                "admin_username": hospital.created_by.username,
                "created_at": hospital.created_at,
            })

        return Response(data)
