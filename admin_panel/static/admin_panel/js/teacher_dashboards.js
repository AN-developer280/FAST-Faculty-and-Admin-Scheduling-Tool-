document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("teacherSearch");
    const teacherCards = document.querySelectorAll(".teacher-card");
    const noTeacherFound = document.getElementById("noTeacherFound");

    if (!searchInput) return;

    searchInput.addEventListener("input", function () {

        const searchValue = this.value.toLowerCase().trim();
        let visibleCount = 0;

        teacherCards.forEach(function (card) {

            const teacherName = card.querySelector(".teacher-name")
                                      .textContent.toLowerCase().trim();

            const matched = teacherName.includes(searchValue);

            card.classList.toggle("hidden", !matched);

            if (matched) {
                visibleCount++;
            }

        });

        noTeacherFound.classList.toggle(
            "hidden",
            visibleCount !== 0 || teacherCards.length === 0
        );

    });

});