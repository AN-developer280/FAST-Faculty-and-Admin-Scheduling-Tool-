from django.shortcuts import render

# Create your views here.
from django.shortcuts import render


from django.shortcuts import render, redirect
from django.contrib import messages


def login(request):

    if request.method == 'POST':

        username = request.POST.get('username')
        password = request.POST.get('password')

        # Abhi frontend testing ke liye
        if username and password:
            messages.success(request, 'Login form submitted successfully!')
            return redirect('accounts:login')

        else:
            messages.error(request, 'Please fill in all fields.')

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
def logout_view(request):return redirect('core:home')