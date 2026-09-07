from django.urls import path
from .views import *
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('register/', register_user),
    path('login/', login_user),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    path('user/',manage_users),
    path('user/<int:id>/', manage_user_detail),
    
    path('users/residents/', get_residents),
    
    path('wells/', manage_well),
    path('wells/<int:id>/', manage_well_detail),
    
    path('assign-resident/', assign_resident_to_well),
    
    path('readings/', manage_sensor),
    
    path('classifications/', manage_classification),
    path('classifications/<int:id>/', manage_classification_detail),
    
    path('alerts/', manage_alert),
    path('alerts/resident/', resident_alerts),
    path('alerts/resident/<int:id>/read/', mark_resident_alert_read),
    path('alerts/<int:id>/', manage_alert_detail),
    path('alerts/<int:id>/send-email/', resend_alert_email),
    
    path('reports/', manage_report),
    path('reports/<int:id>/', manage_report_detail),
    
    path("generate-report/", generate_report),
    
    path('user_alerts/', manage_user_alert),
    path('user_alerts/<int:id>/', manage_user_alert_detail),
    
    path('predict/', predict_water),
    
]