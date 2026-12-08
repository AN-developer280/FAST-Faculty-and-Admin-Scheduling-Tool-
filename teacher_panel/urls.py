from django.urls import path
from . import views

app_name = 'teacher'

urlpatterns = [

    # Main
    path('', views.home, name='home'),

    # Academic
    path('department/', views.department, name='department'),
    path('timetable/', views.timetable, name='timetable'),
    path('syllabus-tracker/', views.syllabus_tracker, name='syllabus_tracker'),
    path('attendance/', views.attendance, name='attendance'),
    path('diary/', views.teacher_diary, name='teacher_diary'),

    # Communication
    path('leave-request/', views.leave_request, name='leave_request'),
    path('announcements/', views.announcements, name='announcements'),

    # Performance
    path('my-report/', views.my_report, name='my_report'),
    path('my-pay/', views.my_pay, name='my_pay'),

    # Account
    path('profile/', views.profile, name='profile'),

]