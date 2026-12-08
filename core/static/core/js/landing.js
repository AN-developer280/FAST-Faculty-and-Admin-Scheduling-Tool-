document.addEventListener("DOMContentLoaded", function () {

    // ================= THEME TOGGLE =================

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


    // ================= MOBILE MENU =================

    const mobileButton =
        document.getElementById("mobile-menu-button");

    const mobileMenu =
        document.getElementById("mobile-menu");

    if (mobileButton && mobileMenu) {

        mobileButton.addEventListener("click", function () {

            mobileMenu.classList.toggle("hidden");

            const icon = mobileButton.querySelector("i");

            if (icon) {
                icon.classList.toggle("fa-bars");
                icon.classList.toggle("fa-xmark");
            }

        });


        // Close menu after clicking a link

        mobileMenu.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", function () {

                mobileMenu.classList.add("hidden");

                const icon = mobileButton.querySelector("i");

                if (icon) {
                    icon.classList.add("fa-bars");
                    icon.classList.remove("fa-xmark");
                }

            });

        });

    }

});