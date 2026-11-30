
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db import transaction
from django.db.models import F

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny

from accounts.models import UserProfile, DoctorProfile

from .models import (
    Hospital,
    DoctorAffiliation,
    Appointment,
    PatientRecordAccess,
    MedicalRecord,
    AuditLog,
)

from .serializers import HospitalRegisterSerializer
from .affiliation_serializers import DoctorAffiliationSerializer
from .appointment_serializers import (
    AppointmentSerializer,
    HospitalListSerializer,
)
from .medical_record_serializers import MedicalRecordSerializer
from .audit_serializers import AuditLogSerializer


# =====================================================
# COMMON HELPERS
# =====================================================

def get_role(user):
    profile = getattr(user, "profile", None)
    return profile.role if profile else None


def get_doctor_profile(user):
    try:
        return user.doctor_profile
    except DoctorProfile.DoesNotExist:
        return None


def has_approved_affiliation(doctor, hospital):
    return DoctorAffiliation.objects.filter(
        doctor=doctor,
        hospital=hospital,
        status=DoctorAffiliation.Status.APPROVED,
        hospital__status=Hospital.Status.APPROVED,
    ).exists()


def has_patient_consent(patient, doctor, hospital):
    return PatientRecordAccess.objects.filter(
        patient=patient,
        doctor=doctor,
        hospital=hospital,
        is_active=True,
    ).exists()


def log_action(
    actor,
    action,
    patient=None,
    hospital=None,
    medical_record=None,
    details=None,
):
    AuditLog.objects.create(
        actor=actor,
        patient=patient,
        hospital=hospital,
        medical_record=medical_record,
        action=action,
        details=details or {},
    )


# =====================================================
# HOSPITAL REGISTRATION
# =====================================================

class HospitalRegisterView(generics.CreateAPIView):
    serializer_class = HospitalRegisterSerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        serializer.save()


# =====================================================
# HOSPITAL REVIEW
# =====================================================

class HospitalReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, hospital_id):

        if get_role(request.user) != UserProfile.Role.PLATFORM_ADMIN:
            return Response(
                {"error": "Only Platform Admin can review hospitals."},
                status=status.HTTP_403_FORBIDDEN,
            )

        hospital = get_object_or_404(Hospital, id=hospital_id)

        new_status = request.data.get("status")

        if new_status not in [
            Hospital.Status.APPROVED,
            Hospital.Status.REJECTED,
        ]:
            return Response(
                {"error": "Invalid hospital status."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        hospital.status = new_status
        hospital.save(update_fields=["status", "updated_at"])

        return Response({
            "message": "Hospital review completed.",
            "hospital_id": hospital.id,
            "status": hospital.status,
        })


# =====================================================
# DOCTOR AFFILIATION
# =====================================================

class DoctorAffiliationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        role = get_role(request.user)

        if role == UserProfile.Role.DOCTOR:

            affiliations = DoctorAffiliation.objects.filter(
                doctor__user=request.user
            )

        elif role == UserProfile.Role.HOSPITAL_ADMIN:

            affiliations = DoctorAffiliation.objects.filter(
                hospital__created_by=request.user
            )

        else:
            return Response(
                {"error": "Not authorized to view affiliations."},
                status=status.HTTP_403_FORBIDDEN,
            )

        affiliations = affiliations.select_related(
            "hospital",
            "doctor__user",
        ).order_by("-requested_at")

        serializer = DoctorAffiliationSerializer(
            affiliations,
            many=True,
        )

        return Response(serializer.data)

    def post(self, request):

        if get_role(request.user) != UserProfile.Role.DOCTOR:
            return Response(
                {"error": "Only doctors can request affiliation."},
                status=status.HTTP_403_FORBIDDEN,
            )

        doctor = get_doctor_profile(request.user)

        if doctor is None:
            return Response(
                {"error": "Doctor profile not found."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = DoctorAffiliationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        hospital = serializer.validated_data["hospital"]

        if hospital.status != Hospital.Status.APPROVED:
            return Response(
                {"error": "Hospital is not approved."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        existing = DoctorAffiliation.objects.filter(
            doctor=doctor,
            hospital=hospital,
            status__in=[
                DoctorAffiliation.Status.PENDING,
                DoctorAffiliation.Status.APPROVED,
            ],
        ).exists()

        if existing:
            return Response(
                {"error": "An active or pending affiliation already exists."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        affiliation = serializer.save(doctor=doctor)

        return Response(
            DoctorAffiliationSerializer(affiliation).data,
            status=status.HTTP_201_CREATED,
        )


# =====================================================
# AFFILIATION REVIEW
# =====================================================

class AffiliationReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, affiliation_id):

        if get_role(request.user) != UserProfile.Role.HOSPITAL_ADMIN:
            return Response(
                {"error": "Only Hospital Admin can review affiliations."},
                status=status.HTTP_403_FORBIDDEN,
            )

        affiliation = get_object_or_404(
            DoctorAffiliation.objects.select_related("hospital"),
            id=affiliation_id,
            hospital__created_by=request.user,
        )

        if affiliation.status != DoctorAffiliation.Status.PENDING:
            return Response(
                {"error": "This affiliation has already been reviewed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        new_status = request.data.get("status")

        if new_status not in [
            DoctorAffiliation.Status.APPROVED,
            DoctorAffiliation.Status.REJECTED,
        ]:
            return Response(
                {"error": "Invalid hospital status."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        affiliation.status = new_status
        affiliation.reviewed_at = timezone.now()

        affiliation.save(update_fields=["status", "reviewed_at"])

        return Response({
            "message": "Doctor affiliation reviewed.",
            "affiliation_id": affiliation.id,
            "status": affiliation.status,
        })


# =====================================================
# APPOINTMENTS
# =====================================================

class AppointmentListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        role = get_role(request.user)

        if role == UserProfile.Role.PATIENT:
            appointments = Appointment.objects.filter(
                patient=request.user
            )

        elif role == UserProfile.Role.DOCTOR:

            doctor = get_doctor_profile(request.user)

            if doctor is None:
                return Response(
                    {"error": "Doctor profile not found."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            appointments = Appointment.objects.filter(
                doctor=doctor,
                hospital__status=Hospital.Status.APPROVED,
                hospital__doctor_affiliations__doctor=doctor,
                hospital__doctor_affiliations__status=DoctorAffiliation.Status.APPROVED,
            ).distinct()

        elif role == UserProfile.Role.HOSPITAL_ADMIN:
            appointments = Appointment.objects.filter(
                hospital__created_by=request.user
            )

        else:
            return Response(
                {"error": "Not authorized."},
                status=status.HTTP_403_FORBIDDEN,
            )

        appointments = appointments.select_related(
            "patient",
            "doctor__user",
            "hospital",
        ).order_by("-created_at")

        return Response(
            AppointmentSerializer(appointments, many=True).data
        )

    def post(self, request):

        if get_role(request.user) != UserProfile.Role.PATIENT:
            return Response(
                {"error": "Only patients can book appointments."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = AppointmentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        doctor = serializer.validated_data["doctor"]
        hospital = serializer.validated_data["hospital"]

        if hospital.status != Hospital.Status.APPROVED:
            return Response(
                {"error": "Hospital is not approved."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not has_approved_affiliation(doctor, hospital):
            return Response(
                {"error": "Doctor is not affiliated with this hospital."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        appointment = serializer.save(
            patient=request.user,
            status=Appointment.Status.PENDING,
        )

        log_action(
            actor=request.user,
            patient=request.user,
            hospital=hospital,
            action=AuditLog.Action.APPOINTMENT_CREATED,
            details={"appointment_id": appointment.id},
        )

        return Response(
            AppointmentSerializer(appointment).data,
            status=status.HTTP_201_CREATED,
        )


class AppointmentStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, appointment_id):

        appointment = get_object_or_404(
            Appointment.objects.select_related(
                "patient",
                "doctor__user",
                "hospital",
            ),
            id=appointment_id,
        )

        role = get_role(request.user)
        new_status = request.data.get("status")

        if role == UserProfile.Role.DOCTOR:

            if appointment.doctor.user_id != request.user.id:
                return Response(
                    {"error": "Not your appointment."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if not has_approved_affiliation(
                appointment.doctor,
                appointment.hospital,
            ):
                return Response(
                    {"error": "Your hospital affiliation is not approved."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if appointment.status != Appointment.Status.PENDING:
                return Response(
                    {"error": "Appointment already reviewed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if new_status not in [
                Appointment.Status.CONFIRMED,
                Appointment.Status.REJECTED,
            ]:
                return Response(
                    {"error": "Invalid appointment status."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        elif role == UserProfile.Role.PATIENT:

            if appointment.patient_id != request.user.id:
                return Response(
                    {"error": "Not your appointment."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if (
                appointment.status not in [
                    Appointment.Status.PENDING,
                    Appointment.Status.CONFIRMED,
                ]
                or new_status != Appointment.Status.CANCELLED
            ):
                return Response(
                    {
                        "error": (
                            "You can only cancel pending "
                            "or confirmed appointments."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        else:
            return Response(
                {"error": "Not authorized."},
                status=status.HTTP_403_FORBIDDEN,
            )

        appointment.status = new_status

        appointment.save(update_fields=["status", "updated_at"])

        log_action(
            actor=request.user,
            patient=appointment.patient,
            hospital=appointment.hospital,
            action=AuditLog.Action.APPOINTMENT_UPDATED,
            details={
                "appointment_id": appointment.id,
                "new_status": new_status,
            },
        )

        return Response({
            "message": "Appointment status updated.",
            "appointment_id": appointment.id,
            "status": appointment.status,
        })


# =====================================================
# PATIENT CONSENT
# =====================================================

class PatientRecordAccessView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        if get_role(request.user) != UserProfile.Role.PATIENT:
            return Response(
                {
                    "error": (
                        "Only patients can view "
                        "their access permissions."
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        access_list = PatientRecordAccess.objects.filter(
            patient=request.user
        ).select_related(
            "doctor__user",
            "hospital",
        )

        data = [
            {
                "id": access.id,
                "doctor": access.doctor.user.get_full_name(),
                "hospital": access.hospital.name,
                "is_active": access.is_active,
                "granted_at": access.granted_at,
                "revoked_at": access.revoked_at,
            }
            for access in access_list
        ]

        return Response(data)

    @transaction.atomic
    def post(self, request):

        if get_role(request.user) != UserProfile.Role.PATIENT:
            return Response(
                {"error": "Only patients can grant access."},
                status=status.HTTP_403_FORBIDDEN,
            )

        doctor_id = request.data.get("doctor")
        hospital_id = request.data.get("hospital")

        if not doctor_id or not hospital_id:
            return Response(
                {"error": "Doctor ID and hospital ID are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        affiliation = get_object_or_404(
            DoctorAffiliation.objects.select_related(
                "doctor",
                "hospital",
            ),
            doctor_id=doctor_id,
            hospital_id=hospital_id,
            status=DoctorAffiliation.Status.APPROVED,
            hospital__status=Hospital.Status.APPROVED,
        )

        access, created = PatientRecordAccess.objects.get_or_create(
            patient=request.user,
            doctor=affiliation.doctor,
            hospital=affiliation.hospital,
            defaults={"is_active": True},
        )

        if not created:

            if access.is_active:
                return Response(
                    {"error": "Access has already been granted."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            access.is_active = True
            access.revoked_at = None
            access.granted_at = timezone.now()

            access.save(
                update_fields=[
                    "is_active",
                    "revoked_at",
                    "granted_at",
                ]
            )

        log_action(
            actor=request.user,
            patient=request.user,
            hospital=affiliation.hospital,
            action=AuditLog.Action.ACCESS_GRANTED,
            details={"doctor_id": affiliation.doctor_id},
        )

        return Response({
            "message": "Medical record access granted.",
            "access_id": access.id,
            "is_active": access.is_active,
        }, status=status.HTTP_201_CREATED)

    @transaction.atomic
    def delete(self, request, access_id):

        if get_role(request.user) != UserProfile.Role.PATIENT:
            return Response(
                {"error": "Only patients can revoke access."},
                status=status.HTTP_403_FORBIDDEN,
            )

        access = get_object_or_404(
            PatientRecordAccess.objects.select_for_update(),
            id=access_id,
            patient=request.user,
        )

        if not access.is_active:
            return Response(
                {"error": "Access is already revoked."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        access.is_active = False
        access.revoked_at = timezone.now()

        access.save(update_fields=["is_active", "revoked_at"])

        log_action(
            actor=request.user,
            patient=request.user,
            hospital=access.hospital,
            action=AuditLog.Action.ACCESS_REVOKED,
            details={"doctor_id": access.doctor_id},
        )

        return Response({
            "message": "Medical record access revoked.",
            "access_id": access.id,
            "is_active": False,
        })


# =====================================================
# MEDICAL RECORDS
# =====================================================

class MedicalRecordView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        role = get_role(request.user)

        if role == UserProfile.Role.PATIENT:

            records = MedicalRecord.objects.filter(
                patient=request.user
            )

        elif role == UserProfile.Role.DOCTOR:

            doctor = get_doctor_profile(request.user)

            if doctor is None:
                return Response(
                    {"error": "Doctor profile not found."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            records = MedicalRecord.objects.filter(
                patient__record_access_grants__doctor=doctor,
                patient__record_access_grants__is_active=True,
                patient__record_access_grants__hospital=F("hospital"),
                hospital__status=Hospital.Status.APPROVED,
                hospital__doctor_affiliations__doctor=doctor,
                hospital__doctor_affiliations__status=DoctorAffiliation.Status.APPROVED,
            ).distinct()

        elif role == UserProfile.Role.HOSPITAL_ADMIN:

            records = MedicalRecord.objects.filter(
                hospital__created_by=request.user
            )

        else:
            return Response(
                {"error": "Not authorized."},
                status=status.HTTP_403_FORBIDDEN,
            )

        records = list(
            records.select_related(
                "patient",
                "doctor__user",
                "hospital",
            )
        )

        for record in records:
            log_action(
                actor=request.user,
                patient=record.patient,
                hospital=record.hospital,
                medical_record=record,
                action=AuditLog.Action.RECORD_VIEWED,
            )

        serializer = MedicalRecordSerializer(records, many=True)

        return Response(serializer.data)

    @transaction.atomic
    def post(self, request):

        if get_role(request.user) != UserProfile.Role.DOCTOR:
            return Response(
                {"error": "Only doctors can create medical records."},
                status=status.HTTP_403_FORBIDDEN,
            )

        doctor = get_doctor_profile(request.user)

        if doctor is None:
            return Response(
                {"error": "Doctor profile not found."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = MedicalRecordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        patient = serializer.validated_data["patient"]
        hospital = serializer.validated_data["hospital"]

        if hospital.status != Hospital.Status.APPROVED:
            return Response(
                {"error": "Hospital is not approved."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not has_approved_affiliation(doctor, hospital):
            return Response(
                {"error": "Doctor is not affiliated with this hospital."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if not has_patient_consent(patient, doctor, hospital):
            return Response(
                {
                    "error": (
                        "Patient has not granted access "
                        "to these records."
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        record = serializer.save(
            doctor=doctor,
            hospital=hospital,
        )

        log_action(
            actor=request.user,
            patient=patient,
            hospital=hospital,
            medical_record=record,
            action=AuditLog.Action.RECORD_CREATED,
        )

        return Response(
            MedicalRecordSerializer(record).data,
            status=status.HTTP_201_CREATED,
        )


# =====================================================
# AUDIT LOGS
# =====================================================

class AuditLogView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        role = get_role(request.user)

        if role == UserProfile.Role.PLATFORM_ADMIN:
            logs = AuditLog.objects.all()

        elif role == UserProfile.Role.HOSPITAL_ADMIN:
            logs = AuditLog.objects.filter(
                hospital__created_by=request.user,
                hospital__status=Hospital.Status.APPROVED,
            )

        elif role == UserProfile.Role.PATIENT:
            logs = AuditLog.objects.filter(
                patient=request.user
            )

        else:
            return Response(
                {"error": "Not authorized to view audit logs."},
                status=status.HTTP_403_FORBIDDEN,
            )

        logs = logs.select_related(
            "actor",
            "patient",
            "hospital",
            "medical_record",
        ).order_by("-created_at")

        return Response(
            AuditLogSerializer(logs, many=True).data
        )


# =====================================================
# PATIENT HOSPITAL DISCOVERY
# =====================================================

class HospitalListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        if get_role(request.user) != UserProfile.Role.PATIENT:
            return Response(
                {"error": "Only patients can view hospitals."},
                status=status.HTTP_403_FORBIDDEN,
            )

        hospitals = Hospital.objects.filter(
            status=Hospital.Status.APPROVED
        ).prefetch_related(
            "doctor_affiliations__doctor__user"
        ).order_by("name")

        serializer = HospitalListSerializer(
            hospitals,
            many=True,
        )

        return Response(serializer.data)


# =====================================================
# HOSPITAL ADMIN PROFILE AND SETTINGS
# =====================================================

class HospitalProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get_hospital(self, request):

        if get_role(request.user) != UserProfile.Role.HOSPITAL_ADMIN:
            return None

        return get_object_or_404(
            Hospital,
            created_by=request.user,
        )

    def get(self, request):

        hospital = self.get_hospital(request)

        if hospital is None:
            return Response(
                {"error": "Only Hospital Admin can view this profile."},
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response({
            "id": hospital.id,
            "name": hospital.name,
            "registration_number": hospital.registration_number,
            "email": hospital.email,
            "phone_number": hospital.phone_number,
            "address": hospital.address,
            "city": hospital.city,
            "state": hospital.state,
            "pincode": hospital.pincode,
            "description": hospital.description,
            "status": hospital.status,
            "created_at": hospital.created_at,
            "updated_at": hospital.updated_at,
            "admin_username": request.user.username,
            "admin_email": request.user.email,
        })

    def patch(self, request):

        hospital = self.get_hospital(request)

        if hospital is None:
            return Response(
                {"error": "Only Hospital Admin can update this profile."},
                status=status.HTTP_403_FORBIDDEN,
            )

        allowed_fields = [
            "name",
            "email",
            "phone_number",
            "address",
            "city",
            "state",
            "pincode",
            "description",
        ]

        updates = {}

        for field in allowed_fields:

            if field in request.data:
                value = request.data[field]

                if value is None:
                    return Response(
                        {"error": f"{field} cannot be null."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                if field != "description" and not str(value).strip():
                    return Response(
                        {"error": f"{field} cannot be empty."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                updates[field] = (
                    value.strip()
                    if isinstance(value, str)
                    else value
                )

        if not updates:
            return Response(
                {"error": "No valid fields provided for update."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if "email" in updates:

            if Hospital.objects.filter(
                email__iexact=updates["email"]
            ).exclude(id=hospital.id).exists():

                return Response(
                    {"error": "This hospital email is already registered."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        for field, value in updates.items():
            setattr(hospital, field, value)

        hospital.save()

        return Response({
            "message": "Hospital details updated successfully.",
            "hospital_id": hospital.id,
            "updated_fields": list(updates.keys()),
        })
