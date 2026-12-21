         // Sidebar Elements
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


        // Theme Toggle
        const themeToggle = document.getElementById("themeToggle");
        const themeIcon = document.getElementById("themeIcon");


        function updateThemeIcon() {

            if (document.documentElement.classList.contains("dark")) {

                themeIcon.className = "fa-solid fa-sun";

            } else {

                themeIcon.className = "fa-solid fa-moon";

            }

        }


        themeToggle.addEventListener("click", function () {

            document.documentElement.classList.toggle("dark");

            const isDark = document.documentElement.classList.contains("dark");

            localStorage.setItem("fast-theme", isDark ? "dark" : "light");

            updateThemeIcon();

        });


        updateThemeIcon();

  