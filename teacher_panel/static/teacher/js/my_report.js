 document.addEventListener("DOMContentLoaded", function () {

    // CSV Export
    const exportButton = document.getElementById("export-report");

    if (exportButton) {

        exportButton.addEventListener("click", function () {

            const table = document.querySelector(
                ".overflow-x-auto table"
            );

            if (!table) return;

            const rows = [];

            table.querySelectorAll("tr").forEach(row => {

                const columns = [];

                row.querySelectorAll("th, td").forEach(cell => {

                    let value = cell.innerText.trim();

                    value = value.replace(/"/g, '""');

                    columns.push(`"${value}"`);

                });

                rows.push(columns.join(","));

            });

            const csv = "\uFEFF" + rows.join("\n");

            const blob = new Blob([csv], {
                type: "text/csv;charset=utf-8;"
            });

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;
            link.download = "teacher_performance_report.csv";

            document.body.appendChild(link);

            link.click();

            link.remove();

            URL.revokeObjectURL(url);

        });

    }


    // AI Summary
    const aiButton = document.getElementById("ai-summary");

    const notice = document.getElementById("summary-notice");

    if (aiButton) {

        aiButton.addEventListener("click", function () {

            notice.textContent =
                "AI Summary will work after backend and AI integration.";

            notice.classList.remove("hidden");

        });

    }

});