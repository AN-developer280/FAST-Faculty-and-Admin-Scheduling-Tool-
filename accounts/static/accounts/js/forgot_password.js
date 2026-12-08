document.addEventListener("DOMContentLoaded", function () {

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

});