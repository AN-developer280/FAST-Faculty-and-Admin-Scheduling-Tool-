
from django.test import TestCase
from django.core.cache import cache
from django.contrib.auth.models import User, Group
from django.urls import reverse

from accounts.views import (
    get_rate_limit_key,
    record_failed_login,
    is_login_blocked,
    reset_login_attempts,
)

from datetime import timedelta
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from accounts.models import TeacherInvitation, TeacherProfile

import hashlib
import tempfile
import shutil
from django.test import override_settings

class LoginRateLimitTests(TestCase):

    def setUp(self):
        cache.clear()
        self.username = "testteacher"
        self.ip_address = "192.0.2.10"

    def tearDown(self):
        cache.clear()

    def test_username_blocked_after_five_attempts(self):
        for _ in range(5):
            record_failed_login(self.username, self.ip_address)

        self.assertTrue(
            is_login_blocked(self.username, self.ip_address)
        )

    def test_ip_blocked_after_twenty_attempts(self):
        for i in range(20):
            record_failed_login(f"user{i}", self.ip_address)

        self.assertTrue(
            is_login_blocked("another-user", self.ip_address)
        )

    def test_username_counter_can_be_reset(self):
        for _ in range(5):
            record_failed_login(self.username, self.ip_address)

        reset_login_attempts(self.username)

        self.assertFalse(
            is_login_blocked(self.username, "192.0.2.11")
        )


class LoginViewTests(TestCase):

    def setUp(self):
        cache.clear()

        self.user = User.objects.create_user(
            username="testteacher",
            password="TestPass123!Secure"
        )

        teacher_group, _ = Group.objects.get_or_create(
            name="Teacher"
        )
        self.user.groups.add(teacher_group)

    def tearDown(self):
        cache.clear()

    def test_valid_teacher_login(self):
        response = self.client.post(
            reverse("accounts:login"),
            {
                "username": "testteacher",
                "password": "TestPass123!Secure",
            }
        )

        self.assertRedirects(
            response,
            reverse("teacher:home"),
            fetch_redirect_response=False
        )

    def test_invalid_password(self):
        response = self.client.post(
            reverse("accounts:login"),
            {
                "username": "testteacher",
                "password": "WrongPassword123!",
            }
        )

        self.assertEqual(response.status_code, 200)
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_inactive_user_cannot_login(self):
        self.user.is_active = False
        self.user.save()

        response = self.client.post(
            reverse("accounts:login"),
            {
                "username": "testteacher",
                "password": "TestPass123!Secure",
            }
        )

        self.assertEqual(response.status_code, 200)
        self.assertNotIn("_auth_user_id", self.client.session)
        




class TeacherRegistrationTests(TestCase):

    def setUp(self):
        cache.clear()
        Group.objects.get_or_create(name="Teacher")

        self.media_dir = tempfile.mkdtemp()
        self.media_settings = override_settings(
            MEDIA_ROOT=self.media_dir
        )
        self.media_settings.enable()

        self.raw_token = "test-registration-token-123"
        token_hash = hashlib.sha256(
            self.raw_token.encode('utf-8')
        ).hexdigest()

        self.invitation = TeacherInvitation.objects.create(
            teacher_name="Test Teacher",
            email="testteacher@example.com",
            token_hash=token_hash,
            expires_at=timezone.now() + timedelta(hours=1)
        )

        self.registration_url = reverse(
            "accounts:complete_teacher_registration",
            kwargs={"token": self.raw_token}
        )

        self.valid_pdf = SimpleUploadedFile(
            "teacher_cv.pdf",
            b"%PDF-1.4\nTest PDF content",
            content_type="application/pdf"
        )

        self.registration_data = {
            "username": "newteacher",
            "password": "TestPass123!Secure",
            "confirm_password": "TestPass123!Secure",
            "cv": self.valid_pdf,
        }

    def tearDown(self):
        cache.clear()
        self.media_settings.disable()
        shutil.rmtree(self.media_dir, ignore_errors=True)

    def test_successful_teacher_registration_with_cv(self):
        response = self.client.post(
            self.registration_url,
            self.registration_data
        )

        self.assertRedirects(
            response,
            reverse("accounts:login"),
            fetch_redirect_response=False
        )

        user = User.objects.get(username="newteacher")

        self.assertTrue(
            user.groups.filter(name="Teacher").exists()
        )

        self.assertTrue(
            TeacherProfile.objects.filter(user=user).exists()
        )

        profile = TeacherProfile.objects.get(user=user)

        self.assertTrue(profile.cv.name.endswith(".pdf"))
        self.assertTrue(profile.cv.storage.exists(profile.cv.name))

        self.invitation.refresh_from_db()
        self.assertTrue(self.invitation.is_used)

    def test_invalid_file_is_rejected(self):
        invalid_file = SimpleUploadedFile(
            "fake.pdf",
            b"This is not a PDF file",
            content_type="application/pdf"
        )

        data = self.registration_data.copy()
        data["cv"] = invalid_file

        response = self.client.post(
            self.registration_url,
            data
        )

        self.assertEqual(response.status_code, 200)
        self.assertFalse(
            User.objects.filter(username="newteacher").exists()
        )

        self.invitation.refresh_from_db()
        self.assertFalse(self.invitation.is_used)

    def test_file_larger_than_five_mb_is_rejected(self):
        large_file = SimpleUploadedFile(
            "large.pdf",
            b"%PDF-" + (b"A" * (5 * 1024 * 1024)),
            content_type="application/pdf"
        )

        data = self.registration_data.copy()
        data["cv"] = large_file

        response = self.client.post(
            self.registration_url,
            data
        )

        self.assertEqual(response.status_code, 200)
        self.assertFalse(
            User.objects.filter(username="newteacher").exists()
        )

    def test_registration_without_cv_is_rejected(self):
        data = self.registration_data.copy()
        data.pop("cv")

        response = self.client.post(
            self.registration_url,
            data
        )

        self.assertEqual(response.status_code, 200)
        self.assertFalse(
            User.objects.filter(username="newteacher").exists()
        )
    
    def test_expired_invitation_is_rejected(self):
        self.invitation.expires_at = timezone.now() - timedelta(hours=1)
        self.invitation.save()

        response = self.client.post(
            self.registration_url,
            self.registration_data
        )

        self.assertRedirects(
            response,
            reverse("accounts:login"),
            fetch_redirect_response=False
        )

        self.assertFalse(
            User.objects.filter(username="newteacher").exists()
        )

    def test_invalid_token_is_rejected(self):
        invalid_url = reverse(
            "accounts:complete_teacher_registration",
            kwargs={"token": "invalid-token-123"}
        )

        response = self.client.post(
            invalid_url,
            self.registration_data
        )

        self.assertRedirects(
            response,
            reverse("accounts:login"),
            fetch_redirect_response=False
        )

        self.assertFalse(
            User.objects.filter(username="newteacher").exists()
        )

    def test_used_invitation_is_rejected(self):
        self.invitation.is_used = True
        self.invitation.save()

        response = self.client.post(
            self.registration_url,
            self.registration_data
        )

        self.assertRedirects(
            response,
            reverse("accounts:login"),
            fetch_redirect_response=False
        )

        self.assertFalse(
            User.objects.filter(username="newteacher").exists()
        )

    def test_duplicate_username_is_rejected(self):
        User.objects.create_user(
            username="newteacher",
            password="ExistingPass123!Secure"
        )

        response = self.client.post(
            self.registration_url,
            self.registration_data
        )

        self.assertEqual(response.status_code, 200)

        self.assertEqual(
            User.objects.filter(username="newteacher").count(),
            1
        )

        self.invitation.refresh_from_db()
        self.assertFalse(self.invitation.is_used)


