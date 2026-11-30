
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import UserProfile, DoctorProfile


class PlatformAdminDoctorVerificationView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = getattr(request.user, "profile", None)

        if (
            profile is None
            or profile.role != UserProfile.Role.PLATFORM_ADMIN
        ):
            return Response(
                {"error": "Only Platform Admin can view doctor applications."},
                status=status.HTTP_403_FORBIDDEN
            )

        doctors = DoctorProfile.objects.select_related(
            "user",
            "user__profile"
        ).all().order_by("-created_at")

        data = []

        for doctor in doctors:

            user_profile = getattr(doctor.user, "profile", None)

            data.append({
                "id": doctor.id,
                "user_id": doctor.user.id,
                "username": doctor.user.username,
                "full_name": doctor.user.get_full_name(),
                "email": doctor.user.email,
                "phone_number": (
                    user_profile.phone_number if user_profile else ""
                ),
                "medical_registration_number": doctor.medical_registration_number,
                "qualification": doctor.qualification,
                "specialization": doctor.specialization,
                "years_of_experience": doctor.years_of_experience,
                "bio": doctor.bio,
                "verification_status": doctor.verification_status,
                "created_at": doctor.created_at,
            })

        return Response(data, status=status.HTTP_200_OK)

    def patch(self, request, doctor_id):

        profile = getattr(request.user, "profile", None)

        if (
            profile is None
            or profile.role != UserProfile.Role.PLATFORM_ADMIN
        ):
            return Response(
                {"error": "Only Platform Admin can verify doctors."},
                status=status.HTTP_403_FORBIDDEN
            )

        new_status = request.data.get("verification_status")

        allowed_statuses = [
            DoctorProfile.VerificationStatus.VERIFIED,
            DoctorProfile.VerificationStatus.REJECTED,
        ]

        if new_status not in allowed_statuses:
            return Response(
                {"error": "Invalid verification status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            doctor = DoctorProfile.objects.get(id=doctor_id)
        except DoctorProfile.DoesNotExist:
            return Response(
                {"error": "Doctor not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        doctor.verification_status = new_status
        doctor.save(update_fields=["verification_status", "updated_at"])

        return Response({
            "message": "Doctor verification status updated successfully.",
            "doctor_id": doctor.id,
            "username": doctor.user.username,
            "verification_status": doctor.verification_status,
        }, status=status.HTTP_200_OK)
