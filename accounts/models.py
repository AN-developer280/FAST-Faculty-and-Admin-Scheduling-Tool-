
from django.db import models
from django.utils import timezone
import uuid
from django.conf import settings
from .validators import validate_teacher_cv


class TeacherInvitation(models.Model):

    teacher_name = models.CharField(max_length=150)

    email = models.EmailField(db_index=True)

    token_hash = models.CharField(max_length=64, unique=True)

    expires_at = models.DateTimeField()

    is_used = models.BooleanField(default=False)

    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.teacher_name} - {self.email}"

    @property
    def is_expired(self):
        return timezone.now() >= self.expires_at

def teacher_cv_upload_path(instance, filename):
    return f"teacher_cvs/{uuid.uuid4()}.pdf"


class TeacherProfile(models.Model):

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='teacher_profile'
    )

    cv = models.FileField(
        upload_to=teacher_cv_upload_path,
        validators=[validate_teacher_cv]
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Teacher Profile - {self.user.username}"

