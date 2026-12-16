
from datetime import timedelta
from unittest.mock import patch

from django.test import TestCase
from django.urls import reverse
from django.contrib.auth.models import User, Group
from django.utils import timezone

from accounts.models import TeacherInvitation


class TeacherInvitationTests(TestCase):

    def setUp(self):
        self.url = reverse("admin_panel:register_teacher")

        self.admin_group, _ = Group.objects.get_or_create(
            name="Admin"
        )

        self.admin = User.objects.create_user(
            username="testadmin",
            password="AdminPass123!Secure"
        )
        self.admin.groups.add(self.admin_group)

        self.teacher_data = {
            "full_name": "Test Teacher",
            "email": "teacher@example.com",
        }

    def test_admin_can_open_invitation_page(self):
        self.client.force_login(self.admin)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)

    @patch("admin_panel.views.send_mail", return_value=1)
    def test_admin_can_send_teacher_invitation(self, mock_send_mail):
        self.client.force_login(self.admin)

        response = self.client.post(
            self.url,
            self.teacher_data
        )

        self.assertRedirects(
            response,
            self.url,
            fetch_redirect_response=False
        )

        self.assertTrue(
            TeacherInvitation.objects.filter(
                email="teacher@example.com"
            ).exists()
        )

        invitation = TeacherInvitation.objects.get(
            email="teacher@example.com"
        )

        self.assertEqual(invitation.teacher_name, "Test Teacher")
        self.assertFalse(invitation.is_used)
        self.assertGreater(invitation.expires_at, timezone.now())

        mock_send_mail.assert_called_once()

    def test_teacher_cannot_access_invitation_page(self):
        teacher = User.objects.create_user(
            username="testteacher",
            password="TeacherPass123!Secure"
        )

        teacher_group, _ = Group.objects.get_or_create(
            name="Teacher"
        )
        teacher.groups.add(teacher_group)

        self.client.force_login(teacher)

        response = self.client.get(self.url)

        self.assertRedirects(
           response,
           reverse("accounts:login") + "?next=" + self.url,
           fetch_redirect_response=False
        )

    def test_unauthenticated_user_cannot_access_invitation_page(self):
        response = self.client.get(self.url)

        self.assertRedirects(
            response,
            reverse("accounts:login") + "?next=" + self.url,
            fetch_redirect_response=False
        )

    def test_invitation_requires_name_and_email(self):
        self.client.force_login(self.admin)

        response = self.client.post(
            self.url,
            {"full_name": "", "email": ""}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(TeacherInvitation.objects.count(), 0)

    def test_invalid_email_is_rejected(self):
        self.client.force_login(self.admin)

        response = self.client.post(
            self.url,
            {
                "full_name": "Test Teacher",
                "email": "invalid-email",
            }
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(TeacherInvitation.objects.count(), 0)

    @patch("admin_panel.views.send_mail", return_value=1)
    def test_duplicate_active_invitation_is_rejected(self, mock_send_mail):
        self.client.force_login(self.admin)

        TeacherInvitation.objects.create(
            teacher_name="Existing Teacher",
            email="teacher@example.com",
            token_hash="a" * 64,
            expires_at=timezone.now() + timedelta(hours=2)
        )

        response = self.client.post(
            self.url,
            self.teacher_data
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(TeacherInvitation.objects.count(), 1)
        mock_send_mail.assert_not_called()

    @patch("admin_panel.views.send_mail", side_effect=Exception("SMTP error"))
    def test_invitation_is_deleted_if_email_fails(self, mock_send_mail):
        self.client.force_login(self.admin)

        response = self.client.post(
            self.url,
            self.teacher_data
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(TeacherInvitation.objects.count(), 0)
