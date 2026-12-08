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