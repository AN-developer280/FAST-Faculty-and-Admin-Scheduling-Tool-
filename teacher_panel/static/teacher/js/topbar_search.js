document.addEventListener("DOMContentLoaded", function () {

    const toggleButton = document.getElementById(
        "teacher-search-toggle"
    );

    const searchPanel = document.getElementById(
        "teacher-search-panel"
    );

    const searchInput = document.getElementById(
        "teacher-search-input"
    );

    const resultsContainer = document.getElementById(
        "teacher-search-results"
    );


    if (!toggleButton || !searchPanel || !searchInput) {
        return;
    }


    // Get existing sidebar links
    function getSidebarLinks() {

        const sidebar = document.querySelector("aside");

        if (!sidebar) {
            return [];
        }

        return [...sidebar.querySelectorAll("a[href]")]

            .filter(link => {

                const text = link.innerText.trim();

                return (
                    text.length > 0 &&
                    link.getAttribute("href") !== "#"
                );

            })

            .map(link => ({
                title: link.innerText.trim(),
                url: link.href
            }));

    }


    // Open and Close Search
    toggleButton.addEventListener("click", function () {

        const isHidden = searchPanel.classList.contains("hidden");

        searchPanel.classList.toggle("hidden");

        toggleButton.setAttribute(
            "aria-expanded",
            String(isHidden)
        );

        if (isHidden) {
            searchInput.focus();
        } else {
            searchInput.value = "";
            showDefaultMessage();
        }

    });


    // Default Message
    function showDefaultMessage() {

        resultsContainer.innerHTML = `
            <p class="py-4 text-center text-sm text-slate-400">
                Start typing to search portal pages.
            </p>
        `;

    }


    // Search Pages
    searchInput.addEventListener("input", function () {

        const query = this.value.trim().toLowerCase();

        resultsContainer.innerHTML = "";

        if (!query) {
            showDefaultMessage();
            return;
        }


        const pages = getSidebarLinks();

        const matches = pages.filter(page =>
            page.title.toLowerCase().includes(query)
        );


        if (matches.length === 0) {

            resultsContainer.innerHTML = `
                <div class="py-6 text-center">

                    <i class="fa-solid fa-magnifying-glass
                              mb-2 text-2xl text-slate-300"></i>

                    <p class="text-sm font-medium text-slate-600
                              dark:text-slate-300">
                        No matching pages found.
                    </p>

                    <p class="mt-1 text-xs text-slate-400">
                        Try another keyword.
                    </p>

                </div>
            `;

            return;
        }


        // Display Results
        matches.forEach(page => {

            const link = document.createElement("a");

            link.href = page.url;

            link.className = `
                flex items-center justify-between
                rounded-xl px-3 py-3
                text-sm font-medium
                text-slate-700 transition
                hover:bg-cyan-50 hover:text-cyan-700
                dark:text-slate-300
                dark:hover:bg-slate-700
                dark:hover:text-cyan-300
            `;

            const title = document.createElement("span");
            title.textContent = page.title;

            const icon = document.createElement("i");
            icon.className = "fa-solid fa-arrow-up-right-from-square text-xs text-slate-400";

            link.appendChild(title);
            link.appendChild(icon);

            resultsContainer.appendChild(link);

        });

    });


    // Close when clicking outside
    document.addEventListener("click", function (event) {

        if (
            !searchPanel.contains(event.target) &&
            !toggleButton.contains(event.target)
        ) {

            searchPanel.classList.add("hidden");

            toggleButton.setAttribute(
                "aria-expanded",
                "false"
            );

        }

    });


    // Close with Escape
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            searchPanel.classList.add("hidden");

            toggleButton.setAttribute(
                "aria-expanded",
                "false"
            );

        }

    });

});