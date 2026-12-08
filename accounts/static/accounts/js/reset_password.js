document.addEventListener("DOMContentLoaded", function () {

    // Theme Toggle
    const themeButton = document.getElementById("theme-toggle");
    const themeIcon = document.getElementById("theme-icon");

    function updateThemeIcon() {

        if (!themeIcon) return;

        if (document.documentElement.classList.contains("dark")) {
            themeIcon.className = "fa-solid fa-sun";
        } else {
            themeIcon.className = "fa-solid fa-moon";
        }
    }

    updateThemeIcon();

    if (themeButton) {

        themeButton.addEventListener("click", function () {

            document.documentElement.classList.toggle("dark");

            const isDark =
                document.documentElement.classList.contains("dark");

            localStorage.setItem(
                "fast-theme",
                isDark ? "dark" : "light"
            );

            updateThemeIcon();

        });

    }


    // Show / Hide Password
    document.querySelectorAll(".password-toggle").forEach(button => {

        button.addEventListener("click", function () {

            const input = document.getElementById(
                this.dataset.target
            );

            const icon = this.querySelector("i");

            if (input.type === "password") {

                input.type = "text";
                icon.className = "fa-solid fa-eye-slash";

            } else {

                input.type = "password";
                icon.className = "fa-solid fa-eye";

            }

        });

    });


    // Confirm Password Validation
    const form = document.getElementById("reset-form");

    if (form) {

        form.addEventListener("submit", function (event) {

            const password =
                document.getElementById("new-password").value;

            const confirmPassword =
                document.getElementById("confirm-password").value;

            if (password !== confirmPassword) {

                event.preventDefault();

                alert("Passwords do not match!");

            }

        });

    }

});