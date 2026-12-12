document.addEventListener("DOMContentLoaded", function () {

    // ==================================
    // BANK DETAILS FORM
    // ==================================

    const bankForm = document.getElementById("bankDetailsForm");

    const bankName = document.getElementById("bank_name");
    const accountTitle = document.getElementById("account_title");
    const accountNumber = document.getElementById("account_number");

    const message = document.getElementById("bankFormMessage");

    const resetButton = document.getElementById("resetBankForm");


    function showMessage(text, success = false) {

        message.textContent = text;

        message.classList.remove("hidden", "text-red-500", "text-emerald-600");

        message.classList.add(
            success ? "text-emerald-600" : "text-red-500"
        );

    }


    // ==================================
    // BANK FORM VALIDATION
    // ==================================

    if (bankForm) {

        bankForm.addEventListener("submit", function (event) {

            const bank = bankName.value.trim();

            const title = accountTitle.value.trim();

            const account = accountNumber.value
                .trim()
                .replace(/[\s-]/g, "")
                .toUpperCase();


            if (!bank || !title || !account) {

                event.preventDefault();

                showMessage("Please complete all bank details.");

                return;

            }


            if (!/^[A-Za-z .'-]{3,60}$/.test(title)) {

                event.preventDefault();

                showMessage("Please enter a valid account title.");

                return;

            }


            if (!/^[A-Z0-9]{8,34}$/.test(account)) {

                event.preventDefault();

                showMessage("Please enter a valid account number or IBAN.");

                return;

            }


            accountNumber.value = account;

            message.classList.add("hidden");

        });

    }


    // ==================================
    // RESET BANK FORM
    // ==================================

    if (resetButton && bankForm) {

        resetButton.addEventListener("click", function () {

            bankForm.reset();

            message.classList.add("hidden");

        });

    }


    // ==================================
    // DATE FILTER VALIDATION
    // ==================================

    const paymentFilter = document.getElementById("paymentFilter");

    const fromDate = document.getElementById("fromDate");

    const toDate = document.getElementById("toDate");


    if (paymentFilter) {

        paymentFilter.addEventListener("submit", function (event) {

            const from = fromDate.value;

            const to = toDate.value;


            if (from && to && from > to) {

                event.preventDefault();

                alert("From date cannot be later than To date.");

                return;

            }

        });

    }

});