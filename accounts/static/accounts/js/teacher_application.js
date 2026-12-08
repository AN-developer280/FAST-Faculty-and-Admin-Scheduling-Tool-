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


    // CV File Name
    const cvInput = document.getElementById("cv-upload");
    const fileName = document.getElementById("file-name");

    if (cvInput && fileName) {
        cvInput.addEventListener("change", function () {

            const file = this.files[0];

            if (!file) {
                fileName.textContent = "";
                return;
            }

            if (file.type !== "application/pdf") {
                alert("Please select a PDF file.");
                this.value = "";
                fileName.textContent = "";
                return;
            }

            fileName.textContent = "Selected: " + file.name;
        });
    }

});