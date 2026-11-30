
from django.db import models
from django.contrib.auth.models import User


class Hospital(models.Model):

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    name = models.CharField(max_length=200)
    registration_number = models.CharField(max_length=100, unique=True)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=15)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)
    description = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )

    created_by = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="registered_hospitals"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class DoctorAffiliation(models.Model):

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    doctor = models.ForeignKey(
        "accounts.DoctorProfile",
        on_delete=models.CASCADE,
        related_name="affiliations"
    )

    hospital = models.ForeignKey(
        Hospital,
        on_delete=models.CASCADE,
        related_name="doctor_affiliations"
    )

    designation = models.CharField(max_length=100)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )

    requested_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.doctor.user.username} - {self.hospital.name}"


class Appointment(models.Model):

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        CONFIRMED = "CONFIRMED", "Confirmed"
        REJECTED = "REJECTED", "Rejected"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    patient = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="appointments"
    )

    doctor = models.ForeignKey(
        "accounts.DoctorProfile",
        on_delete=models.PROTECT,
        related_name="appointments"
    )

    hospital = models.ForeignKey(
        Hospital,
        on_delete=models.PROTECT,
        related_name="appointments"
    )

    appointment_date = models.DateField()
    appointment_time = models.TimeField()
    reason = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return (
            f"{self.patient.username} - "
            f"{self.doctor.user.username} - "
            f"{self.appointment_date}"
        )


class PatientRecordAccess(models.Model):
    patient = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="record_access_grants"
    )

    doctor = models.ForeignKey(
        "accounts.DoctorProfile",
        on_delete=models.PROTECT,
        related_name="patient_access_grants"
    )

    hospital = models.ForeignKey(
        Hospital,
        on_delete=models.PROTECT,
        related_name="patient_access_grants"
    )

    is_active = models.BooleanField(default=True)

    granted_at = models.DateTimeField(auto_now_add=True)

    revoked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["patient", "doctor", "hospital"],
                name="unique_patient_doctor_hospital_access"
            )
        ]

    def __str__(self):
        return f"{self.patient.username} - {self.doctor.user.username}"


class MedicalRecord(models.Model):
    patient = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="medical_records"
    )

    doctor = models.ForeignKey(
        "accounts.DoctorProfile",
        on_delete=models.PROTECT,
        related_name="created_medical_records"
    )

    hospital = models.ForeignKey(
        Hospital,
        on_delete=models.PROTECT,
        related_name="medical_records"
    )

    appointment = models.ForeignKey(
        Appointment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="medical_records"
    )

    diagnosis = models.CharField(max_length=300)

    symptoms = models.TextField(blank=True)

    treatment = models.TextField(blank=True)

    clinical_notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.patient.username} - {self.diagnosis}"



class AuditLog(models.Model):

    class Action(models.TextChoices):
        RECORD_CREATED = "RECORD_CREATED", "Record Created"
        RECORD_VIEWED = "RECORD_VIEWED", "Record Viewed"
        ACCESS_GRANTED = "ACCESS_GRANTED", "Access Granted"
        ACCESS_REVOKED = "ACCESS_REVOKED", "Access Revoked"
        APPOINTMENT_CREATED = "APPOINTMENT_CREATED", "Appointment Created"
        APPOINTMENT_UPDATED = "APPOINTMENT_UPDATED", "Appointment Updated"

    actor = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name="audit_actions"
    )

    patient = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_events"
    )

    hospital = models.ForeignKey(
        Hospital,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs"
    )

    medical_record = models.ForeignKey(
        MedicalRecord,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs"
    )

    action = models.CharField(
        max_length=50,
        choices=Action.choices
    )

    details = models.JSONField(
        default=dict,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.action} - {self.created_at}"
