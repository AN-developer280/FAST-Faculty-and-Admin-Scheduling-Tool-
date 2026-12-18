from django.shortcuts import render
from django.urls import reverse
from django.utils import timezone
from django.contrib.auth.decorators import user_passes_test


def is_teacher_user(user):
    return (
        user.is_authenticated
        and user.groups.filter(name='Teacher').exists()
    )


teacher_required = user_passes_test(
    is_teacher_user,
    login_url='accounts:login'
)
 

# Home Page
  
@teacher_required
def home(request):

    pending_reminders = [
        {
            'title': 'Attendance Pending',
            'description': "Today's lecture attendance has not been submitted.",
            'icon': 'fa-solid fa-clipboard-check',
            'action_url': reverse('teacher:attendance'),
            'action_label': 'Mark Attendance',
        },
        {
            'title': 'Diary Pending',
            'description': "Submit your teaching diary for today's lecture.",
            'icon': 'fa-solid fa-book-open',
            'action_url': reverse('teacher:teacher_diary'),
            'action_label': 'Submit Diary',
        },
    ]

    context = {
        'pending_reminders': pending_reminders,
    }

    return render(request, 'teacher/home.html', context)
 


# Department Page
@teacher_required
def department(request):

    weekdays = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
    ]

    return render(request, 'teacher/department.html', {
        'departments': [],
        'subjects': [],
        'credit_hours_limit': 18,
        'weekdays': weekdays,
    })


# Timetable Page
@teacher_required
def timetable(request):

    days = [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'saturday',
    ]

    timetable_days = [
        {
            'name': day,
            'classes': []
        }
        for day in days
    ]

    context = {
        'has_subjects': False,
        'timetable_days': timetable_days,
        'timing_label': 'Lecture timings',
        'daily_slots': [],
    }

    return render(request, 'teacher/timetable.html', context)

# Syllabus Tracker Page
@teacher_required
def syllabus_tracker(request):
   
    return render(request, 'teacher/syllabus_tracker.html')

 
# Attendance Page
@teacher_required
def attendance(request):

    context = {
        'subjects': [],
        'students': [],
        'saved_records': [],
        'attendance_gate': '',
        'selected_subject': None,
    }

    return render(
        request,
        'teacher/attendance.html',
        context
    )

# teacher diary Page
@teacher_required
def teacher_diary(request):

    context = {
        'subjects': [],
        'topics': [],
        'diary_history': [],
        'selected_subject': None,
        'diary_gate': '',
    }

    return render(
        request,
        'teacher/teacher_diary.html',
        context
    )


# Leave & Request Page
@teacher_required
def leave_request(request):

    context = {
        'subjects': [],
        'requests': [],
    }

    return render(
        request,
        'teacher/leave_request.html',
        context
    )

# Announcements Page
@teacher_required
def announcements(request):

    context = {
        'personal_notifications': [],
        'announcements': [],
    }

    return render(
        request,
        'teacher/announcements.html',
        context
    )
   


# My Report Page
@teacher_required
def my_report(request):

    context = {

        'teacher': {},

        'generated_date': '',

        'report': {

            'subject_count': 0,
            'credit_hours': 0,
            'lectures_per_week': 0,
            'hours_per_week': 0,

            'syllabus_percent': 0,
            'topics_done': 0,
            'topics_remaining': 0,
            'missed_lectures': 0,

            'average_attendance': None,

            'summary': '',

        },

        'subject_reports': [],

        'timetable_days': [],

        'requests': [],

    }

    return render(
        request,
        'teacher/my_report.html',
        context
    )

 

# My Pay Page
@teacher_required
def my_pay(request):

    today = timezone.localdate()

    default_from = today.replace(day=1)

    from_date = request.GET.get(
        'from',
        default_from.isoformat()
    )

    to_date = request.GET.get(
        'to',
        today.isoformat()
    )

    context = {

        'teacher_name': '',
        'department': '',

        'from_date': from_date,
        'to_date': to_date,

        'pay_summary': {
            'lectures': 0,
            'earned': 0,
            'unpaid': 0,
            'paid': 0,
        },

        'subject_rates': [],

        'payment_history': [],

    }

    return render(
        request,
        'teacher/my_pay.html',
        context
    )

  


# Profile Page
@teacher_required
def profile(request):

    context = {
        'profile': {},

        'active_semester': None,
    }

    return render(
        request,
        'teacher/profile.html',
        context
    )