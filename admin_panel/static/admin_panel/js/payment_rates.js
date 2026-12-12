document.addEventListener("DOMContentLoaded", function () {

    // ==================================
    // SEARCH SUBJECTS
    // ==================================

    const searchInput = document.getElementById("subjectSearch");

    const departmentFilter = document.getElementById("departmentFilter");

    const rateFilter = document.getElementById("rateFilter");

    const rows = document.querySelectorAll(".rate-row");


    function filterSubjects() {

        const search = searchInput.value.toLowerCase().trim();

        const department = departmentFilter.value.toLowerCase();

        const status = rateFilter.value;


        rows.forEach(row => {

            const subject = row.dataset.subject;

            const dept = row.dataset.department;

            const rateStatus = row.dataset.status;


            const matchesSearch = subject.includes(search);

            const matchesDepartment =
                !department || dept === department;

            const matchesStatus =
                !status || rateStatus === status;


            row.classList.toggle(
                "hidden",
                !(matchesSearch && matchesDepartment && matchesStatus)
            );

        });

    }


    searchInput.addEventListener("input", filterSubjects);

    departmentFilter.addEventListener("change", filterSubjects);

    rateFilter.addEventListener("change", filterSubjects);


    // ==================================
    // RATE VALIDATION
    // ==================================

    const saveButtons = document.querySelectorAll(".save-rate-btn");


    saveButtons.forEach(button => {

        button.addEventListener("click", function () {

            const subjectId = this.dataset.subjectId;

            const rateInput = document.getElementById(
                `rate-${subjectId}`
            );

            const rate = rateInput.value.trim();


            if (!rate) {

                alert("Please enter a payment rate.");

                rateInput.focus();

                return;

            }


            if (!Number.isFinite(Number(rate)) || Number(rate) < 0) {

                alert("Please enter a valid payment rate.");

                rateInput.focus();

                return;

            }


            /*
             * Backend integration will be added here.
             *
             * Expected action:
             * Save subject payment rate through Django POST.
             */


            console.log({
                subject_id: subjectId,
                rate: Number(rate)
            });


            alert(
                "Rate validated. Django backend connection is pending."
            );

        });

    });

});