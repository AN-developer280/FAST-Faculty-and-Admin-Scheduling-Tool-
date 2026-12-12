document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("teacherSearch");
    const statusFilter = document.getElementById("statusFilter");
    const applyButton = document.getElementById("applyFilters");
    const resetButton = document.getElementById("resetFilters");
    const exportButton = document.getElementById("exportCSV");

    const rows = document.querySelectorAll(".payment-row");

    function filterPayments() {

        const search = searchInput.value.toLowerCase().trim();
        const status = statusFilter.value;

        rows.forEach(row => {

            const name = row.dataset.name;
            const rowStatus = row.dataset.status;

            const matchesName = name.includes(search);
            const matchesStatus =
                status === "all" || rowStatus === status;

            row.style.display =
                matchesName && matchesStatus ? "" : "none";

        });
    }

    applyButton.addEventListener("click", filterPayments);

    searchInput.addEventListener("input", filterPayments);

    statusFilter.addEventListener("change", filterPayments);


    resetButton.addEventListener("click", function () {

        searchInput.value = "";
        statusFilter.value = "all";

        document.getElementById("fromDate").value = "";
        document.getElementById("toDate").value = "";

        filterPayments();
    });


    // Export CSV
    exportButton.addEventListener("click", function () {

        const table = document.getElementById("paymentsTable");

        const visibleRows = Array.from(
            table.querySelectorAll("tbody tr")
        ).filter(row => row.style.display !== "none");

        const headers = [
            "Teacher",
            "Lectures",
            "Total Earned",
            "Paid",
            "Unpaid",
            "Bank Details"
        ];

        const csvRows = [headers];

        visibleRows.forEach(row => {

            const cells = row.querySelectorAll("td");

            if (cells.length < 6) return;

            const data = Array.from(cells).slice(0, 6).map(cell =>
                `"${cell.innerText.trim().replace(/"/g, '""')}"`
            );

            csvRows.push(data);
        });

        const csv = csvRows.map(row => row.join(",")).join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const link = document.createElement("a");

        link.href = URL.createObjectURL(blob);
        link.download = "teacher-payments.csv";

        link.click();

        URL.revokeObjectURL(link.href);
    });


    // Pay buttons
    document.querySelectorAll(".pay-button").forEach(button => {

        button.addEventListener("click", function () {

            const teacherName = this.dataset.teacherName;

            alert(
                `Payment for ${teacherName} will be processed after backend integration.`
            );

        });

    });


    // Pay all
    document.getElementById("payAllButton")
        .addEventListener("click", function () {

            alert(
                "Bulk payment processing will be connected with the backend."
            );

        });

});