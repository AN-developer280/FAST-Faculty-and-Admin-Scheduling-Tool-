from django.urls import path
from . import views
app_name = 'admin_panel'
 
urlpatterns = [
    path('', views.admin_dashboard, name='admin_dashboard'),
     path('live-classes/', views.live_classes, name='live_classes'),
     path('room-allocation/',views.room_allocation,name='room_allocation'),
     path('applications/', views.applications, name='applications'),
     path('teachers/', views.teachers, name='teachers'),
     path('teacher-dashboard/', views.teacher_dashboard, name='teacher_dashboard'),
     path('students/', views.students, name='students'),
     path('students/add/', views.add_student, name='add_student'),
     path('semesters/', views.semesters, name='semesters'),
     path('add-semester/', views.add_semester, name='add_semester'),
     path('subjects-syllabus/', views.subjects_syllabus, name='subjects_syllabus'),
     path('add-subjects/', views.add_subject, name='add_subjects'),
     path('add-syllabus/', views.add_syllabus, name='add_syllabus'),
     path('subject-assignment/',views.subject_assignment, name='subject_assignment'),
     path('timetables/', views.timetables, name='timetables'),
    path('timings_ai/', views.timings_ai, name='timings_ai'),
    path( 'requests-leaves/',views.requests_leaves,name='requests_leaves'),
    path('announcements/', views.announcements, name='announcements'),
    path('reports/', views.report, name='report'),
    path('audit-logs/', views.audit_logs, name='audit_logs'),
    path('register-teacher/', views.register_teacher, name='register_teacher'),
    path('student-attendance-report/', views.student_attendance_report, name='student_attendance_report'),
   path('teacher-report/', views.teacher_report, name='teacher_report'),
   path('syllabus-report/', views.syllabus_report, name='syllabus_report'),
   path('payment-report/', views.payment_report, name='payment_report'),
   path('settings/', views.settings, name='settings'),
       # Finance
    path('payment-rates/', views.payment_rates, name='payment_rates'),
    path('payments/', views.payments, name='payments'),
    path('salary-sheet/', views.salary_sheet, name='salary_sheet'),
 
]