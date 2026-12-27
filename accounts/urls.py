from django.contrib.auth import logout
from django.shortcuts import redirect
from django.urls import path
from . import views

app_name = 'accounts'

urlpatterns = [
    path('login/', views.login, name='login'),
    path(
    'teacher-registration/<str:token>/',
    views.complete_teacher_registration,
    name='complete_teacher_registration'
    ),
    path(
    'teacher-cv/<int:user_id>/',
    views.download_teacher_cv,
    name='download_teacher_cv'
    ),
    path('forgot-password/', views.forgot_password, name='forgot_password'),
    path('reset-password/', views.reset_password, name='reset_password'),
    path('teacher-application/',views.teacher_application, name='teacher_application'),
    path('set-password/', views.set_password, name='set_password'),
    path('logout/', views.logout_view, name='logout'),
]