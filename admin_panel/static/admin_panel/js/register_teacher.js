document.addEventListener("DOMContentLoaded", function () {

    const teacherCV = document.getElementById("teacher-cv");
    const teacherFileName = document.getElementById("teacher-file-name");

    if (teacherCV && teacherFileName) {

        teacherCV.addEventListener("change", function () {

            if (this.files.length > 0) {
                teacherFileName.textContent =
                    "Selected file: " + this.files[0].name;
            } else {
                teacherFileName.textContent = "";
            }

        });

    }

});