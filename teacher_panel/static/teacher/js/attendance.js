document.addEventListener("DOMContentLoaded", function () {

    const rows = [...document.querySelectorAll(".attendance-row")];

    const presentCount = document.getElementById("present-count");
    const absentCount = document.getElementById("absent-count");
    const leaveCount = document.getElementById("leave-count");

    const submitButton = document.getElementById("submit-attendance");
    const confirmationCard = document.getElementById("confirmation-card");
    const confirmationSummary = document.getElementById("confirmation-summary");

    const confirmButton = document.getElementById("confirm-attendance");
    const editButton = document.getElementById("edit-attendance");

    const subjectSelect = document.getElementById("attendance-subject");

    let confirmed = false;


    // Get student attendance status
    function getStatus(row) {

        const present = row.querySelector(".present-checkbox");
        const leave = row.querySelector(".leave-checkbox");

        if (leave.checked) return "L";
        if (present.checked) return "P";

        return "A";

    }


    // Update student row appearance
    function updateRow(row) {

        const present = row.querySelector(".present-checkbox");
        const leave = row.querySelector(".leave-checkbox");
        const status = row.querySelector(".attendance-status");

        const value = getStatus(row);

        present.disabled = value === "L";
        leave.checked = value === "L";

        row.classList.remove(
            "border-emerald-200",
            "border-red-200",
            "border-orange-200"
        );

        status.className = "attendance-status rounded-lg px-3 py-2 text-xs font-semibold";

        if (value === "P") {

            status.textContent = "Present";

            status.classList.add(
                "bg-emerald-100",
                "text-emerald-700",
                "dark:bg-emerald-500/10",
                "dark:text-emerald-400"
            );

            row.classList.add("border-emerald-200");

        } else if (value === "A") {

            status.textContent = "Absent";

            status.classList.add(
                "bg-red-100",
                "text-red-700",
                "dark:bg-red-500/10",
                "dark:text-red-400"
            );

            row.classList.add("border-red-200");

        } else {

            status.textContent = "Leave";

            status.classList.add(
                "bg-orange-100",
                "text-orange-700",
                "dark:bg-orange-500/10",
                "dark:text-orange-400"
            );

            row.classList.add("border-orange-200");

        }

    }


    // Update attendance counters
    function updateCounts() {

        let present = 0;
        let absent = 0;
        let leave = 0;

        rows.forEach(row => {

            const status = getStatus(row);

            if (status === "P") present++;
            if (status === "A") absent++;
            if (status === "L") leave++;

            updateRow(row);

        });

        presentCount.textContent = present;
        absentCount.textContent = absent;
        leaveCount.textContent = leave;

    }


    // Present checkbox
    rows.forEach(row => {

        const present = row.querySelector(".present-checkbox");
        const leave = row.querySelector(".leave-checkbox");

        present.addEventListener("change", function () {

            if (!this.checked) {
                leave.checked = false;
            }

            confirmed = false;
            confirmationCard.classList.add("hidden");

            updateCounts();

        });


        // Leave checkbox
        leave.addEventListener("change", function () {

            if (this.checked) {
                present.checked = false;
            } else {
                present.checked = true;
            }

            confirmed = false;
            confirmationCard.classList.add("hidden");

            updateCounts();

        });

    });


    // Submit attendance for confirmation
    if (submitButton) {

        submitButton.addEventListener("click", function () {

            if (!rows.length) return;

            const present = rows.filter(row => getStatus(row) === "P").length;
            const absent = rows.filter(row => getStatus(row) === "A").length;
            const leave = rows.filter(row => getStatus(row) === "L").length;

            confirmationSummary.textContent =
                `${present} Present, ${leave} Leave, ${absent} Absent`;

            confirmationCard.classList.remove("hidden");

            confirmationCard.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        });

    }


    // Edit attendance
    if (editButton) {

        editButton.addEventListener("click", function () {

            confirmationCard.classList.add("hidden");

        });

    }


    // Confirm attendance
    if (confirmButton) {

        confirmButton.addEventListener("click", function () {

            const present = rows.filter(row => getStatus(row) === "P").length;
            const absent = rows.filter(row => getStatus(row) === "A").length;
            const leave = rows.filter(row => getStatus(row) === "L").length;

            const subjectOption = subjectSelect
                ? subjectSelect.options[subjectSelect.selectedIndex]
                : null;

            const subject = subjectOption
                ? subjectOption.dataset.name
                : "Selected subject";

            const record = document.createElement("div");

            record.className =
                "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm " +
                "dark:border-slate-700 dark:bg-[#0d2942]";

            record.innerHTML = `
                <h4 class="font-bold text-slate-800 dark:text-white">
                    ${subject}
                </h4>

                <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    ${present} Present,
                    ${leave} Leave,
                    ${absent} Absent
                </p>

                <span class="mt-3 inline-block rounded-lg bg-emerald-50
                             px-3 py-2 text-xs font-semibold text-emerald-700
                             dark:bg-emerald-500/10 dark:text-emerald-400">

                    <i class="fa-solid fa-check mr-1"></i>
                    Confirmed in this preview

                </span>
            `;

            const savedRecords = document.getElementById("saved-records");

            const noRecords = document.getElementById("no-records");

            if (noRecords) {
                noRecords.remove();
            }

            savedRecords.prepend(record);

            confirmationCard.classList.add("hidden");

            rows.forEach(row => {

                row.querySelector(".present-checkbox").disabled = true;
                row.querySelector(".leave-checkbox").disabled = true;

            });

            submitButton.disabled = true;

            confirmed = true;

        });

    }


    // Initial counts
    updateCounts();

});