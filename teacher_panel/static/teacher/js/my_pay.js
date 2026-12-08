document.addEventListener("DOMContentLoaded", function () {

    // Payslip Preview
    const payslipButton = document.getElementById("payslip-button");
    const payslipPreview = document.getElementById("payslip-preview");

    if (payslipButton && payslipPreview) {

        payslipButton.addEventListener("click", function () {

            payslipPreview.classList.remove("hidden");

            payslipPreview.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    }

});