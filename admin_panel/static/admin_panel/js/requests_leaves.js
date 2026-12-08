/* =====================================================
   REQUESTS & LEAVES
   Frontend interactions
===================================================== */


/* =====================================================
   1. DOM ELEMENTS
===================================================== */

const rejectionModal = document.getElementById("rejectionModal");
const substituteModal = document.getElementById("substituteModal");

const rejectionForm = document.getElementById("rejectionForm");
const rejectionRequestId = document.getElementById("rejectionRequestId");
const rejectionReason = document.getElementById("rejectionReason");

const requestToast = document.getElementById("requestToast");


/* =====================================================
   2. TOAST MESSAGE
===================================================== */

let toastTimer;

function showToast(message) {

    requestToast.textContent = message;

    requestToast.classList.remove("hidden");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        requestToast.classList.add("hidden");
    }, 3000);

}


/* =====================================================
   3. OPEN MODAL
===================================================== */

function openModal(modal) {

    if (!modal) return;

    modal.classList.remove("hidden");
    modal.classList.add("flex");

}


/* =====================================================
   4. CLOSE MODAL
===================================================== */

function closeModal(modal) {

    if (!modal) return;

    modal.classList.add("hidden");
    modal.classList.remove("flex");

}


/* Close buttons */

document.querySelectorAll(".close-modal").forEach(button => {

    button.addEventListener("click", () => {

        const modalId = button.dataset.modal;

        const modal = document.getElementById(modalId);

        closeModal(modal);

    });

});


/* Close modal when clicking outside */

document.querySelectorAll("#rejectionModal, #substituteModal")
    .forEach(modal => {

        modal.addEventListener("click", event => {

            if (event.target === modal) {
                closeModal(modal);
            }

        });

    });


/* =====================================================
   5. APPROVE REQUEST
===================================================== */

document.querySelectorAll(".approve-btn").forEach(button => {

    button.addEventListener("click", () => {

        const requestId = button.dataset.requestId;

        const card = button.closest(".request-card");

        if (!card) return;

        updateRequestStatus(card, "Approved");

        showToast(
            `Request #${requestId} approved in this preview.`
        );

    });

});


/* =====================================================
   6. OPEN REJECTION MODAL
===================================================== */

document.querySelectorAll(".reject-btn").forEach(button => {

    button.addEventListener("click", () => {

        const requestId = button.dataset.requestId;

        rejectionRequestId.value = requestId;

        rejectionReason.value = "";

        openModal(rejectionModal);

    });

});


/* =====================================================
   7. REJECT REQUEST
===================================================== */

rejectionForm.addEventListener("submit", event => {

    event.preventDefault();

    const requestId = rejectionRequestId.value;

    const reason = rejectionReason.value.trim();

    if (!reason) {

        showToast("Rejection reason is required.");

        return;

    }

    const button = document.querySelector(
        `.reject-btn[data-request-id="${requestId}"]`
    );

    const card = button?.closest(".request-card");

    if (!card) return;

    updateRequestStatus(card, "Rejected", reason);

    closeModal(rejectionModal);

    showToast(
        `Request #${requestId} rejected in this preview.`
    );

});


/* =====================================================
   8. UPDATE REQUEST STATUS
===================================================== */

function updateRequestStatus(card, status, reason = "") {

    const badge = card.querySelector(".status-badge");

    if (!badge) return;


    badge.textContent = status;

    badge.className = "status-badge rounded-full px-3 py-1 text-xs font-semibold";


    if (status === "Approved") {

        badge.classList.add(
            "bg-green-100",
            "text-green-700"
        );

    } else {

        badge.classList.add(
            "bg-red-100",
            "text-red-700"
        );

    }


    card.dataset.status = status.toLowerCase();


    /* Remove decision buttons */

    card.querySelectorAll(".approve-btn, .reject-btn")
        .forEach(button => button.remove());


    /* Show decision information */

    const decisionInfo = document.createElement("div");

    decisionInfo.className =
        "mt-4 rounded-lg border border-slate-200 p-3 text-sm " +
        "dark:border-slate-700 dark:text-slate-300";


    let message = `${status} in frontend preview.`;


    if (reason) {

        message += ` Reason: ${reason}`;

    }


    decisionInfo.textContent = message;

    card.appendChild(decisionInfo);

}


/* =====================================================
   9. SUBSTITUTE ASSIGNMENT
===================================================== */

document.querySelectorAll(".substitute-btn").forEach(button => {

    button.addEventListener("click", () => {

        const requestId = button.dataset.requestId;

        openModal(substituteModal);

        showToast(
            `Substitute interface opened for request #${requestId}.`
        );

    });

});


/* =====================================================
   10. MARK REQUEST AS ARRANGED
===================================================== */

document.querySelectorAll(".arranged-btn").forEach(button => {

    button.addEventListener("click", () => {

        const confirmed = confirm(
            "Mark this request as arranged?"
        );

        if (!confirmed) return;


        button.innerHTML =
            '<i class="fa-solid fa-check-double mr-1"></i> Arranged';


        button.disabled = true;

        button.classList.remove(
            "hover:bg-green-50"
        );

        button.classList.add(
            "cursor-not-allowed",
            "opacity-60"
        );


        showToast(
            "Request marked as arranged in this preview."
        );

    });

});


/* =====================================================
   11. INITIALIZATION
===================================================== */

console.log("Requests & Leaves JavaScript loaded successfully.");