/* =====================================================
   ANNOUNCEMENTS
   Frontend announcement generator and preview
===================================================== */


/* =====================================================
   1. DOM ELEMENTS
===================================================== */

const briefInput = document.getElementById("announcementBrief");
const audienceInput = document.getElementById("announcementAudience");
const typeInput = document.getElementById("announcementType");

const generateButton = document.getElementById("generateAnnouncement");
const sendButton = document.getElementById("sendAnnouncement");

const previewSection = document.getElementById("announcementPreview");
const previewContainer = document.getElementById("previewContainer");

const sentContainer = document.getElementById("sentAnnouncements");
const toastElement = document.getElementById("announcementToast");


/* =====================================================
   2. ANNOUNCEMENT STATE
===================================================== */

let generatedAnnouncements = {};

const languageNames = [
    "English",
    "Urdu",
    "Roman Urdu"
];

const announcementTitles = {

    General: {
        English: "Notice",
        Urdu: "اطلاع",
        "Roman Urdu": "Ittila"
    },

    Urgent: {
        English: "Urgent Notice",
        Urdu: "فوری اطلاع",
        "Roman Urdu": "Fori Ittila"
    },

    Holiday: {
        English: "Holiday Notice",
        Urdu: "تعطیل کی اطلاع",
        "Roman Urdu": "Chuttiyon ki Ittila"
    },

    Exam: {
        English: "Examination Notice",
        Urdu: "امتحانات کی اطلاع",
        "Roman Urdu": "Imtehanat ki Ittila"
    },

    Meeting: {
        English: "Meeting Notice",
        Urdu: "میٹنگ کی اطلاع",
        "Roman Urdu": "Meeting ki Ittila"
    }

};


/* =====================================================
   3. TOAST MESSAGE
===================================================== */

let toastTimer;

function showToast(message) {

    toastElement.textContent = message;

    toastElement.classList.remove("hidden");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toastElement.classList.add("hidden");
    }, 3000);

}


/* =====================================================
   4. GET SELECTED LANGUAGES
===================================================== */

function getSelectedLanguages() {

    return Array.from(
        document.querySelectorAll(
            'input[name="announcementLanguage"]:checked'
        )
    ).map(input => input.value);

}


/* =====================================================
   5. GENERATE ANNOUNCEMENT TEMPLATES
===================================================== */

function generateTemplates(brief, audience, type, languages) {

    const allFaculty = audience === "All";

    const cleanBrief = brief.trim().replace(/[.۔]+$/, "");

    const output = {};

    languages.forEach(language => {

        const title = announcementTitles[type][language];

        let message = "";


        if (language === "English") {

            const recipient = allFaculty
                ? "Faculty Members"
                : `${audience} Department Faculty`;

            message =
                `Dear ${recipient}, this is to inform you that: ` +
                `${cleanBrief}. You are requested to take note and ` +
                `follow the instructions accordingly. For any query, ` +
                `please contact the administration office. ` +
                `Regards, FAST Administration.`;

        }


        if (language === "Urdu") {

            const recipient = allFaculty
                ? "اساتذہ کرام"
                : `${audience} ڈیپارٹمنٹ کے اساتذہ`;

            message =
                `محترم ${recipient}، آپ کو مطلع کیا جاتا ہے کہ: ` +
                `${cleanBrief}۔ براہِ کرم اس کا نوٹس لیں اور ` +
                `ہدایات پر عمل کریں۔ کسی بھی سوال کے لیے انتظامیہ ` +
                `کے دفتر سے رابطہ کریں۔ شکریہ، انتظامیہ FAST۔`;

        }


        if (language === "Roman Urdu") {

            const recipient = allFaculty
                ? "asatiza karam"
                : `${audience} department ke asatiza`;

            message =
                `Mohtaram ${recipient}, aap ko ittila di jati hai ke: ` +
                `${cleanBrief}. Baraye meharbani is ka notice lein ` +
                `aur hidayat par amal karein. Kisi bhi sawal ke liye ` +
                `intezamiya ke daftar se rabta karein. ` +
                `Shukriya, FAST Intezamiya.`;

        }


        output[language] = {
            title: title,
            message: message
        };

    });


    return output;

}


/* =====================================================
   6. GENERATE BUTTON
===================================================== */

generateButton.addEventListener("click", () => {

    const brief = briefInput.value.trim();

    const audience = audienceInput.value;

    const type = typeInput.value;

    const languages = getSelectedLanguages();


    if (!brief) {

        showToast("Please write your announcement brief.");

        briefInput.focus();

        return;

    }


    if (!languages.length) {

        showToast("Select at least one language.");

        return;

    }


    generatedAnnouncements = generateTemplates(
        brief,
        audience,
        type,
        languages
    );


    renderPreview();

});


/* =====================================================
   7. RENDER ANNOUNCEMENT PREVIEW
===================================================== */

