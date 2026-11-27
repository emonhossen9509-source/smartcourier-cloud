// ==========================================
// SMARTCOURIER CLOUD - DASHBOARD JAVASCRIPT
// ==========================================


// 1. INITIAL SAMPLE DATA

const defaultParcels = [
    {
        id: "SC1001",
        customer: "Rahim Ahmed",
        phone: "010-0000-0001",
        destination: "Busan",
        driver: "Rahim",
        status: "Delivered"
    },
    {
        id: "SC1002",
        customer: "Karim Hasan",
        phone: "010-0000-0002",
        destination: "Seoul",
        driver: "Karim",
        status: "Pending"
    },
    {
        id: "SC1003",
        customer: "Sakib Islam",
        phone: "010-0000-0003",
        destination: "Daegu",
        driver: "Hasan",
        status: "Out for Delivery"
    },
    {
        id: "SC1004",
        customer: "Nusrat Jahan",
        phone: "010-0000-0004",
        destination: "Incheon",
        driver: "Rahim",
        status: "Failed"
    },
    {
        id: "SC1005",
        customer: "Tanvir Hossain",
        phone: "010-0000-0005",
        destination: "Daejeon",
        driver: "Karim",
        status: "Delivered"
    }
];


// 2. LOAD DATA FROM LOCAL STORAGE

let parcels = JSON.parse(
    localStorage.getItem("smartCourierParcels")
);

if (!Array.isArray(parcels)) {
    parcels = defaultParcels;
    saveParcels();
}


// 3. SAVE PARCEL DATA

function saveParcels() {
    localStorage.setItem(
        "smartCourierParcels",
        JSON.stringify(parcels)
    );
}


// 4. SAFE TEXT DISPLAY

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}


// 5. STATUS BADGE

function getStatusBadge(status) {

    let className = "status-pending";

    if (status === "Delivered") {
        className = "status-delivered";
    }

    if (status === "Failed") {
        className = "status-failed";
    }

    if (status === "Out for Delivery") {
        className = "status-out-for-delivery";
    }

    return `
        <span class="status-badge ${className}">
            ${escapeHTML(status)}
        </span>
    `;
}


// 6. UPDATE DASHBOARD STATISTICS

function updateDashboard() {

    const total = parcels.length;

    const delivered = parcels.filter(
        p => p.status === "Delivered"
    ).length;

    const pending = parcels.filter(
        p => p.status === "Pending"
    ).length;

    const failed = parcels.filter(
        p => p.status === "Failed"
    ).length;

    const outForDelivery = parcels.filter(
        p => p.status === "Out for Delivery"
    ).length;


    document.getElementById("totalParcels").textContent = total;

    document.getElementById("deliveredParcels").textContent =
        delivered;

    document.getElementById("pendingParcels").textContent =
        pending;

    document.getElementById("failedParcels").textContent =
        failed;


    document.getElementById("summaryDelivered").textContent =
        delivered;

    document.getElementById("summaryPending").textContent =
        pending;

    document.getElementById("summaryFailed").textContent =
        failed;


    function percentage(value) {
        return total === 0 ? 0 : (value / total) * 100;
    }


    document.getElementById("deliveredProgress").style.width =
        percentage(delivered) + "%";

    document.getElementById("pendingProgress").style.width =
        percentage(pending) + "%";

    document.getElementById("failedProgress").style.width =
        percentage(failed) + "%";


    updateChart(
        delivered,
        pending,
        failed,
        outForDelivery
    );
}


// 7. DELIVERY CHART

let deliveryChart = null;

