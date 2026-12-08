 document.addEventListener("DOMContentLoaded", function () {

    const subjectView = document.getElementById("subject-selection");
    const scheduleView = document.getElementById("schedule-selection");

    if (!subjectView || !scheduleView) return;


    // HTML Elements
    const subjectItems = [...document.querySelectorAll(".subject-item")];

    const checkboxes = [...document.querySelectorAll(".subject-checkbox")];

    const searchInput = document.getElementById("subject-search");

    const availableOnly = document.getElementById("available-only");

    const availableCount = document.getElementById("available-count");

    const selectedCount = document.getElementById("selected-count");

    const creditLeft = document.getElementById("credit-left");

    const creditProgress = document.getElementById("credit-progress");

    const creditLabel = document.getElementById("credit-label");

    const bottomSelected = document.getElementById("bottom-selected");

    const doneButton = document.getElementById("done-button");

    const departmentButtons = [
        ...document.querySelectorAll(".department-filter")
    ];

    const scheduleSubjects = document.getElementById("schedule-subjects");

    const backButton = document.getElementById("back-to-subjects");

    const suggestButton = document.getElementById("suggest-schedule");

    const saveButton = document.getElementById("save-schedule");

    const stepSubjects = document.getElementById("step-subjects");

    const stepSchedule = document.getElementById("step-schedule");


    // Credit limit Django HTML se read hogi
    const limit = Number(subjectView.dataset.creditLimit || 18);


    let selectedDepartment = "";

    let selectedSubjects = [];


    // Get selected subjects
    function getSelected() {

        return checkboxes.filter(box => box.checked);

    }


    // Calculate used credit hours
    function getUsedCredits() {

        return getSelected().reduce((sum, box) => {

            const item = box.closest(".subject-item");

            return sum + Number(item?.dataset.credit || 0);

        }, 0);

    }


    // Update statistics
    function updateStats() {

        const selected = getSelected();

        const used = getUsedCredits();

        const remaining = Math.max(0, limit - used);


        if (selectedCount) {
            selectedCount.textContent = selected.length;
        }

        if (creditLeft) {
            creditLeft.textContent = remaining;
        }

        if (bottomSelected) {
            bottomSelected.textContent = selected.length;
        }

        if (creditLabel) {
            creditLabel.textContent = `${used} / ${limit}`;
        }


        // Progress bar
        if (creditProgress) {

            const percentage = limit > 0
                ? Math.min(100, used / limit * 100)
                : 0;

            creditProgress.style.width = `${percentage}%`;

        }


        // Continue button
        if (doneButton) {

            doneButton.innerHTML = `
                Continue to schedule (${selected.length} selected)
                <i class="fa-solid fa-arrow-right ml-2"></i>
            `;

            doneButton.disabled = selected.length === 0;

        }

    }


    // Search and filter subjects
    function filterSubjects() {

        const query = (searchInput?.value || "").trim().toLowerCase();

        let visible = 0;


        subjectItems.forEach(item => {

            const name = (item.dataset.name || "").toLowerCase();

            const department = (item.dataset.department || "").toLowerCase();

            const semester = (item.dataset.semester || "").toLowerCase();

            const status = item.dataset.status || "";


            const matchesSearch =
                name.includes(query) ||
                department.includes(query) ||
                `sem ${semester}`.includes(query) ||
                `semester ${semester}`.includes(query);


            const matchesDepartment =
                !selectedDepartment ||
                item.dataset.department === selectedDepartment;


            const matchesAvailability =
                !availableOnly?.checked ||
                status === "available" ||
                status === "mine";


            const show =
                matchesSearch &&
                matchesDepartment &&
                matchesAvailability;


            item.classList.toggle("hidden", !show);


            if (show) {
                visible++;
            }

        });


        const noResults = document.getElementById("no-results");

        if (noResults) {
            noResults.classList.toggle("hidden", visible > 0);
        }

    }


    // Department filters
    departmentButtons.forEach(button => {

        button.addEventListener("click", function () {

            selectedDepartment = this.dataset.department || "";


            departmentButtons.forEach(btn => {

                const active = btn === this;

                btn.classList.toggle("bg-cyan-600", active);

                btn.classList.toggle("text-white", active);

                btn.classList.toggle("border", !active);

                btn.classList.toggle("border-slate-200", !active);

                btn.classList.toggle("bg-white", !active);

                btn.classList.toggle("text-slate-600", !active);

            });


            filterSubjects();

        });

    });


    // Search event
    searchInput?.addEventListener("input", filterSubjects);


    // Availability filter
    availableOnly?.addEventListener("change", filterSubjects);


    // Credit hour validation
    checkboxes.forEach(box => {

        box.addEventListener("change", function () {

            const used = getUsedCredits();


            if (used > limit) {

                this.checked = false;

                alert(
                    `Credit-hour limit reached. You can select up to ${limit} credit hours.`
                );

            }


            updateStats();

        });

    });


    // Update department counts
    function updateDepartmentCounts() {

        departmentButtons.forEach(button => {

            const department = button.dataset.department || "";


            const count = subjectItems.filter(item => {

                return (
                    (!department || item.dataset.department === department) &&
                    item.dataset.status === "available"
                );

            }).length;


            const label = department || "All departments";

            button.textContent = `${label} (${count})`;

        });

    }


    // Escape HTML values
    function escapeHtml(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"

        })[char]);

    }


    // Render schedule
    function renderSchedule() {

        if (!scheduleSubjects) return;


        scheduleSubjects.innerHTML = "";


        const days = [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday"
        ];


        selectedSubjects.forEach(subject => {

            const card = document.createElement("section");

            card.className = `
                mb-5 rounded-2xl border border-slate-200
                bg-white p-5 shadow-sm
                dark:border-slate-700 dark:bg-[#0d2942]
            `;


            let rows = "";


            // Generate lecture rows
            for (let i = 1; i <= subject.lectures; i++) {

                rows += `

                    <div class="mb-3 grid grid-cols-1 gap-3
                                sm:grid-cols-3 sm:items-center">

                        <label class="text-sm font-semibold
                                      text-slate-600 dark:text-slate-300">

                            Lecture ${i}

                        </label>


                        <select
                            aria-label="Day for lecture ${i}"
                            class="schedule-day rounded-xl border
                                   border-slate-200 bg-slate-50
                                   px-3 py-3 text-sm
                                   dark:border-slate-700
                                   dark:bg-[#102f4a]
                                   dark:text-white">

                            <option value="">Select day</option>

                            ${days.map(day => `
                                <option value="${day}">
                                    ${day}
                                </option>
                            `).join("")}

                        </select>


                        <input
                            type="time"
                            aria-label="Time for lecture ${i}"
                            class="schedule-time w-full rounded-xl
                                   border border-slate-200
                                   bg-slate-50 px-3 py-3
                                   text-sm dark:border-slate-700
                                   dark:bg-[#102f4a]
                                   dark:text-white">

                    </div>

                `;

            }


            card.innerHTML = `

                <div class="mb-4">

                    <h3 class="font-bold text-slate-800 dark:text-white">

                        ${escapeHtml(subject.name)}

                    </h3>


                    <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">

                        ${escapeHtml(subject.department)}
                        · Semester ${escapeHtml(subject.semester)}
                        · ${subject.lectures} lectures / week

                    </p>

                </div>

                ${rows}

            `;


            scheduleSubjects.appendChild(card);

        });

    }


    // Continue to schedule
    doneButton?.addEventListener("click", function () {

        selectedSubjects = getSelected().map(box => {

            const item = box.closest(".subject-item");


            return {

                id: item.dataset.id,

                name: item.dataset.name,

                department: item.dataset.department,

                semester: item.dataset.semester,

                lectures: Math.max(
                    0,
                    Number(item.dataset.lectures || 0)
                )

            };

        });


        if (!selectedSubjects.length) return;


        renderSchedule();


        subjectView.classList.add("hidden");

        scheduleView.classList.remove("hidden");


        // Update progress indicator
        stepSubjects?.classList.remove(
            "border-cyan-500",
            "bg-cyan-50",
            "dark:bg-cyan-500/10"
        );

        stepSchedule?.classList.add(
            "border-cyan-500",
            "bg-cyan-50",
            "dark:bg-cyan-500/10"
        );


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // Back to subjects
    backButton?.addEventListener("click", function () {

        scheduleView.classList.add("hidden");

        subjectView.classList.remove("hidden");


        stepSchedule?.classList.remove(
            "border-cyan-500",
            "bg-cyan-50",
            "dark:bg-cyan-500/10"
        );

        stepSubjects?.classList.add(
            "border-cyan-500",
            "bg-cyan-50",
            "dark:bg-cyan-500/10"
        );


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // Schedule suggestion placeholder
    suggestButton?.addEventListener("click", function () {

        alert(
            "Automatic schedule suggestions will be available after real timetable data is connected."
        );

    });


    // Frontend preview only
    saveButton?.addEventListener("click", function () {

        alert(
            "Front-end preview only: subject choices and lecture times are not saved yet. Database saving will be added with the Django backend."
        );

    });


    // Initial setup
    if (availableCount) {

        availableCount.textContent = subjectItems.filter(item => {

            return item.dataset.status === "available";

        }).length;

    }


    updateDepartmentCounts();

    updateStats();

    filterSubjects();

});