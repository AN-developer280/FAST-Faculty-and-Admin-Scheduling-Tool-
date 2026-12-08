 document.addEventListener("DOMContentLoaded", function () {

     // 1. DOM ELEMENTS
 
    const $ = (id) => document.getElementById(id);

    let selectedOption = "A";
    let generatedSlots = [];
    let activeRules = [];


     // 2. TIME HELPER FUNCTIONS
 
    function toMinutes(time) {

        if (!time) {
            return NaN;
        }

        const [hours, minutes] = time.split(":").map(Number);

        return hours * 60 + minutes;
    }


    function formatTime(totalMinutes) {

        let hours = Math.floor(totalMinutes / 60);
        let minutes = totalMinutes % 60;

        const period = hours >= 12 ? "PM" : "AM";

        hours = hours % 12 || 12;

        return `${hours}:${String(minutes).padStart(2, "0")} ${period}`;
    }


     // 3. GET SELECTED WORKING DAYS
 
    function getWorkingDays() {

        return Array.from(
            document.querySelectorAll('input[name="working_days"]:checked')
        ).map(input => input.value);
    }

 // 4. CREATE CUSTOM LECTURE FIELDS
 
function createCustomFields() {

    const lectureCount = Number($("lectureCount").value);
    const customSlots = $("customSlots");

    const universityStart = toMinutes($("startTime").value);
    const universityEnd = toMinutes($("endTime").value);

    const lectureDuration = Number($("lectureDuration").value);
    const breakDuration = Number($("breakDuration").value);

    customSlots.innerHTML = "";

    if (
        !Number.isFinite(universityStart) ||
        !Number.isFinite(universityEnd) ||
        universityEnd <= universityStart
    ) {
        customSlots.innerHTML = `
            <p class="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                Please enter valid university opening and closing times.
            </p>
        `;
        return;
    }

    // Generate default lecture timings
    let currentTime = universityStart;

    for (let i = 0; i < lectureCount; i++) {

        const lectureStart = currentTime;
        const lectureEnd = lectureStart + lectureDuration;

        const lecture = document.createElement("div");

        lecture.className =
            "grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl " +
            "border border-slate-200 p-3 dark:border-slate-600";

        lecture.innerHTML = `

            <div class="sm:col-span-2">

                <p class="text-sm font-bold text-slate-700 dark:text-white">
                    Lecture ${i + 1}
                </p>

            </div>

            <div>

                <label class="mb-1 block text-xs text-slate-500">
                    Start Time
                </label>

                <input
                    type="time"
                    id="customStart${i}"
                    value="${formatInputTime(lectureStart)}"
                    class="w-full rounded-lg border border-slate-300
                           bg-white px-3 py-2 text-sm
                           dark:border-slate-600 dark:bg-[#102f4a]
                           dark:text-white"
                >

            </div>

            <div>

                <label class="mb-1 block text-xs text-slate-500">
                    End Time
                </label>

                <input
                    type="time"
                    id="customEnd${i}"
                    value="${formatInputTime(lectureEnd)}"
                    class="w-full rounded-lg border border-slate-300
                           bg-white px-3 py-2 text-sm
                           dark:border-slate-600 dark:bg-[#102f4a]
                           dark:text-white"
                >

            </div>
        `;

        customSlots.appendChild(lecture);

        // Add break only between lectures
        currentTime = lectureEnd + (
            i < lectureCount - 1 ? breakDuration : 0
        );

    }

}


function formatInputTime(minutes) {

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}`;

}


     // 5. AUTOMATIC TIMING GENERATION
 
    function getAutomaticSlots() {

        const startTime = toMinutes($("startTime").value);

        const endTime = toMinutes($("endTime").value);

        const lectureCount = Number($("lectureCount").value);

        const lectureDuration = Number($("lectureDuration").value);

        const breakDuration = Number($("breakDuration").value);


        // Validate university hours

        if (
            !Number.isFinite(startTime) ||
            !Number.isFinite(endTime) ||
            endTime <= startTime
        ) {

            throw new Error(
                "Please select valid university opening and closing times."
            );

        }


        if (lectureDuration <= 0 || lectureCount < 1) {

            throw new Error("Please select valid lecture settings.");

        }


        const totalAvailableTime = endTime - startTime;

        const totalLectureTime = lectureCount * lectureDuration;

        const totalBreakTime =
            lectureCount > 1 ? breakDuration : 0;

        const requiredTime = totalLectureTime + totalBreakTime;


        // Check available time

        if (requiredTime > totalAvailableTime) {

            throw new Error(
                "Selected lectures and break duration exceed university hours."
            );

        }


        const slots = [];

        let currentTime = startTime;

        const breakAfter = Math.floor(lectureCount / 2);


        for (let i = 0; i < lectureCount; i++) {

            const lectureStart = currentTime;

            const lectureEnd = lectureStart + lectureDuration;


            // Add lecture

            slots.push({

                type: "lecture",

                number: i + 1,

                start: lectureStart,

                end: lectureEnd

            });


            currentTime = lectureEnd;


            // Insert break in the middle

            if (
                lectureCount > 1 &&
                i + 1 === breakAfter &&
                breakDuration > 0
            ) {

                slots.push({

                    type: "break",

                    start: currentTime,

                    end: currentTime + breakDuration

                });

                currentTime += breakDuration;

            }

        }


        return slots;

    }


     // 6. CUSTOM TIMING VALIDATION
 
    function getCustomSlots() {

        const lectureCount = Number($("lectureCount").value);

        const lectureDuration = Number($("lectureDuration").value);

        const universityStart = toMinutes($("startTime").value);

        const universityEnd = toMinutes($("endTime").value);

        const slots = [];

        let previousEnd = -1;


        if (
            !Number.isFinite(universityStart) ||
            !Number.isFinite(universityEnd) ||
            universityEnd <= universityStart
        ) {

            throw new Error("Please enter valid university hours.");

        }


        for (let i = 0; i < lectureCount; i++) {

            const startTime = toMinutes($(`customStart${i}`).value);

            const endTime = toMinutes($(`customEnd${i}`).value);


            // Validate empty or incorrect time

            if (
                !Number.isFinite(startTime) ||
                !Number.isFinite(endTime) ||
                endTime <= startTime
            ) {

                throw new Error(
                    `Please check Lecture ${i + 1} timing.`
                );

            }


            // Check university opening time

            if (startTime < universityStart) {

                throw new Error(
                    `Lecture ${i + 1} starts before university opening time.`
                );

            }


            // Check university closing time

            if (endTime > universityEnd) {

                throw new Error(
                    `Lecture ${i + 1} ends after university closing time.`
                );

            }


            // Check lecture duration

            if (endTime - startTime !== lectureDuration) {

                throw new Error(
                    `Lecture ${i + 1} must be ${lectureDuration} minutes long.`
                );

            }


            // Check overlapping lectures

            if (startTime < previousEnd) {

                throw new Error(
                    `Lecture ${i + 1} overlaps with the previous lecture.`
                );

            }


            // Add break between lectures if there is a gap

            if (previousEnd !== -1 && startTime > previousEnd) {

                slots.push({

                    type: "break",

                    start: previousEnd,

                    end: startTime

                });

            }


            slots.push({

                type: "lecture",

                number: i + 1,

                start: startTime,

                end: endTime

            });


            previousEnd = endTime;

        }


        return slots;

    }


     // 7. GET CURRENT TIMING CONFIGURATION
 
    function getSlots() {

        if (selectedOption === "A") {

            return getAutomaticSlots();

        }

        return getCustomSlots();

    }


     // 8. RENDER LIVE PREVIEW
 
    function renderPreview() {

        try {

            generatedSlots = getSlots();

            const lectures = generatedSlots.filter(
                slot => slot.type === "lecture"
            );


            // Update summary

            $("previewCount").textContent = lectures.length;


            const totalMinutes = lectures.reduce(
                (total, slot) => total + (slot.end - slot.start),
                0
            );


            $("previewDuration").textContent =
                `Lecture duration: ${totalMinutes} minutes total`;


            // Render preview cards

            $("previewSlots").innerHTML = generatedSlots.map(slot => {

                if (slot.type === "break") {

                    return `

                        <div class="flex items-center gap-3 rounded-xl
                                    border border-orange-200 bg-orange-50
                                    p-3 dark:border-orange-900
                                    dark:bg-orange-950/30">

                            <div class="flex h-9 w-9 items-center
                                        justify-center rounded-lg
                                        bg-orange-100 text-orange-600
                                        dark:bg-orange-900/50">

                                <i class="fa-solid fa-mug-hot"></i>

                            </div>

                            <div>

                                <p class="text-sm font-bold text-orange-700
                                          dark:text-orange-400">
                                    Break Time
                                </p>

                                <p class="text-xs text-orange-600
                                          dark:text-orange-300">

                                    ${formatTime(slot.start)}
                                    -
                                    ${formatTime(slot.end)}

                                </p>

                            </div>

                        </div>

                    `;

                }


                return `

                    <div class="flex items-center gap-3 rounded-xl
                                border border-cyan-100 bg-cyan-50/60
                                p-3 dark:border-cyan-900
                                dark:bg-cyan-950/20">

                        <div class="flex h-9 w-9 shrink-0
                                    items-center justify-center
                                    rounded-lg bg-cyan-100
                                    font-bold text-cyan-700
                                    dark:bg-cyan-900
                                    dark:text-cyan-300">

                            ${slot.number}

                        </div>

                        <div class="min-w-0 flex-1">

                            <p class="text-sm font-bold text-slate-700
                                      dark:text-white">

                                Lecture ${slot.number}

                            </p>

                            <p class="text-xs text-slate-500
                                      dark:text-slate-400">

                                ${formatTime(slot.start)}
                                -
                                ${formatTime(slot.end)}

                            </p>

                        </div>

                        <i class="fa-solid fa-check-circle text-green-500"></i>

                    </div>

                `;

            }).join("");


            $("previewMessage").classList.add("hidden");

            return true;

        } catch (error) {

            showMessage(error.message, "error");

            return false;

        }

    }


     // 9. SHOW SUCCESS / ERROR MESSAGE
 
    function showMessage(message, type) {

        const messageBox = $("previewMessage");

        messageBox.textContent = message;

        messageBox.className = "mt-4 rounded-xl p-3 text-sm";


        if (type === "error") {

            messageBox.classList.add(
                "bg-red-50",
                "text-red-600",
                "dark:bg-red-950/30",
                "dark:text-red-400"
            );

        } else {

            messageBox.classList.add(
                "bg-green-50",
                "text-green-700",
                "dark:bg-green-950/30",
                "dark:text-green-400"
            );

        }

    }
    // ==========================================
// 10. SWITCH TIMING METHODS
// ==========================================

function selectOption(option) {

    selectedOption = option;

    // Show or hide custom settings
    $("customSettings").classList.toggle(
        "hidden",
        option !== "B"
    );

    // Update button styling
    $("optionA").className =
        option === "A"
            ? "timing-option rounded-xl border-2 border-cyan-500 bg-cyan-50 p-4 text-left dark:bg-cyan-950/30"
            : "timing-option rounded-xl border-2 border-slate-200 bg-white p-4 text-left dark:border-slate-600 dark:bg-[#102f4a]";

    $("optionB").className =
        option === "B"
            ? "timing-option rounded-xl border-2 border-cyan-500 bg-cyan-50 p-4 text-left dark:bg-cyan-950/30"
            : "timing-option rounded-xl border-2 border-slate-200 bg-white p-4 text-left dark:border-slate-600 dark:bg-[#102f4a]";

    // Update icons
    $("optionA").querySelector("i").className =
        option === "A"
            ? "fa-solid fa-circle-check text-cyan-600"
            : "fa-regular fa-circle text-slate-400";

    $("optionB").querySelector("i").className =
        option === "B"
            ? "fa-solid fa-circle-check text-cyan-600"
            : "fa-regular fa-circle text-slate-400";

    // Generate custom fields
    if (option === "B") {
        createCustomFields();
    }

    renderPreview();

}
    // 11. ACTIVE TIMING RULES
    function renderRules() {

        $("rulesCount").textContent =
            `${activeRules.length} Rules`;


        if (activeRules.length === 0) {

            $("activeRules").innerHTML = `

                <div class="rounded-xl border border-dashed
                            border-slate-300 px-5 py-10 text-center
                            dark:border-slate-600">

                    <i class="fa-solid fa-calendar-check mb-3
                              text-3xl text-slate-300
                              dark:text-slate-600"></i>

                    <p class="font-semibold text-slate-600
                              dark:text-slate-300">

                        No Timing Rules Yet

                    </p>

                    <p class="mt-1 text-sm text-slate-400">

                        Applied university timing settings will appear here.

                    </p>

                </div>

            `;

            return;

        }


        $("activeRules").innerHTML = activeRules.map((rule, index) => {

            return `

                <div class="mb-3 flex flex-col justify-between gap-3
                            rounded-xl border border-slate-200 p-4
                            sm:flex-row sm:items-center
                            dark:border-slate-600">

                    <div>

                        <div class="flex flex-wrap items-center gap-2">

                            <span class="rounded-lg bg-cyan-100 px-2.5
                                         py-1 text-xs font-bold
                                         text-cyan-700 dark:bg-cyan-950
                                         dark:text-cyan-400">

                                ${rule.scope}

                            </span>

                            <span class="text-sm font-bold text-slate-700
                                         dark:text-white">

                                ${rule.count} Lectures / Day

                            </span>

                        </div>

                        <p class="mt-2 text-xs text-slate-500
                                  dark:text-slate-400">

                            ${rule.description}

                        </p>

                    </div>


                    <button
                        type="button"
                        data-remove="${index}"
                        class="rounded-lg border border-red-200
                               px-3 py-2 text-xs font-semibold
                               text-red-600 hover:bg-red-50
                               dark:border-red-900
                               dark:hover:bg-red-950/30">

                        <i class="fa-solid fa-trash mr-1"></i>
                        Remove

                    </button>

                </div>

            `;

        }).join("");

    }
    // 12. APPLY TIMING CONFIGURATION
 
    function applyConfiguration() {

        if (!renderPreview()) {

            return;

        }


        const scope = $("applyScope").value;

        const workingDays = getWorkingDays();

        const specificDay = $("specificDay").value;


        // Validate working days

        if (scope === "all" && workingDays.length === 0) {

            showMessage(
                "Please select at least one university working day.",
                "error"
            );

            return;

        }


        if (scope === "specific" && !workingDays.includes(specificDay)) {

            showMessage(
                "The selected day is not included in university working days.",
                "error"
            );

            return;

        }


        const scopeName = scope === "all"
            ? "All Working Days"
            : specificDay;


        const description = [

            `University Hours: ${formatTime(toMinutes($("startTime").value))} - ${formatTime(toMinutes($("endTime").value))}`,

            `Lecture Duration: ${$("lectureDuration").value} Minutes`,

            `Break Duration: ${$("breakDuration").value} Minutes`,

            `Working Days: ${workingDays.join(", ")}`,

            `Method: ${selectedOption === "A" ? "Automatic Distribution" : "Custom Timings"}`

        ].join(" | ");


        // Save rule in frontend memory

        activeRules.unshift({

            scope: scopeName,

            count: Number($("lectureCount").value),

            description: description

        });


        renderRules();


        showMessage(
            "Timing configuration applied successfully in this frontend preview.",
            "success"
        );

    }


     // 13. EVENT LISTENERS
 
    // Timing method buttons

    $("optionA").addEventListener("click", function () {

        selectOption("A");

    });


    $("optionB").addEventListener("click", function () {

        selectOption("B");

    });


    // Apply To dropdown

    $("applyScope").addEventListener("change", function () {

        $("specificDayField").classList.toggle(
            "hidden",
            this.value !== "specific"
        );

    });


    // Lecture count

    $("lectureCount").addEventListener("change", function () {

        if (selectedOption === "B") {

            createCustomFields();

        }

        renderPreview();

    });


    // Update custom fields when timing settings change

    ["startTime", "lectureDuration", "breakDuration"].forEach(id => {

        $(id).addEventListener("change", function () {

            if (selectedOption === "B") {

                createCustomFields();

            }

            renderPreview();

        });

    });


    // Automatic preview updates

    ["endTime"].forEach(id => {

        $(id).addEventListener("change", renderPreview);

    });


    // Working days

    document.querySelectorAll('input[name="working_days"]').forEach(input => {

        input.addEventListener("change", renderPreview);

    });


    // Custom slots

    $("customSlots").addEventListener("change", renderPreview);


    // Preview button

    $("previewBtn").addEventListener("click", renderPreview);


    // Apply button

    $("applyBtn").addEventListener("click", applyConfiguration);


    // Remove active rule

    $("activeRules").addEventListener("click", function (event) {

        const button = event.target.closest("[data-remove]");

        if (!button) {

            return;

        }


        const index = Number(button.dataset.remove);

        activeRules.splice(index, 1);

        renderRules();

    });

 // ==========================================
// 14. INITIALIZE PAGE
// ==========================================

// Default method
selectOption("A");

// Render active rules
renderRules();});