function updateChart(delivered, pending, failed, outForDelivery) {

    const canvas = document.getElementById("deliveryChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    if (deliveryChart) {
        deliveryChart.destroy();
    }

    deliveryChart = new Chart(canvas, {

        type: "bar",

        data: {
            labels: [
                "Delivered",
                "Pending",
                "Out for Delivery",
                "Failed"
            ],

            datasets: [{
                label: "Number of Parcels",

                data: [
                    delivered,
                    pending,
                    outForDelivery,
                    failed
                ],

                backgroundColor: [
                    "#16a34a",
                    "#f59e0b",
                    "#2563eb",
                    "#dc2626"
                ],

                borderRadius: 7,

                maxBarThickness: 45
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }

    });
}


// 8. RENDER PARCEL TABLE

function renderParcelTable() {

    const table = document.getElementById("parcelTable");

    if (!table) return;

    const searchValue = document
        .getElementById("parcelSearch")
        .value.toLowerCase();

    const selectedStatus = document
        .getElementById("statusFilter")
        .value;


    const filteredParcels = parcels.filter(parcel => {

        const matchesSearch =
            parcel.id.toLowerCase().includes(searchValue) ||
            parcel.customer.toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "All" ||
            parcel.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });


    if (filteredParcels.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    No parcels found.
                </td>
            </tr>
        `;

    } else {

        table.innerHTML = filteredParcels.map(parcel => `

            <tr>

                <td>
                    <span class="tracking-text">
                        ${escapeHTML(parcel.id)}
                    </span>
                </td>

                <td>${escapeHTML(parcel.customer)}</td>

                <td>${escapeHTML(parcel.destination)}</td>

                <td>${escapeHTML(parcel.driver)}</td>

                <td>
                    <select
                        class="form-select form-select-sm status-update"
                        data-id="${escapeHTML(parcel.id)}"
                        style="min-width:145px;font-size:11px;"
                    >
                        ${[
                            "Pending",
                            "Out for Delivery",
                            "Delivered",
                            "Failed"
                        ].map(status => `
                            <option
                                value="${status}"
                                ${parcel.status === status ? "selected" : ""}
                            >
                                ${status}
                            </option>
                        `).join("")}
                    </select>
                </td>

                <td>
                    <button
                        class="action-btn delete-btn"
                        data-delete="${escapeHTML(parcel.id)}"
                        title="Delete Parcel"
                    >
                        <i class="bi bi-trash"></i>
                    </button>
                </td>

            </tr>

        `).join("");
    }


    document.getElementById("parcelCount").textContent =
        `Showing ${filteredParcels.length} of ${parcels.length} parcels`;
}


// 9. RENDER RECENT PARCELS

function renderRecentParcels() {

    const table = document.getElementById("recentParcelTable");

    if (!table) return;

    const recent = parcels.slice(-5).reverse();

    if (recent.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">
                    No parcels available.
                </td>
            </tr>
        `;

        return;
    }

    table.innerHTML = recent.map(parcel => `

        <tr>

            <td>
                <span class="tracking-text">
                    ${escapeHTML(parcel.id)}
                </span>
            </td>

            <td>${escapeHTML(parcel.customer)}</td>

            <td>${escapeHTML(parcel.destination)}</td>

            <td>${escapeHTML(parcel.driver)}</td>

            <td>${getStatusBadge(parcel.status)}</td>

        </tr>

    `).join("");
}


// 10. REFRESH ALL DATA

function refreshDashboard() {

    saveParcels();

    updateDashboard();

    renderParcelTable();

    renderRecentParcels();
}


// 11. ADD NEW PARCEL

document.getElementById("parcelForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const id = document
            .getElementById("trackingId")
            .value.trim();

        const customer = document
            .getElementById("customerName")
            .value.trim();

        const phone = document
            .getElementById("customerPhone")
            .value.trim();

        const destination = document
            .getElementById("destination")
            .value.trim();

        const driver = document
            .getElementById("driverName")
            .value;

        const status = document
            .getElementById("parcelStatus")
            .value;


        const alreadyExists = parcels.some(
            parcel => parcel.id.toLowerCase() === id.toLowerCase()
        );


        if (alreadyExists) {
            alert("This Tracking ID already exists!");
            return;
        }


        const newParcel = {
            id,
            customer,
            phone,
            destination,
            driver,
            status,
            history: [
                {
                    status: "Parcel Registered",
                    time: new Date().toISOString()
                }
            ]
        };


        parcels.push(newParcel);

        refreshDashboard();

        document.getElementById("parcelForm").reset();

        alert("Parcel registered successfully!");
    }
);


// 12. SEARCH PARCEL

document.getElementById("parcelSearch").addEventListener(
    "input",
    renderParcelTable
);


// 13. FILTER PARCEL BY STATUS

document.getElementById("statusFilter").addEventListener(
    "change",
    renderParcelTable
);


// 14. UPDATE PARCEL STATUS

document.getElementById("parcelTable").addEventListener(
    "change",
    function(event) {

        if (!event.target.classList.contains("status-update")) {
            return;
        }

        const id = event.target.dataset.id;

        const newStatus = event.target.value;

        const parcel = parcels.find(p => p.id === id);

        if (parcel) {

            updateParcelStatus(parcel,newStatus);
        }
    }
);


// 15. DELETE PARCEL

document.getElementById("parcelTable").addEventListener(
    "click",
    function(event) {

        const button = event.target.closest("[data-delete]");

        if (!button) return;

        const id = button.dataset.delete;

        const confirmDelete = confirm(
            "Are you sure you want to delete parcel " + id + "?"
        );

        if (!confirmDelete) return;

        parcels = parcels.filter(
            parcel => parcel.id !== id
        );

        refreshDashboard();

        alert("Parcel deleted successfully!");
    }
);


// 16. SIDEBAR NAVIGATION

const pageNames = {
    dashboard: "Dashboard",
    parcels: "Parcel Management",
    dispatcher: "Dispatcher",
    drivers: "Driver Management",
    tracking: "Customer Tracking",
    reports: "Delivery Reports"
};


document.querySelectorAll(".nav-link").forEach(button => {

    button.addEventListener("click", function() {

        const selectedPage = this.dataset.page;

        document.querySelectorAll(".nav-link").forEach(link => {
            link.classList.remove("active");
        });

        this.classList.add("active");


        document.querySelectorAll(".page-section").forEach(section => {
            section.classList.remove("active");
        });


        const targetPage = document.getElementById(
            selectedPage + "Page"
        );

        if (targetPage) {
            targetPage.classList.add("active");
        }

        document.getElementById("pageTitle").textContent =
            pageNames[selectedPage] || "Dashboard";


        document.getElementById("sidebar").classList.remove("show");

    });

});


// 17. ADD PARCEL BUTTON ON DASHBOARD

document.getElementById("goToParcels").addEventListener(
    "click",
    function() {

        document.querySelector('[data-page="parcels"]').click();

        document.getElementById("trackingId").focus();
    }
);


// 18. VIEW ALL PARCELS BUTTON

document.getElementById("viewAllParcels").addEventListener(
    "click",
    function() {

        document.querySelector('[data-page="parcels"]').click();
    }
);


// 19. MOBILE SIDEBAR

document.getElementById("menuToggle").addEventListener(
    "click",
    function() {

        document.getElementById("sidebar").classList.toggle("show");
    }
);


// 20. TODAY'S DATE

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });


