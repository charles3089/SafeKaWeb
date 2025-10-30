// Fetch data from API (unchanged)
async function loadIncidents() {
    const response = await fetch("/api/incident");
    if (!response.ok) {
        console.error("Failed to load incidents:", response.statusText);
        return [];
    }
    return await response.json();
}

// Populate location dropdown with unique locations from incidents data (updated from loadBarangays)
function populateLocationDropdown(incidentsData) {
    const barangaySelect = document.getElementById("filterBarangay");
    barangaySelect.innerHTML = '<option value="">All</option>'; // Default "All" option

    if (!incidentsData || incidentsData.length === 0) {
        console.warn("No incidents data available to populate locations.");
        return;
    }

    // Extract unique locations from incidents (using i.location as the key field)
    const uniqueLocations = [
        ...new Set(
            incidentsData.map(i => i.location).filter(Boolean) // Filter out null/undefined/empty
        )
    ];

    // Add each unique location as an option
    uniqueLocations.forEach(location => {
        const option = document.createElement("option");
        option.value = location;
        option.textContent = location;
        barangaySelect.appendChild(option);
    });
}

// Filter incidents by selected date (unchanged)
function filterByDate(data, date) {
    if (!date) return data; // if no date selected, return all
    return data.filter(i => {
        const itemDate = new Date(i.timestamp).toISOString().split("T")[0];
        return itemDate === date;
    });
}

// Render incidents to table (unchanged)
function renderTable(data) {
    const tbody = document.getElementById("resultsBody");
    tbody.innerHTML = "";

    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-gray-500 py-3">No incidents found.</td>
            </tr>`;
        return;
    }

    data.forEach(i => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td class="border px-3 py-2">${i.type || "N/A"}</td>
            <td class="border px-3 py-2">${i.location}</td>
            <td class="border px-3 py-2">${i.service}</td>
            <td class="border px-3 py-2">${new Date(i.timestamp).toLocaleString()}</td>
        `;
        tbody.appendChild(row);
    });
}

// Generate charts using given data (unchanged)
function generateCharts(data) {
    const serviceCounts = data.reduce((acc, curr) => {
        const service = curr.service || "Unknown";
        acc[service] = (acc[service] || 0) + 1;
        return acc;
    }, {});

    const hourlyCounts = new Array(24).fill(0);
    data.forEach(i => {
        const hour = new Date(i.timestamp).getHours();
        hourlyCounts[hour]++;
    });

    const monthCounts = new Array(12).fill(0);
    data.forEach(i => {
        const month = new Date(i.timestamp).getMonth();
        monthCounts[month]++;
    });

    if (window.timelineChart && typeof window.timelineChart.destroy === "function") window.timelineChart.destroy();
    if (window.pieChart && typeof window.pieChart.destroy === "function") window.pieChart.destroy();
    if (window.lineChart && typeof window.lineChart.destroy === "function") window.lineChart.destroy();

    const timelineCtx = document.getElementById("timelineChart").getContext("2d");
    const pieCtx = document.getElementById("pieChart").getContext("2d");
    const lineCtx = document.getElementById("lineChart").getContext("2d");

    window.timelineChart = new Chart(timelineCtx, {
        type: "bar",
        data: {
            labels: [...Array(24).keys()].map(h => `${h.toString().padStart(2, "0")}:00`),
            datasets: [{
                label: "Incidents (24H)",
                data: hourlyCounts,
                backgroundColor: "rgba(54, 162, 235, 0.5)"
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
        }
    });

    window.pieChart = new Chart(pieCtx, {
        type: "pie",
        data: {
            labels: Object.keys(serviceCounts),
            datasets: [{
                data: Object.values(serviceCounts),
                backgroundColor: ["#3b82f6", "#ef4444", "#22c55e", "#facc15"]
            }]
        },
        options: { responsive: true }
    });

    window.lineChart = new Chart(lineCtx, {
        type: "line",
        data: {
            labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
            datasets: [{
                label: "Monthly Incidents",
                data: monthCounts,
                borderColor: "#6366f1",
                tension: 0.4
            }]
        },
        options: { responsive: true }
    });
}

// Handle Search Button Click (for incident search table) (unchanged)
async function handleSearch() {
    const date = document.getElementById("filterDate").value;
    const barangay = document.getElementById("filterBarangay").value.toLowerCase();
    const service = document.getElementById("filterService").value;

    const allData = await loadIncidents();
    let filteredData = allData;

    if (date) filteredData = filterByDate(filteredData, date);

    filteredData = filteredData.filter(i => {
        const cleanLoc = i.location.toLowerCase();
        const matchBarangay = !barangay || cleanLoc.includes(barangay);
        const matchService = service === "all" || i.service.toLowerCase() === service.toLowerCase();
        return matchBarangay && matchService;
    });

    renderTable(filteredData);
}

// Handle chart date picker (unchanged)
async function handleChartDateChange() {
    const chartDate = document.getElementById("datePicker").value;
    const allData = await loadIncidents();
    const filteredData = filterByDate(allData, chartDate);
    generateCharts(filteredData);
}

// Initialize everything when page loads (slightly updated for timing)
document.addEventListener("DOMContentLoaded", async () => {
    const allData = await loadIncidents(); // Load incidents first
    populateLocationDropdown(allData); // Now populate dropdown from incidents
    renderTable(allData);
    generateCharts(allData);

    document.getElementById("filterButton").addEventListener("click", handleSearch);
    document.getElementById("datePicker").addEventListener("change", handleChartDateChange);
});