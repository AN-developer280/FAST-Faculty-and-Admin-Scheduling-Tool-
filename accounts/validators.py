
from django.core.exceptions import ValidationError


MAX_CV_SIZE = 5 * 1024 * 1024  # 5 MB


def validate_teacher_cv(file):
    # Check file size
    if file.size > MAX_CV_SIZE:
        raise ValidationError(
            'CV file size must not exceed 5 MB.'
        )

    # Check PDF file signature
    file.seek(0)
    file_header = file.read(5)
    file.seek(0)

    if file_header != b'%PDF-':
        raise ValidationError(
            'Only valid PDF files are allowed.'
        )
