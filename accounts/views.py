from accounts.models import TeacherInvitation, TeacherProfile
from accounts.validators import validate_teacher_cv
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.contrib.auth import authenticate, login as auth_login,logout
from django.contrib.auth.models import User, Group
from django.views.decorators.http import require_http_methods

from django.core.cache import cache
import hashlib

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.db import transaction

from django.http import FileResponse, Http404
from django.contrib.auth.decorators import login_required


# Login rate limiting configuration
LOGIN_LIMIT = 5
IP_LOGIN_LIMIT = 20
LOGIN_TIMEOUT = 15 * 60


def get_rate_limit_key(value):
    hashed_value = hashlib.sha256(
        value.encode('utf-8')
    ).hexdigest()

    return f"login_attempt:{hashed_value}"


def get_client_ip(request):
    return request.META.get('REMOTE_ADDR', 'unknown')


def is_login_blocked(identifier, ip_address):
    identifier_key = get_rate_limit_key(
        f"username:{identifier.lower()}"
    )

    ip_key = get_rate_limit_key(
        f"ip:{ip_address}"
    )

    identifier_attempts = cache.get(identifier_key, 0)
    ip_attempts = cache.get(ip_key, 0)

    return (
        identifier_attempts >= LOGIN_LIMIT
        or ip_attempts >= IP_LOGIN_LIMIT
    )


def record_failed_login(identifier, ip_address):
    identifier_key = get_rate_limit_key(
        f"username:{identifier.lower()}"
    )

    ip_key = get_rate_limit_key(
        f"ip:{ip_address}"
    )

    for key in (identifier_key, ip_key):
        if not cache.add(key, 1, timeout=LOGIN_TIMEOUT):
            try:
                cache.incr(key)
            except ValueError:
                cache.add(key, 1, timeout=LOGIN_TIMEOUT)
def reset_login_attempts(identifier):
    identifier_key = get_rate_limit_key(
        f"username:{identifier.lower()}"
    )

    cache.delete(identifier_key)



@require_http_methods(["GET", "POST"])
def login(request):

    if request.method == "POST":

        username_or_email = request.POST.get('username', '').strip()
        password = request.POST.get('password', '')
        remember_me = request.POST.get('remember_me')

        ip_address = get_client_ip(request)

        if not username_or_email or not password:
            messages.error(
                request,
                'Invalid username/email or password.'
            )
            return render(request, 'accounts/login.html')

        # Resolve username or email into a canonical username
        user_identifier = username_or_email

        if '@' in username_or_email:
            matching_users = User.objects.filter(
                email__iexact=username_or_email
            ).values_list('username', flat=True)[:2]

            matching_usernames = list(matching_users)

            if len(matching_usernames) != 1:
                record_failed_login(username_or_email, ip_address)

                messages.error(
                    request,
                    'Invalid username/email or password.'
                )
                return render(request, 'accounts/login.html')

            user_identifier = matching_usernames[0]

        # Check rate limit using canonical username
        if is_login_blocked(user_identifier, ip_address):
            messages.error(
                request,
                'Too many failed login attempts. Please try again after 15 minutes.'
            )
            return render(request, 'accounts/login.html')

        # Authenticate credentials
        user = authenticate(
            request,
            username=user_identifier,
            password=password
        )

        if user is None:
            record_failed_login(user_identifier, ip_address)

            messages.error(
                request,
                'Invalid username/email or password.'
            )
            return render(request, 'accounts/login.html')

        # Reject inactive accounts
        if not user.is_active:
            messages.error(
                request,
                'Invalid username/email or password.'
            )
            return render(request, 'accounts/login.html')

        # Verify user role
        if user.is_superuser:
            dashboard_url = 'admin_panel:admin_dashboard'

        elif user.groups.filter(name='Admin').exists():
            dashboard_url = 'admin_panel:admin_dashboard'

        elif user.groups.filter(name='Teacher').exists():
            dashboard_url = 'teacher:home'

        else:
            messages.error(
                request,
                'Invalid username/email or password.'
            )
            return render(request, 'accounts/login.html')

        # Reset username counter and create session
        reset_login_attempts(user_identifier)
        auth_login(request, user)

        # Remember me
        if remember_me:
            request.session.set_expiry(60 * 60 * 24 * 14)
        else:
            request.session.set_expiry(0)

        return redirect(dashboard_url)

    return render(request, 'accounts/login.html')


def register_view(request):
    return render(request, 'accounts/register.html')