// 21. START THE DASHBOARD


refreshDashboard();
// ==========================================
// SMARTCOURIER CLOUD - ADVANCED MODULES
// Dispatcher, Driver, Tracking and Reports
// ==========================================


// 1. INITIAL DELIVERY HISTORY

function initializeParcelHistory() {

    parcels.forEach(parcel => {

        if (!Array.isArray(parcel.history)) {

            const now = new Date().toISOString();

            parcel.history = [
                {
                    status: "Parcel Registered",
                    time: now
                }
            ];

            if (parcel.driver !== "Not Assigned") {
                parcel.history.push({
                    status: "Driver Assigned",
                    time: now
                });
            }

            if (
                parcel.status === "Out for Delivery" ||
                parcel.status === "Delivered" ||
                parcel.status === "Failed"
            ) {
                parcel.history.push({
                    status: "Out for Delivery",
                    time: now
                });
            }

            if (
                parcel.status === "Delivered" ||
                parcel.status === "Failed"
            ) {
                parcel.history.push({
                    status: parcel.status,
                    time: now
                });
            }
        }

    });

    saveParcels();
}


// 2. UPDATE STATUS AND RECORD HISTORY

function updateParcelStatus(parcel, newStatus) {

    if (parcel.status === newStatus) return;

    parcel.status = newStatus;

    parcel.history.push({
        status: newStatus,
        time: new Date().toISOString()
    });

    refreshDashboard();
}


