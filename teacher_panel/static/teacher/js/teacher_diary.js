document.addEventListener("DOMContentLoaded", function () {

    const steps = document.querySelectorAll(".diary-step");
    if (!steps.length) return;

    const indicators = document.querySelectorAll(".diary-step-indicator");

    const subject = document.getElementById("diary-subject");
    const topics = [...document.querySelectorAll(".diary-topic")];

    const activity = document.getElementById("diary-activity");
    const homework = document.getElementById("diary-homework");
    const notes = document.getElementById("diary-notes");

    const topicCount = document.getElementById("topic-count");

    const generateButton = document.getElementById("generate-summary");
    const summaryResult = document.getElementById("ai-summary-result");
    const summaryTextarea = document.getElementById("ai-summary");

    const submitButton = document.getElementById("submit-diary");

    let currentStep = 1;


    // STEP NAVIGATION

    function showStep(stepNumber) {

        currentStep = stepNumber;

        steps.forEach(step => {
            step.classList.toggle(
                "hidden",
                Number(step.dataset.step) !== stepNumber
            );
        });

        indicators.forEach(indicator => {

            const number = Number(indicator.dataset.step);
            const circle = indicator.querySelector(".diary-step-number");
            const label = indicator.querySelector("p");

            if (number <= stepNumber) {

                circle.className =
                    "diary-step-number mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-cyan-600 text-sm font-bold text-white";

                label.className =
                    "mt-2 text-xs font-semibold text-cyan-600";

            } else {

                circle.className =
                    "diary-step-number mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300";

                label.className =
                    "mt-2 text-xs font-semibold text-slate-500";

            }

        });

    }


    // SELECTED TOPICS

    function selectedTopics() {

        return topics
            .filter(topic => topic.checked)
            .map(topic => topic.dataset.topic || topic.value);

    }


    // TOPIC COUNTER

    function updateTopicCount() {

        if (topicCount) {
            topicCount.textContent =
                `${selectedTopics().length} selected`;
        }

    }

    topics.forEach(topic => {

        topic.addEventListener("change", function () {

            updateTopicCount();

            if (summaryResult) {
                summaryResult.classList.add("hidden");
            }

            if (summaryTextarea) {
                summaryTextarea.value = "";
            }

        });

    });


    // NEXT BUTTON

    document.querySelectorAll(".diary-next").forEach(button => {

        button.addEventListener("click", function () {

            if (currentStep === 1) {

                if (!subject || !subject.value) {
                    alert("Please select a subject first.");
                    return;
                }

                showStep(2);
                return;
            }

            if (currentStep === 2) {

                updateReview();
                showStep(3);

            }

        });

    });


    // BACK BUTTON

    document.querySelectorAll(".diary-back").forEach(button => {

        button.addEventListener("click", function () {

            showStep(Math.max(1, currentStep - 1));

        });

    });


    // FRONTEND SUMMARY PREVIEW

    if (generateButton) {

        generateButton.addEventListener("click", function () {

            const chosenTopics = selectedTopics();

            if (!chosenTopics.length) {
                alert("Please select at least one topic first.");
                return;
            }

            const summary =
                `Today's lecture covered ${chosenTopics.join(", ")}. ` +
                `Students discussed these topics to improve their understanding of the subject.`;

            summaryTextarea.value = summary;

            summaryResult.classList.remove("hidden");

            updateReview();

        });

    }


    // REVIEW DETAILS

    function updateReview() {

        const selectedOption =
            subject?.options[subject.selectedIndex];

        const reviewSubject =
            document.getElementById("review-subject");

        if (reviewSubject) {
            reviewSubject.textContent =
                selectedOption?.text || "-";
        }


        const reviewTopics =
            document.getElementById("review-topics");

        if (reviewTopics) {

            reviewTopics.replaceChildren();

            const chosenTopics = selectedTopics();

            const items = chosenTopics.length
                ? chosenTopics
                : ["No syllabus topic selected"];

            items.forEach(name => {

                const li = document.createElement("li");
                li.textContent = name;

                reviewTopics.appendChild(li);

            });

        }


        const reviewSummary =
            document.getElementById("review-ai-summary");

        if (reviewSummary) {

            reviewSummary.textContent =
                summaryTextarea?.value.trim() ||
                "No summary generated.";

        }


        const reviewActivity =
            document.getElementById("review-activity");

        if (reviewActivity) {
            reviewActivity.textContent =
                activity?.value || "Not specified";
        }


        const reviewHomework =
            document.getElementById("review-homework");

        if (reviewHomework) {
            reviewHomework.textContent =
                homework?.value.trim() || "No homework";
        }


        const reviewNotes =
            document.getElementById("review-notes");

        if (reviewNotes) {
            reviewNotes.textContent =
                notes?.value.trim() || "No additional notes";
        }

    }


    // SUBMIT DIARY

    if (submitButton) {

        submitButton.addEventListener("click", function () {

            if (!subject?.value) {

                alert("Please select a subject.");
                showStep(1);
                return;

            }

            const chosenTopics = selectedTopics();

            const summary =
                summaryTextarea?.value.trim() || "";

            const additionalNotes =
                notes?.value.trim() || "";

            const homeworkText =
                homework?.value.trim() || "";


            if (
                !chosenTopics.length &&
                !summary &&
                !additionalNotes &&
                !homeworkText
            ) {

                alert("Please add lecture details before submitting.");
                showStep(2);
                return;

            }


            const confirmed = confirm(
                "Are you sure you want to submit your diary?"
            );

            if (confirmed) {

                alert(
                    "Diary preview completed. Database submission will be connected later."
                );

            }

        });

    }


    // SUBJECT CHANGE

    if (subject) {

        subject.addEventListener("change", function () {

            if (!this.value) return;

            const currentUrl =
                new URL(window.location.href);

            currentUrl.searchParams.set("subject", this.value);

            window.location.href = currentUrl.toString();

        });

    }
    // ==========================================
    // WHATSAPP DIARY SHARING
    // ==========================================

    const whatsappButton = document.getElementById("share-whatsapp");
    const submitDiaryButton = document.getElementById("submit-diary");


    // Submit Diary
    if (submitDiaryButton) {

        submitDiaryButton.addEventListener("click", function () {

            const confirmation = confirm(
                "Are you sure you want to submit this diary?"
            );

            if (!confirmation) {
                return;
            }

            alert("Diary submitted successfully!");

            // Show WhatsApp button after submission
            whatsappButton.classList.remove("hidden");

            // Hide submit button
            submitDiaryButton.classList.add("hidden");

        });

    }


    // Share Diary on WhatsApp
    if (whatsappButton) {

        whatsappButton.addEventListener("click", function () {

            const subjectSelect =
                document.getElementById("diary-subject");

            const subject =
                subjectSelect.options[subjectSelect.selectedIndex].text;

            // Selected Topics
            const selectedTopics = [
                ...document.querySelectorAll(".diary-topic:checked")
            ].map(topic => topic.dataset.topic);

            const topicsText = selectedTopics.length
                ? selectedTopics.map(topic => "• " + topic).join("\n")
                : "No specific topics selected";


            // Other Diary Information
            const activity =
                document.getElementById("diary-activity").value || "Not specified";

            const homework =
                document.getElementById("diary-homework").value.trim()
                || "No homework assigned";

            const notes =
                document.getElementById("diary-notes").value.trim()
                || "None";

            const aiSummary =
                document.getElementById("ai-summary").value.trim();

            const today = new Date().toLocaleDateString("en-GB");


            // Create WhatsApp Message
            const message = `
📚 *Teacher Daily Diary*

📖 *Subject:* ${subject}

📅 *Date:* ${today}

━━━━━━━━━━━━━━━━

📌 *Topics Covered:*
${topicsText}

📝 *Topic Summary:*
${aiSummary || "No summary available"}

🎯 *Class Activity:*
${activity}

🏠 *Homework:*
${homework}

📄 *Additional Notes:*
${notes}

━━━━━━━━━━━━━━━━

Regards,
FAST Teacher Portal
        `;


            // Open WhatsApp
            const whatsappURL =
                "https://wa.me/?text=" + encodeURIComponent(message);

            window.open(whatsappURL, "_blank");

        });

    }


    // INITIALIZE

    updateTopicCount();
    showStep(1);

});