class TeacherCVDownloadTests(TestCase):

    def setUp(self):
        self.media_dir = tempfile.mkdtemp()
        self.media_settings = override_settings(
            MEDIA_ROOT=self.media_dir
        )
        self.media_settings.enable()

        self.teacher_group, _ = Group.objects.get_or_create(
            name="Teacher"
        )
        self.admin_group, _ = Group.objects.get_or_create(
            name="Admin"
        )

        self.teacher = User.objects.create_user(
            username="teacher1",
            password="TestPass123!Secure"
        )
        self.teacher.groups.add(self.teacher_group)

        self.other_teacher = User.objects.create_user(
            username="teacher2",
            password="TestPass123!Secure"
        )
        self.other_teacher.groups.add(self.teacher_group)

        self.admin = User.objects.create_user(
            username="admin1",
            password="TestPass123!Secure"
        )
        self.admin.groups.add(self.admin_group)

        self.super_admin = User.objects.create_superuser(
            username="superadmin",
            email="superadmin@example.com",
            password="TestPass123!Secure"
        )

        self.teacher_profile = self.create_profile(self.teacher)
        self.other_profile = self.create_profile(self.other_teacher)

    def create_profile(self, user):
        cv = SimpleUploadedFile(
            "teacher_cv.pdf",
            b"%PDF-1.4\nTest PDF content",
            content_type="application/pdf"
        )

        return TeacherProfile.objects.create(
            user=user,
            cv=cv
        )

    def tearDown(self):
        self.media_settings.disable()
        shutil.rmtree(self.media_dir, ignore_errors=True)

    def test_unauthenticated_user_cannot_download_cv(self):
        response = self.client.get(
            reverse(
                "accounts:download_teacher_cv",
                kwargs={"user_id": self.teacher.id}
            )
        )

        self.assertEqual(response.status_code, 302)
        self.assertIn(
            reverse("accounts:login"),
            response.url
        )

    def test_teacher_can_download_own_cv(self):
        self.client.force_login(self.teacher)

        response = self.client.get(
            reverse(
                "accounts:download_teacher_cv",
                kwargs={"user_id": self.teacher.id}
            )
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response["Content-Type"],
            "application/pdf"
        )

    def test_teacher_cannot_download_another_teacher_cv(self):
        self.client.force_login(self.teacher)

        response = self.client.get(
            reverse(
                "accounts:download_teacher_cv",
                kwargs={"user_id": self.other_teacher.id}
            )
        )

        self.assertEqual(response.status_code, 404)

    def test_admin_can_download_teacher_cv(self):
        self.client.force_login(self.admin)

        response = self.client.get(
            reverse(
                "accounts:download_teacher_cv",
                kwargs={"user_id": self.teacher.id}
            )
        )

        self.assertEqual(response.status_code, 200)

    def test_super_admin_can_download_teacher_cv(self):
        self.client.force_login(self.super_admin)

        response = self.client.get(
            reverse(
                "accounts:download_teacher_cv",
                kwargs={"user_id": self.teacher.id}
            )
        )

        self.assertEqual(response.status_code, 200)

    def test_missing_cv_file_returns_404(self):
        self.client.force_login(self.admin)

        self.teacher_profile.cv.delete(save=True)

        response = self.client.get(
            reverse(
                "accounts:download_teacher_cv",
                kwargs={"user_id": self.teacher.id}
            )
        )

        self.assertEqual(response.status_code, 404)

