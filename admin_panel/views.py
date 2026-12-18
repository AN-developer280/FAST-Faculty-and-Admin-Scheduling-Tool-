import hashlib
import secrets

from datetime import timedelta

from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth.decorators import user_passes_test
from django.core.mail import send_mail
from django.urls import reverse
from django.utils import timezone
from django.views.decorators.http import require_http_methods

from accounts.models import TeacherInvitation

from django.contrib.auth.models import User
from django.core.validators import validate_email
from django.core.exceptions import ValidationError

def is_admin_user(user):
    return (
        user.is_authenticated
        and (
            user.is_superuser
            or user.groups.filter(name='Admin').exists()
        )
    )


admin_required = user_passes_test(
    is_admin_user,
    login_url='accounts:login'
)



@admin_required
def admin_dashboard(request):
    return render(request, 'admin_panel/dashboard.html')

@admin_required
def live_classes(request):
    return render(request, 'admin_panel/live_classes.html')

@admin_required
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
@admin_required
def teachers(request):
    return render(request, 'admin_panel/teachers.html')

@admin_required
def teacher_dashboard(request):
    return render(request, 'admin_panel/teacher_dashboard.html')

@admin_required
def students(request):
    return render(request, 'admin_panel/students.html')

@admin_required
def add_student(request):
    return render(request, 'admin_panel/add_student.html')

@admin_required
def semesters(request):
    return render(request, 'admin_panel/semesters.html')

@admin_required
def add_semester(request):
    return render(request, 'admin_panel/add_semester.html')

@admin_required
def subjects_syllabus(request):
    return render(request, 'admin_panel/subjects_syllabus.html')

@admin_required
def add_subject(request):
    return render(request, 'admin_panel/add_subjects.html')

@admin_required
def add_syllabus(request):
    return render(request, 'admin_panel/add_syllabus.html')

@admin_required
def subject_assignment(request):
    return render(request, 'admin_panel/subject_assignment.html')

@admin_required
def timetables(request):
    return render(request, 'admin_panel/timetable.html')

@admin_required
def timings_ai(request):
    return render(request,'admin_panel/timings_ai.html')

@admin_required
def requests_leaves(request):
    return render( request, 'admin_panel/requests_leaves.html' )

@admin_required
def announcements(request):
    return render(request,'admin_panel/announcements.html',
        {
            'departments': [],
            'announcements': [],
        }
    )
@admin_required
def report(request):
    return render(request, 'admin_panel/reports.html')
@admin_required
def audit_logs(request):
    return render(request, 'admin_panel/audit_logs.html')


@admin_required
@require_http_methods(["GET", "POST"])
def register_teacher(request):
    if request.method == "POST":
        teacher_name = request.POST.get('full_name', '').strip()
        email = request.POST.get('email', '').strip().lower()

        if not teacher_name or not email:
            messages.error(request, 'Teacher name and email are required.')
            return render(request, 'admin_panel/register_teacher.html')

        try:
            validate_email(email)
        except ValidationError:
            messages.error(request, 'Please enter a valid email address.')
            return render(request, 'admin_panel/register_teacher.html')

        if User.objects.filter(email__iexact=email).exists():
            messages.error(request, 'An account with this email already exists.')
            return render(request, 'admin_panel/register_teacher.html')

        now = timezone.now()

        if TeacherInvitation.objects.filter(
            email__iexact=email,
            is_used=False,
            expires_at__gt=now
        ).exists():
            messages.error(
                request,
                'An active invitation already exists for this email.'
            )
            return render(request, 'admin_panel/register_teacher.html')

        raw_token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(
            raw_token.encode('utf-8')
        ).hexdigest()

        invitation = TeacherInvitation.objects.create(
            teacher_name=teacher_name,
            email=email,
            token_hash=token_hash,
            expires_at=now + timedelta(hours=24)
        )

        registration_path = reverse(
            'accounts:complete_teacher_registration',
            kwargs={'token': raw_token}
        )

        registration_link = request.build_absolute_uri(registration_path)

        try:
            email_sent = send_mail(
                subject='Invitation to Register on FAST Faculty Portal',
                message=(
                    f'Hello {teacher_name},\n\n'
                    'You have been invited to register on the FAST Faculty Portal.\n\n'
                    f'Complete your registration using this link:\n{registration_link}\n\n'
                    'This link will expire after 24 hours and can only be used once.'
                ),
                from_email=None,
                recipient_list=[email],
                fail_silently=False,
            )

            if email_sent != 1:
                raise Exception('Email was not sent.')

        except Exception:
            invitation.delete()
            messages.error(
                request,
                'Invitation email could not be sent. Please try again.'
            )
            return render(request, 'admin_panel/register_teacher.html')

        messages.success(
            request,
            f'Invitation successfully sent to {email}.'
        )
        return redirect('admin_panel:register_teacher')

    return render(request, 'admin_panel/register_teacher.html')

@admin_required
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