// 3. DISPATCHER DASHBOARD

function renderDispatcher() {

    const table = document.getElementById("dispatcherTable");

    if (!table) return;

    const total = parcels.length;

    const unassigned = parcels.filter(
        p => p.driver === "Not Assigned"
    ).length;

    const active = parcels.filter(
        p => p.status === "Out for Delivery"
    ).length;


    document.getElementById("dispatchTotal").textContent = total;

    document.getElementById("unassignedTotal").textContent =
        unassigned;

    document.getElementById("dispatchActive").textContent =
        active;


    if (parcels.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    No parcels available.
                </td>
            </tr>
        `;

        return;
    }


    table.innerHTML = parcels.map(parcel => `

        <tr>

            <td>
                <span class="tracking-text">
                    ${escapeHTML(parcel.id)}
                </span>
            </td>

            <td>${escapeHTML(parcel.customer)}</td>

            <td>${escapeHTML(parcel.destination)}</td>

            <td>${escapeHTML(parcel.driver)}</td>

            <td>

                <select
                    class="form-select form-select-sm driver-assignment"
                    data-id="${escapeHTML(parcel.id)}"
                >

                    <option value="Not Assigned"
                        ${parcel.driver === "Not Assigned" ? "selected" : ""}>
                        Not Assigned
                    </option>

                    <option value="Rahim"
                        ${parcel.driver === "Rahim" ? "selected" : ""}>
                        Rahim
                    </option>

                    <option value="Karim"
                        ${parcel.driver === "Karim" ? "selected" : ""}>
                        Karim
                    </option>

                    <option value="Hasan"
                        ${parcel.driver === "Hasan" ? "selected" : ""}>
                        Hasan
                    </option>

                </select>

            </td>

            <td>${getStatusBadge(parcel.status)}</td>

        </tr>

    `).join("");

}


// 4. ASSIGN DRIVER

document.getElementById("dispatcherTable").addEventListener(
    "change",
    function(event) {

        if (!event.target.classList.contains("driver-assignment")) {
            return;
        }

        const id = event.target.dataset.id;

        const selectedDriver = event.target.value;

        const parcel = parcels.find(p => p.id === id);

        if (!parcel) return;

        const oldDriver = parcel.driver;

        parcel.driver = selectedDriver;

        parcel.history = parcel.history || [];

        if (oldDriver !== selectedDriver) {

            parcel.history.push({
                status: selectedDriver === "Not Assigned"
                    ? "Driver Assignment Removed"
                    : "Driver Assigned: " + selectedDriver,

                time: new Date().toISOString()
            });

        }

        refreshDashboard();

        alert(
            selectedDriver === "Not Assigned"
                ? "Driver assignment removed."
                : "Parcel assigned to " + selectedDriver + " successfully!"
        );

    }
);


// 5. DRIVER DASHBOARD

function renderDriver() {

    const table = document.getElementById("driverTable");

    if (!table) return;

    const selectedDriver = document.getElementById(
        "driverFilter"
    ).value;


    const assignedParcels = parcels.filter(
        p => p.driver === selectedDriver
    );


    document.getElementById("driverParcelCount").textContent =
        assignedParcels.length;


    if (assignedParcels.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-4">
                    No parcels assigned to this driver.
                </td>
            </tr>
        `;

        return;
    }


    table.innerHTML = assignedParcels.map(parcel => `

        <tr>

            <td>
                <span class="tracking-text">
                    ${escapeHTML(parcel.id)}
                </span>
            </td>

            <td>${escapeHTML(parcel.customer)}</td>

            <td>${escapeHTML(parcel.destination)}</td>

            <td>${getStatusBadge(parcel.status)}</td>

            <td>

                <select
                    class="form-select form-select-sm driver-status-update"
                    data-id="${escapeHTML(parcel.id)}"
                >

                    <option value="Pending"
                        ${parcel.status === "Pending" ? "selected" : ""}>
                        Pending
                    </option>

                    <option value="Out for Delivery"
                        ${parcel.status === "Out for Delivery" ? "selected" : ""}>
                        Out for Delivery
                    </option>

                    <option value="Delivered"
                        ${parcel.status === "Delivered" ? "selected" : ""}>
                        Delivered
                    </option>

                    <option value="Failed"
                        ${parcel.status === "Failed" ? "selected" : ""}>
                        Failed
                    </option>

                </select>

            </td>

        </tr>

    `).join("");

}


