
from django.urls import path

from .views import (
    HospitalRegisterView,
    HospitalReviewView,
    HospitalProfileView,
    DoctorAffiliationView,
    AffiliationReviewView,
    AppointmentListCreateView,
    AppointmentStatusView,
    PatientRecordAccessView,
    MedicalRecordView,
    AuditLogView,
    HospitalListView,
)

from .platform_admin_views import PlatformAdminHospitalListView


urlpatterns = [
    path("register/", HospitalRegisterView.as_view(), name="hospital_register"),

    path("review/<int:hospital_id>/", HospitalReviewView.as_view(), name="hospital_review"),

    path("profile/", HospitalProfileView.as_view(), name="hospital_profile"),

    path("affiliations/", DoctorAffiliationView.as_view(), name="doctor_affiliations"),

    path("affiliations/<int:affiliation_id>/review/", AffiliationReviewView.as_view(), name="affiliation_review"),

    path("appointments/", AppointmentListCreateView.as_view(), name="appointments"),

    path("appointments/<int:appointment_id>/status/", AppointmentStatusView.as_view(), name="appointment_status"),

    path("record-access/", PatientRecordAccessView.as_view(), name="record_access"),

    path("record-access/<int:access_id>/", PatientRecordAccessView.as_view(), name="record_access_detail"),

    path("medical-records/", MedicalRecordView.as_view(), name="medical_records"),

    path("audit-logs/", AuditLogView.as_view(), name="audit_logs"),

    path("patient/hospitals/", HospitalListView.as_view(), name="patient_hospitals"),

    path("platform-admin/hospitals/", PlatformAdminHospitalListView.as_view(), name="platform_admin_hospitals"),
]