function renderPreview() {

    previewContainer.innerHTML = "";


    Object.entries(generatedAnnouncements).forEach(
        ([language, announcement]) => {

            const card = document.createElement("div");

            card.className =
                "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm " +
                "dark:border-slate-700 dark:bg-[#0d2942]";


            const heading = document.createElement("div");

            heading.className = "mb-4 flex items-center justify-between";

            const languageBadge = document.createElement("span");

            languageBadge.className =
                "rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold " +
                "text-purple-700 dark:bg-purple-500/10 dark:text-purple-400";

            languageBadge.textContent = language;


            const editLabel = document.createElement("span");

            editLabel.className = "text-xs text-slate-400";

            editLabel.textContent = "Editable Draft";


            heading.append(languageBadge, editLabel);


            const titleLabel = document.createElement("label");

            titleLabel.className =
                "mb-2 block text-sm font-semibold text-slate-700 " +
                "dark:text-slate-300";

            titleLabel.textContent = "Announcement Title";


            const titleInput = document.createElement("input");

            titleInput.className =
                "announcement-title mb-4 w-full rounded-xl border " +
                "border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 " +
                "outline-none focus:border-purple-500 dark:border-slate-600 " +
                "dark:bg-[#102f4a] dark:text-white";

            titleInput.value = announcement.title;

            titleInput.dataset.language = language;


            const messageLabel = document.createElement("label");

            messageLabel.className =
                "mb-2 block text-sm font-semibold text-slate-700 " +
                "dark:text-slate-300";

            messageLabel.textContent = "Announcement Message";


            const messageInput = document.createElement("textarea");

            messageInput.rows = 5;

            messageInput.className =
                "announcement-message w-full rounded-xl border " +
                "border-slate-300 bg-white p-4 text-sm text-slate-800 " +
                "outline-none focus:border-purple-500 dark:border-slate-600 " +
                "dark:bg-[#102f4a] dark:text-white";

            messageInput.value = announcement.message;

            messageInput.dataset.language = language;


            if (language === "Urdu") {

                titleInput.dir = "rtl";
                messageInput.dir = "rtl";

            }


            card.append(
                heading,
                titleLabel,
                titleInput,
                messageLabel,
                messageInput
            );

            previewContainer.appendChild(card);

        }
    );


    previewSection.classList.remove("hidden");

    document.getElementById("generationMode").textContent =
        "Template Draft";


    previewSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


/* =====================================================
   8. GET EDITED ANNOUNCEMENTS
===================================================== */

function getEditedAnnouncements() {

    const output = {};

    const titles = document.querySelectorAll(".announcement-title");

    const messages = document.querySelectorAll(".announcement-message");


    titles.forEach(input => {

        const language = input.dataset.language;

        output[language] = {
            title: input.value.trim(),
            message: ""
        };

    });


    messages.forEach(input => {

        const language = input.dataset.language;

        output[language].message = input.value.trim();

    });


    return output;

}


/* =====================================================
   9. SEND ANNOUNCEMENT
===================================================== */

sendButton.addEventListener("click", () => {

    const announcements = getEditedAnnouncements();

    const languages = Object.keys(announcements);


    if (!languages.length) {

        showToast("Generate an announcement first.");

        return;

    }


    const invalidAnnouncement = languages.some(language => {

        return (
            !announcements[language].title ||
            !announcements[language].message
        );

    });


    if (invalidAnnouncement) {

        showToast("Title and message cannot be empty.");

        return;

    }


    const primaryLanguage = languages[0];

    const primaryAnnouncement = announcements[primaryLanguage];

    const audience = audienceInput.value;


    addSentAnnouncement(
        primaryAnnouncement.title,
        primaryAnnouncement.message,
        audience,
        languages
    );


    previewSection.classList.add("hidden");

    briefInput.value = "";

    generatedAnnouncements = {};


    showToast("Announcement added to this preview.");

});


/* =====================================================
   10. ADD ANNOUNCEMENT TO SENT LIST
===================================================== */

function addSentAnnouncement(title, message, audience, languages) {

    const emptyState = document.getElementById("emptyAnnouncements");

    if (emptyState) {
        emptyState.remove();
    }


    const card = document.createElement("div");

    card.className =
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm " +
        "dark:border-slate-700 dark:bg-[#0d2942]";


    const header = document.createElement("div");

    header.className =
        "flex flex-wrap items-start justify-between gap-3";


    const details = document.createElement("div");


    const heading = document.createElement("h4");

    heading.className =
        "font-bold text-slate-800 dark:text-white";

    heading.textContent = title;


    const audienceText = document.createElement("p");

    audienceText.className =
        "mt-1 text-xs text-slate-500 dark:text-slate-400";

    audienceText.textContent = `Audience: ${audience}`;


    details.append(heading, audienceText);


    const status = document.createElement("span");

    status.className =
        "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold " +
        "text-amber-700";

    status.textContent = "Preview Only";


    header.append(details, status);


    const messageText = document.createElement("p");

    messageText.className =
        "mt-4 text-sm text-slate-600 dark:text-slate-300";

    messageText.textContent = message;


    const languageText = document.createElement("p");

    languageText.className =
        "mt-3 text-xs text-slate-400";

    languageText.textContent = `Languages: ${languages.join(", ")}`;


    card.append(header, messageText, languageText);


    sentContainer.prepend(card);

}