// 6. DRIVER SELECTION

document.getElementById("driverFilter").addEventListener(
    "change",
    renderDriver
);


// 7. DRIVER STATUS UPDATE

document.getElementById("driverTable").addEventListener(
    "change",
    function(event) {

        if (!event.target.classList.contains("driver-status-update")) {
            return;
        }

        const id = event.target.dataset.id;

        const newStatus = event.target.value;

        const parcel = parcels.find(p => p.id === id);

        if (!parcel) return;

        updateParcelStatus(parcel, newStatus);

        alert("Delivery status updated successfully!");

    }
);


// 8. CUSTOMER TRACKING FORM

document.getElementById("trackingForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const trackingId = document
            .getElementById("trackingSearch")
            .value.trim()
            .toLowerCase();

        const parcel = parcels.find(
            p => p.id.toLowerCase() === trackingId
        );

        const result = document.getElementById("trackingResult");


        if (!parcel) {

            result.innerHTML = `
                <div class="content-card text-center">
                    <i class="bi bi-exclamation-circle text-danger fs-1"></i>
                    <h5 class="mt-3">Parcel Not Found</h5>
                    <p class="text-secondary small">
                        Please check your Tracking ID and try again.
                    </p>
                </div>
            `;

            return;
        }


        renderTrackingResult(parcel);

    }
);


// 9. DISPLAY CUSTOMER TRACKING RESULT

function renderTrackingResult(parcel) {

    const result = document.getElementById("trackingResult");

    const history = parcel.history || [];

    const historyHTML = history.map(item => {

        const date = new Date(item.time);

        const formattedDate = isNaN(date.getTime())
            ? "Date unavailable"
            : date.toLocaleString();

        return `

            <div class="timeline-item">

                <div class="timeline-dot">
                    <i class="bi bi-check-lg"></i>
                </div>

                <div>
                    <h6>${escapeHTML(item.status)}</h6>
                    <small>${escapeHTML(formattedDate)}</small>
                </div>

            </div>

        `;

    }).join("");


    result.innerHTML = `

        <div class="tracking-result-card">

            <div class="d-flex justify-content-between flex-wrap gap-3">

                <div>
                    <small class="text-secondary">TRACKING ID</small>
                    <h5 class="tracking-text">
                        ${escapeHTML(parcel.id)}
                    </h5>
                </div>

                <div>
                    ${getStatusBadge(parcel.status)}
                </div>

            </div>

            <div class="tracking-meta">

                <div class="row g-3">

                    <div class="col-md-6">
                        <small class="text-secondary">Customer</small>
                        <div>${escapeHTML(parcel.customer)}</div>
                    </div>

                    <div class="col-md-6">
                        <small class="text-secondary">Destination</small>
                        <div>${escapeHTML(parcel.destination)}</div>
                    </div>

                    <div class="col-md-6">
                        <small class="text-secondary">Assigned Driver</small>
                        <div>${escapeHTML(parcel.driver)}</div>
                    </div>

                    <div class="col-md-6">
                        <small class="text-secondary">Current Status</small>
                        <div>${escapeHTML(parcel.status)}</div>
                    </div>

                </div>

            </div>

            <h5 class="mt-4">Delivery Timeline</h5>

            <div class="tracking-timeline">
                ${historyHTML}
            </div>

        </div>

    `;

}


