from django.shortcuts import render

# Create your views here.
from django.shortcuts import render
from django.template import context
from urllib3 import request

def admin_dashboard(request):
    return render(request, 'admin_panel/dashboard.html')
def live_classes(request):
    return render(request, 'admin_panel/live_classes.html')
def applications(request):

    stats = [
    ("Total Applications", "fa-file-lines",
     "bg-blue-100 text-blue-600"),

    ("Pending", "fa-clock",
     "bg-yellow-100 text-yellow-600"),

    ("Approved", "fa-circle-check",
     "bg-green-100 text-green-600"),

    ("Rejected", "fa-circle-xmark",
     "bg-red-100 text-red-600"),
]

    context = {
        'stats': stats,
    }

    return render(request, 'admin_panel/applications.html', context)
def teachers(request):
    return render(request, 'admin_panel/teachers.html')
def teacher_dashboard(request):
    return render(request, 'admin_panel/teacher_dashboard.html')
def students(request):
    return render(request, 'admin_panel/students.html')
def add_student(request):
    return render(request, 'admin_panel/add_student.html')
def semesters(request):
    return render(request, 'admin_panel/semesters.html')
def add_semester(request):
    return render(request, 'admin_panel/add_semester.html')
def subjects_syllabus(request):
    return render(request, 'admin_panel/subjects_syllabus.html')
def add_subject(request):
    return render(request, 'admin_panel/add_subjects.html')
def add_syllabus(request):
    return render(request, 'admin_panel/add_syllabus.html')
def subject_assignment(request):
    return render(request, 'admin_panel/subject_assignment.html')
def timetables(request):
    return render(request, 'admin_panel/timetable.html')
def timings_ai(request):
    return render(request,'admin_panel/timings_ai.html')
def requests_leaves(request):
    return render( request, 'admin_panel/requests_leaves.html' )
def announcements(request):
    return render(request,'admin_panel/announcements.html',
        {
            'departments': [],
            'announcements': [],
        }
    )
def report(request):
    return render(request, 'admin_panel/reports.html')
def audit_logs(request):
    return render(request, 'admin_panel/audit_logs.html')
def register_teacher(request):
    return render(request, 'admin_panel/register_teacher.html')
def student_attendance_report(request):
    return render(request, 'admin_panel/student_attendance_report.html')
def teacher_report(request):
    return render(request, 'admin_panel/teacher_report.html')
def syllabus_report(request):
    return render(request, 'admin_panel/syllabus_report.html')
def payment_report(request):
    return render(request, 'admin_panel/payment_report.html')
def settings(request):
    return render(request, 'admin_panel/settings.html')