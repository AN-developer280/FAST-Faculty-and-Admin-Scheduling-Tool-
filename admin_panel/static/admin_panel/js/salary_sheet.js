 document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("salarySearch");
    const exportButton = document.getElementById("exportSalaryCSV");

    const rows = document.querySelectorAll(".salary-row");


    // Search Teachers
    searchInput.addEventListener("input", function () {

        const searchValue = this.value.toLowerCase().trim();

        rows.forEach(row => {

            const teacherName = row.dataset.name;

            row.style.display = teacherName.includes(searchValue)
                ? ""
                : "none";

        });

    });


    // Export CSV
    exportButton.addEventListener("click", function () {

        const table = document.getElementById("salaryTable");

        const headers = [
            "Teacher",
            "Lectures",
            "Substitute Lectures",
            "Total Salary",
            "Paid",
            "Unpaid",
            "Status"
        ];

        const csvRows = [headers];

        const visibleRows = Array.from(
            table.querySelectorAll("tbody tr")
        ).filter(row => row.style.display !== "none");

        visibleRows.forEach(row => {

            const cells = row.querySelectorAll("td");

            if (cells.length !== 7) return;

            const rowData = Array.from(cells).map(cell => {

                return `"${cell.innerText.trim().replace(/"/g, '""')}"`;

            });

            csvRows.push(rowData);

        });


        const csvContent = csvRows
            .map(row => row.join(","))
            .join("\n");


        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;"
        });


        const link = document.createElement("a");

        link.href = URL.createObjectURL(blob);
        link.download = "monthly-salary-sheet.csv";

        link.click();

        URL.revokeObjectURL(link.href);

    });

});