
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    RegisterView,
    UserProfileView,
    PatientDashboardView,
    DoctorRegisterView,
    DoctorDashboardView,
)

from .platform_admin_views import PlatformAdminUserListView
from .doctor_verification_views import PlatformAdminDoctorVerificationView


urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),

    path("login/", TokenObtainPairView.as_view(), name="login"),

    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    path("profile/", UserProfileView.as_view(), name="profile"),

    path(
        "patient/dashboard/",
        PatientDashboardView.as_view(),
        name="patient_dashboard",
    ),

    path(
        "doctor/register/",
        DoctorRegisterView.as_view(),
        name="doctor_register",
    ),

    path(
        "doctor/dashboard/",
        DoctorDashboardView.as_view(),
        name="doctor_dashboard",
    ),

    path(
        "platform-admin/users/",
        PlatformAdminUserListView.as_view(),
        name="platform_admin_users",
    ),

    path(
        "platform-admin/doctors/",
        PlatformAdminDoctorVerificationView.as_view(),
        name="platform_admin_doctors",
    ),

    path(
        "platform-admin/doctors/<int:doctor_id>/verification/",
        PlatformAdminDoctorVerificationView.as_view(),
        name="platform_admin_doctor_verification",
    ),
]
