
 
 

    // =========================
    // SIDEBAR
    // =========================

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");

    const openSidebar = document.getElementById("openSidebar");
    const closeSidebarButton = document.getElementById("closeSidebar");


    // Open Sidebar
    openSidebar.addEventListener("click", function () {

        sidebar.classList.remove("-translate-x-full");
        overlay.classList.remove("hidden");

    });


    // Close Sidebar
    function closeSidebar() {

        sidebar.classList.add("-translate-x-full");
        overlay.classList.add("hidden");

    }

    closeSidebarButton.addEventListener("click", closeSidebar);

    overlay.addEventListener("click", closeSidebar);



    // =========================
    // THEME TOGGLE
    // =========================

    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = document.getElementById("themeIcon");


    function updateThemeIcon() {

        const isDark = document.documentElement.classList.contains("dark");

        themeIcon.className = isDark
            ? "fa-solid fa-sun text-lg"
            : "fa-solid fa-moon text-lg";

    }


    themeToggle.addEventListener("click", function () {

        const isDark = document.documentElement.classList.contains("dark");

        const newTheme = isDark ? "light" : "dark";

        document.documentElement.classList.toggle(
            "dark",
            newTheme === "dark"
        );

        localStorage.setItem("fast-theme", newTheme);

        updateThemeIcon();

    });


    updateThemeIcon();



    // =========================
    // SYSTEM THEME DETECTION
    // =========================

    window.matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", function (event) {

            if (!localStorage.getItem("fast-theme")) {

                document.documentElement.classList.toggle(
                    "dark",
                    event.matches
                );

                updateThemeIcon();

            }

        });

 