def forgot_password(request):
    return render(request, 'accounts/forgot_password.html')
def reset_password(request):
    return render(request, 'accounts/reset_password.html')
def teacher_application(request):
    return render(request, 'accounts/teacher_application.html')
def set_password(request):
    return render(request, 'accounts/set_password.html')

# logout view
def logout_view(request):
    logout(request)
    return redirect('core:home')



@require_http_methods(["GET", "POST"])
def complete_teacher_registration(request, token):
    token_hash = hashlib.sha256(
        token.encode('utf-8')
    ).hexdigest()

    if request.method == 'POST':
        with transaction.atomic():
            invitation = (
                TeacherInvitation.objects
                .select_for_update()
                .filter(token_hash=token_hash)
                .first()
            )

            if (
                invitation is None
                or invitation.is_used
                or invitation.is_expired
            ):
                messages.error(
                    request,
                    'This invitation link is invalid or expired.'
                )
                return redirect('accounts:login')

            username = request.POST.get('username', '').strip()
            password = request.POST.get('password', '')
            confirm_password = request.POST.get('confirm_password', '')
            cv_file = request.FILES.get('cv')

            # Required fields
            if not username or not password or not confirm_password or not cv_file:
                messages.error(
                    request,
                    'All fields are required, including CV.'
                )
                return render(
                    request,
                    'accounts/complete_teacher_registration.html',
                    {'invitation': invitation}
                )

            # Confirm password
            if password != confirm_password:
                messages.error(request, 'Passwords do not match.')
                return render(
                    request,
                    'accounts/complete_teacher_registration.html',
                    {'invitation': invitation}
                )

            # Check username
            if User.objects.filter(username__iexact=username).exists():
                messages.error(
                    request,
                    'This username is already taken.'
                )
                return render(
                    request,
                    'accounts/complete_teacher_registration.html',
                    {'invitation': invitation}
                )

            # Validate CV
            try:
                validate_teacher_cv(cv_file)
            except ValidationError as error:
                messages.error(request, error.messages[0])
                return render(
                    request,
                    'accounts/complete_teacher_registration.html',
                    {'invitation': invitation}
                )

            # Prepare user
            new_user = User(
                username=username,
                email=invitation.email,
                first_name=invitation.teacher_name
            )

            # Validate password
            try:
                validate_password(password, user=new_user)
            except ValidationError as errors:
                for error in errors:
                    messages.error(request, error)

                return render(
                    request,
                    'accounts/complete_teacher_registration.html',
                    {'invitation': invitation}
                )

            new_user.set_password(password)
            new_user.save()

            # Assign Teacher role
            teacher_group = Group.objects.get(name='Teacher')
            new_user.groups.add(teacher_group)

            # Save teacher CV
            TeacherProfile.objects.create(
                user=new_user,
                cv=cv_file
            )

            # Mark invitation as used
            invitation.is_used = True
            invitation.save(update_fields=['is_used'])

        messages.success(
            request,
            'Registration completed successfully. You can now log in.'
        )
        return redirect('accounts:login')

    invitation = TeacherInvitation.objects.filter(
        token_hash=token_hash
    ).first()

    if (
        invitation is None
        or invitation.is_used
        or invitation.is_expired
    ):
        messages.error(
            request,
            'This invitation link is invalid or expired.'
        )
        return redirect('accounts:login')

    return render(
        request,
        'accounts/complete_teacher_registration.html',
        {'invitation': invitation}
    )


@login_required(login_url='accounts:login')
def download_teacher_cv(request, user_id):

    # Find the requested teacher profile
    profile = get_object_or_404(
        TeacherProfile.objects.select_related('user'),
        user_id=user_id
    )

    # Check whether the logged-in user is Admin or Super Admin
    is_admin = (
        request.user.is_superuser
        or request.user.groups.filter(name='Admin').exists()
    )

    # Teachers can access only their own CV
    is_own_cv = (
        request.user.groups.filter(name='Teacher').exists()
        and request.user.pk == profile.user_id
    )

    if not (is_admin or is_own_cv):
        raise Http404

    # Check whether CV file exists
    if not profile.cv:
        raise Http404

    try:
        file_handle = profile.cv.open('rb')
    except (FileNotFoundError, OSError):
        raise Http404

    response = FileResponse(
        file_handle,
        as_attachment=True,
        filename='teacher_cv.pdf',
        content_type='application/pdf'
    )

    response['X-Content-Type-Options'] = 'nosniff'
    response['Cache-Control'] = 'private, no-store'

    return response
