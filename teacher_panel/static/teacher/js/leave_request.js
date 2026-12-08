 document.addEventListener("DOMContentLoaded", function () {

    const cards = document.querySelectorAll(".request-card");

    const formSection = document.getElementById("request-form");
    const form = document.getElementById("request-form-element");

    const formHeading = document.getElementById("form-heading");
    const requestType = document.getElementById("request-type");

    const requestDate = document.getElementById("request-date");
    const requestDetails = document.getElementById("request-details");

    const aiMode = document.getElementById("ai-mode");
    const customMode = document.getElementById("custom-mode");

    const aiSection = document.getElementById("ai-section");
    const aiPoints = document.getElementById("ai-points");
    const generateButton = document.getElementById("generate-request");

    const aiNotice = document.getElementById("ai-notice");
    const textModeLabel = document.getElementById("text-mode-label");

    const closeForm = document.getElementById("close-form");
    const cancelForm = document.getElementById("cancel-request");

    let currentMode = "ai";

    // Local date
    const today = new Date();

    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    requestDate.min = localToday;


    // Open request form
    cards.forEach(card => {

        card.addEventListener("click", function () {

            const type = this.dataset.request;

            requestType.value = type;
            formHeading.textContent = type + " Request";

            formSection.classList.remove("hidden");

            formSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });


    // Change writing mode
    function setMode(mode) {

        currentMode = mode;

        aiNotice.classList.add("hidden");

        if (mode === "ai") {

            aiSection.classList.remove("hidden");

            aiMode.classList.add(
                "border-cyan-500",
                "bg-cyan-50",
                "dark:bg-cyan-500/10"
            );

            customMode.classList.remove(
                "border-cyan-500",
                "bg-cyan-50",
                "dark:bg-cyan-500/10"
            );

            textModeLabel.textContent = "AI Mode";

            requestDetails.placeholder =
                "Your generated request will appear here. You can edit it before submission.";

        } else {

            aiSection.classList.add("hidden");

            customMode.classList.add(
                "border-cyan-500",
                "bg-cyan-50",
                "dark:bg-cyan-500/10"
            );

            aiMode.classList.remove(
                "border-cyan-500",
                "bg-cyan-50",
                "dark:bg-cyan-500/10"
            );

            textModeLabel.textContent = "Custom Mode";

            requestDetails.placeholder =
                "Write your complete request here...";

            requestDetails.focus();
        }

    }

    aiMode.addEventListener("click", () => setMode("ai"));

    customMode.addEventListener("click", () => setMode("custom"));


    // Frontend-only AI placeholder
    generateButton.addEventListener("click", function () {

        const points = aiPoints.value.trim();

        if (!points) {
            alert("Please write some points first.");
            return;
        }

        aiNotice.textContent =
            "AI generation will be connected with the Django backend later. Your points are ready for AI processing.";

        aiNotice.classList.remove("hidden");

    });


    // Close form
    function hideForm() {

        formSection.classList.add("hidden");

        form.reset();

        setMode("ai");

        requestDate.min = localToday;

        aiNotice.classList.add("hidden");
    }

    closeForm.addEventListener("click", hideForm);

    cancelForm.addEventListener("click", hideForm);


    // Submit preview
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const type = requestType.value;
        const date = requestDate.value;
        const details = requestDetails.value.trim();

        if (!details) {
            alert("Please write your final request.");
            return;
        }

        if (
            (type === "Leave" || type === "Class resource") &&
            !date
        ) {
            alert("Please select the required date.");
            return;
        }

        if (date && date < localToday) {
            alert("Past dates are not allowed.");
            return;
        }

        const confirmed = confirm(
            `Submit ${type} request?\n\n` +
            `Date: ${date || "Not specified"}\n\n` +
            `Request:\n${details}`
        );

        if (!confirmed) return;

        alert(
            "Request preview completed.\n\n" +
            "Database submission is not connected yet."
        );

        hideForm();

    });

});