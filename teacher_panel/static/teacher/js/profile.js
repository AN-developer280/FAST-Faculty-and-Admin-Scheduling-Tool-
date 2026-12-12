document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("change-password-form");

    const message = document.getElementById("password-message");


    if (!form) return;


    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const currentPassword =
            document.getElementById("current-password").value;

        const newPassword =
            document.getElementById("new-password").value;

        const confirmPassword =
            document.getElementById("confirm-password").value;


        message.classList.remove("hidden");

        if (!currentPassword || !newPassword || !confirmPassword) {

            showMessage("Please fill in all password fields.", "error");

            return;
        }


        if (newPassword.length < 6) {

            showMessage(
                "New password must contain at least 6 characters.",
                "error"
            );

            return;
        }


        if (newPassword !== confirmPassword) {

            showMessage(
                "New password and confirmation do not match.",
                "error"
            );

            return;
        }


        if (currentPassword === newPassword) {

            showMessage(
                "Your new password must be different from your current password.",
                "error"
            );

            return;
        }


        showMessage(
            "Password form is ready. Backend integration is required to update your password.",
            "info"
        );

    });


    function showMessage(text, type) {

        message.textContent = text;

        message.className = "mb-4 rounded-xl p-3 text-sm";

        if (type === "error") {

            message.classList.add(
                "bg-red-100",
                "text-red-700",
                "dark:bg-red-500/10",
                "dark:text-red-400"
            );

        } else {

            message.classList.add(
                "bg-blue-100",
                "text-blue-700",
                "dark:bg-blue-500/10",
                "dark:text-blue-400"
            );

        }

    }

});
document.addEventListener("DOMContentLoaded", function () {

    // Profile Picture Elements
    const pictureInput = document.getElementById("profile-picture");
    const imagePreview = document.getElementById("profile-image-preview");
    const defaultIcon = document.getElementById("default-profile-icon");
    const removeButton = document.getElementById("remove-profile-picture");
    const pictureMessage = document.getElementById("picture-message");

    let selectedImageURL = null;


    // Preview Selected Image
    if (pictureInput) {

        pictureInput.addEventListener("change", function () {

            const file = this.files[0];

            if (!file) return;

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(file.type)) {

                pictureMessage.textContent =
                    "Please select a JPG, PNG or WEBP image.";

                pictureMessage.className =
                    "mt-3 text-xs text-red-500";

                this.value = "";
                return;
            }


            // File Size Validation (5 MB)
            if (file.size > 5 * 1024 * 1024) {

                pictureMessage.textContent =
                    "Image size must be less than 5 MB.";

                pictureMessage.className =
                    "mt-3 text-xs text-red-500";

                this.value = "";
                return;
            }


            // Revoke Previous Preview
            if (selectedImageURL) {
                URL.revokeObjectURL(selectedImageURL);
            }


            selectedImageURL = URL.createObjectURL(file);

            imagePreview.src = selectedImageURL;

            imagePreview.classList.remove("hidden");
            defaultIcon.classList.add("hidden");

            pictureMessage.textContent =
                "Image preview updated. Save it through the backend to keep it permanently.";

            pictureMessage.className =
                "mt-3 text-xs text-green-600 dark:text-green-400";

        });

    }


    // Remove Profile Picture Preview
    if (removeButton) {

        removeButton.addEventListener("click", function () {

            pictureInput.value = "";

            imagePreview.src = "";
            imagePreview.classList.add("hidden");

            defaultIcon.classList.remove("hidden");

            if (selectedImageURL) {
                URL.revokeObjectURL(selectedImageURL);
                selectedImageURL = null;
            }

            pictureMessage.textContent =
                "Default profile icon is now displayed.";

            pictureMessage.className =
                "mt-3 text-xs text-slate-500 dark:text-slate-400";

        });

    }

});