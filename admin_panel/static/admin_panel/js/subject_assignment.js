document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("assignmentModal");
    const openBtn = document.getElementById("openAssignmentModal");
    const closeBtn = document.getElementById("closeAssignmentModal");
    const cancelBtn = document.getElementById("cancelAssignment");

    const form = document.getElementById("assignmentForm");
    const search = document.getElementById("assignmentSearch");
    const teacherFilter = document.getElementById("teacherFilter");
    const departmentFilter = document.getElementById("departmentFilter");
    const semesterFilter = document.getElementById("semesterFilter");

    const rows = document.querySelectorAll(".assignment-row");

    function openModal() {
        modal.classList.remove("hidden");
        modal.classList.add("flex");
    }

    function closeModal() {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
        form.reset();
    }

    openBtn.addEventListener("click", openModal);
    closeBtn.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
        if (event.target === modal) closeModal();
    });

    // Search and filters
    function filterAssignments() {
        const query = search.value.toLowerCase().trim();
        const teacher = teacherFilter.value;
        const department = departmentFilter.value;
        const semester = semesterFilter.value;

        rows.forEach(row => {
            const matchesSearch =
                row.dataset.teacher.includes(query) ||
                row.dataset.subject.includes(query);

            const matchesTeacher =
                !teacher || row.dataset.teacher === teacher;

            const matchesDepartment =
                !department || row.dataset.department === department;

            const matchesSemester =
                !semester || row.dataset.semester === semester;

            row.classList.toggle(
                "hidden",
                !(matchesSearch && matchesTeacher &&
                  matchesDepartment && matchesSemester)
            );
        });
    }

    [search, teacherFilter, departmentFilter, semesterFilter]
        .forEach(element => {
            element.addEventListener("input", filterAssignments);
            element.addEventListener("change", filterAssignments);
        });

    // Edit / Transfer
    document.querySelectorAll(".edit-assignment").forEach(button => {
        button.addEventListener("click", () => {
            document.getElementById("modalTitle").textContent =
                "Transfer Subject";

            document.getElementById("currentTeacher").value =
                button.dataset.teacher;

            openModal();
        });
    });

    // Frontend-only form
    form.addEventListener("submit", event => {
        event.preventDefault();

        alert(
            "Assignment form is ready. Database saving and timetable " +
            "adjustment will be connected in the backend."
        );
    });
});