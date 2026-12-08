document.addEventListener("DOMContentLoaded", function () {


    // =================================
    // 1. THEME TOGGLE
    // =================================

    const themeButton = document.getElementById("theme-toggle");
    const themeIcon = document.getElementById("theme-icon");


    // Theme icon update karna

    function updateThemeIcon() {

        if (document.documentElement.classList.contains("dark")) {

            themeIcon.className = "fa-solid fa-sun";

        } else {

            themeIcon.className = "fa-solid fa-moon";

        }

    }


    updateThemeIcon();


    // Theme button click

    themeButton.addEventListener("click", function () {

        document.documentElement.classList.toggle("dark");

        const isDark =
            document.documentElement.classList.contains("dark");


        // Theme save karna

        localStorage.setItem(
            "fast-theme",
            isDark ? "dark" : "light"
        );


        updateThemeIcon();

    });



    // =================================
    // 2. SHOW / HIDE PASSWORD
    // =================================

    const passwordInput = document.getElementById("password");

    const togglePassword = document.getElementById("toggle-password");

    const passwordIcon = document.getElementById("password-icon");


    togglePassword.addEventListener("click", function () {


        // Check password type

        if (passwordInput.type === "password") {

            // Password visible

            passwordInput.type = "text";

            passwordIcon.className = "fa-solid fa-eye-slash";

        } else {

            // Password hidden

            passwordInput.type = "password";

            passwordIcon.className = "fa-solid fa-eye";

        }

    });



});