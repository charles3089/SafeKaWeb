// ✅ Fetch data from API
async function loadIncidents() {
    const response = await fetch("/api/incident");
    if (!response.ok) {
        console.error("Failed to load incidents:", response.statusText);
        return [];
    }
    return await response.json();
}

// ✅ Filter incidents by selected date
function filterByDate(data, date) {
    return data.filter(i => {
        const itemDate = new Date(i.timestamp).toISOString().split("T")[0];
        return itemDate === date;
    });
}

// ✅ Store chart instances so we can destroy them before creating new ones
let pieChartInstance = null;
let timelineChartInstance = null;
let lineChartInstance = null;

// ✅ Pie Chart: Incident Distribution by Service
function renderPieChart(data) {
    const ctx = document.getElementById('pieChart').getContext('2d');
    const counts = ["Police", "Ambulance", "FireStation"].map(service =>
        data.filter(i => i.service === service).length
    );

    if (pieChartInstance) pieChartInstance.destroy(); // destroy old chart

    pieChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ["Police", "Ambulance", "FireStation"],
            datasets: [{
                label: 'Incident Distribution',
                data: counts,
                backgroundColor: ['#007bff', '#dc3545', '#ffc107']
            }]
        }
    });
}

// ✅ Timeline Chart: Show incidents per hour
function renderTimelineChart(data) {
    const ctx = document.getElementById('timelineChart').getContext('2d');
    const services = ["Police", "Ambulance", "FireStation"];
    const datasets = services.map(service => {
        const hourlyCounts = Array(24).fill(0);
        data.filter(i => i.service === service).forEach(i => {
            const hour = new Date(i.timestamp).getHours();
            hourlyCounts[hour]++;
        });
        return {
            label: `${service} Incidents`,
            data: hourlyCounts,
            backgroundColor:
                service === "Police" ? '#007bff' :
                    service === "Ambulance" ? '#dc3545' : '#ffc107'
        };
    });

    if (timelineChartInstance) timelineChartInstance.destroy(); // destroy old chart

    timelineChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
            datasets
        },
        options: {
            scales: {
                x: { title: { display: true, text: 'Hour of Day' } },
                y: { title: { display: true, text: 'Number of Incidents' }, beginAtZero: true }
            }
        }
    });
}

// ✅ Line Chart: Monthly Trend
function renderLineChart(data, year, month) {
    const ctx = document.getElementById('lineChart').getContext('2d');

    const dailyCounts = {};
    data.forEach(i => {
        const day = new Date(i.timestamp).getDate();
        dailyCounts[day] = (dailyCounts[day] || 0) + 1;
    });

    const labels = Object.keys(dailyCounts).sort((a, b) => a - b);
    const counts = labels.map(d => dailyCounts[d]);

    if (lineChartInstance) lineChartInstance.destroy(); // destroy old chart

    lineChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: `Incidents in ${year}-${month.toString().padStart(2, '0')}`,
                data: counts,
                borderColor: '#28a745',
                fill: false,
                tension: 0.2
            }]
        }
    });
}

// ✅ MAIN FUNCTION
async function main() {
    const data = await loadIncidents();
    console.log("Loaded data:", data);

    const datePicker = document.getElementById('datePicker');
    const today = new Date().toISOString().split("T")[0];
    datePicker.value = today;

    function updateCharts() {
        const selectedDate = datePicker.value;
        const filtered = filterByDate(data, selectedDate);

        renderPieChart(filtered);
        renderTimelineChart(filtered);
        renderLineChart(
            data.filter(i => {
                const d = new Date(i.timestamp);
                const dateObj = new Date(selectedDate);
                return d.getFullYear() === dateObj.getFullYear() && d.getMonth() === dateObj.getMonth();
            }),
            new Date(selectedDate).getFullYear(),
            new Date(selectedDate).getMonth() + 1
        );
    }

    datePicker.addEventListener('change', updateCharts);
    updateCharts();
}

main();
