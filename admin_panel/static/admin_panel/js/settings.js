document.addEventListener("DOMContentLoaded", () => {

    const themeButton = document.getElementById("settingsThemeToggle");

    if (!themeButton) return;

    themeButton.addEventListener("click", () => {

        const isDark = document.documentElement.classList.toggle("dark");

        localStorage.setItem("fast-theme", isDark ? "dark" : "light");

    });

});