// 10. REPORT CHART

let reportChart = null;

function renderReportChart(delivered, pending, outForDelivery, failed) {

    const canvas = document.getElementById("reportChart");

    if (!canvas || typeof Chart === "undefined") return;

    if (reportChart) {
        reportChart.destroy();
    }

    reportChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: [
                "Delivered",
                "Pending",
                "Out for Delivery",
                "Failed"
            ],

            datasets: [{

                data: [
                    delivered,
                    pending,
                    outForDelivery,
                    failed
                ],

                backgroundColor: [
                    "#16a34a",
                    "#f59e0b",
                    "#2563eb",
                    "#dc2626"
                ],

                borderWidth: 0

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });

}


// 11. DRIVER PERFORMANCE REPORT

function renderDriverPerformance() {

    const container = document.getElementById(
        "driverPerformance"
    );

    if (!container) return;

    const drivers = ["Rahim", "Karim", "Hasan"];

    const deliveredByDriver = drivers.map(driver => {

        return parcels.filter(
            p => p.driver === driver && p.status === "Delivered"
        ).length;

    });

    const maxValue = Math.max(1, ...deliveredByDriver);


    container.innerHTML = drivers.map((driver, index) => {

        const count = deliveredByDriver[index];

        const width = (count / maxValue) * 100;

        return `

            <div class="performance-item">

                <div class="performance-heading">

                    <strong>${driver}</strong>

                    <span>${count} Delivered</span>

                </div>

                <div class="performance-bar">

                    <div
                        class="performance-fill"
                        style="width:${width}%"
                    ></div>

                </div>

            </div>

        `;

    }).join("");

}


// 12. DELIVERY REPORT

function renderReports() {

    const total = parcels.length;

    const delivered = parcels.filter(
        p => p.status === "Delivered"
    ).length;

    const pending = parcels.filter(
        p => p.status === "Pending"
    ).length;

    const failed = parcels.filter(
        p => p.status === "Failed"
    ).length;

    const outForDelivery = parcels.filter(
        p => p.status === "Out for Delivery"
    ).length;


    const successRate = total === 0
        ? 0
        : (delivered / total) * 100;


    document.getElementById("reportTotal").textContent =
        total;

    document.getElementById("reportDelivered").textContent =
        delivered;

    document.getElementById("reportFailed").textContent =
        failed;

    document.getElementById("reportSuccessRate").textContent =
        successRate.toFixed(1) + "%";


    renderReportChart(
        delivered,
        pending,
        outForDelivery,
        failed
    );

    renderDriverPerformance();


    const reportTable = document.getElementById("reportTable");

    if (!reportTable) return;

    if (parcels.length === 0) {

        reportTable.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">
                    No report data available.
                </td>
            </tr>
        `;

        return;
    }


    reportTable.innerHTML = parcels.map(parcel => `

        <tr>

            <td>
                <span class="tracking-text">
                    ${escapeHTML(parcel.id)}
                </span>
            </td>

            <td>${escapeHTML(parcel.customer)}</td>

            <td>${escapeHTML(parcel.driver)}</td>

            <td>${escapeHTML(parcel.destination)}</td>

            <td>${getStatusBadge(parcel.status)}</td>

        </tr>

    `).join("");

}


// 13. PRINT REPORT

document.getElementById("printReport").addEventListener(
    "click",
    function() {

        document.querySelector('[data-page="reports"]').click();

        setTimeout(function() {
            window.print();
        }, 300);

    }
);


// 14. EXTEND DASHBOARD REFRESH

const previousRefreshDashboard = refreshDashboard;

refreshDashboard = function() {

    previousRefreshDashboard();

    renderDispatcher();

    renderDriver();

    renderReports();

};


// 15. INITIALIZE HISTORY AND REFRESH ALL MODULES

initializeParcelHistory();

refreshDashboard();
document.querySelector('[data-page="reports"]').addEventListener(
    "click",
    function() {
        setTimeout(renderReports, 100);
    }
);