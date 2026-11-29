
const notice = document.getElementById("notice");

let allTickets = [];

// Verify authentication
async function initialize() {
    try {
        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error || !data.user) {
            location.replace("./");
            return;
        }

        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("role")
                .eq("id", data.user.id)
                .single();

        if (profileError) throw profileError;
        
if (profile.role === "employee") {

    location.replace("employee.html");

    return;

}

if (!["admin", "technician"].includes(profile.role)) {

    throw new Error("Access denied.");

}

if (profile.role === "technician") {

    const employeesLink =
        document.querySelector('a[href="users.html"]');

    if (employeesLink) {
        employeesLink.hidden = true;
        employeesLink.style.display = "none";
    }

}


        document.getElementById("userEmail").textContent =
            data.user.email + " | " + profile.role;

        await loadDashboard();

        document.getElementById("content").hidden = false;

    } catch (error) {
        document.getElementById("userEmail").textContent =
            "Error: " + error.message;
    }
}

// Retrieve actual tickets
async function loadDashboard() {
    notice.textContent = "Loading ticket information...";

    try {
        let records = [];
        const pageSize = 500;
        let offset = 0;

        while (true) {
            const { data, error } = await supabaseClient
                .from("tickets")
                .select("id, subject, category, priority, status, created_at")
                .order("created_at", { ascending: false })
                .order("id", { ascending: false })
                .range(offset, offset + pageSize - 1);

            if (error) throw error;

            records.push(...data);

            if (data.length < pageSize) break;

            offset += pageSize;
        }

        allTickets = records;

        updateStatistics();
        updateChart();
        renderRecentTickets();

        notice.textContent =
            "Live workspace · Showing your permitted support tickets.";

    } catch (error) {
        notice.textContent =
            "Unable to load tickets: " + error.message;

        document.querySelectorAll(".stats strong")
            .forEach(el => el.textContent = "—");

        document.querySelector(".donut strong")
            .textContent = "—";

        document.querySelector(".donut")
            .style.background = "#e2e8f0";

        document.querySelectorAll(".chart i")
            .forEach(el => el.style.setProperty("--h", "0%"));

        document.getElementById("tickets").replaceChildren();
    }
}

// Update dashboard statistics
function updateStatistics() {
    const total = allTickets.length;

    const open = allTickets.filter(
        t => t.status === "Open"
    ).length;

    const progress = allTickets.filter(
        t => t.status === "In Progress"
    ).length;

    const resolved = allTickets.filter(
        t => ["Resolved", "Closed"].includes(t.status)
    ).length;

    const values = [total, open, progress, resolved];

    document.querySelectorAll(".stats strong")
        .forEach((element, index) => {
            element.textContent = values[index];
        });

    const resolutionRate = total
        ? Math.round(resolved / total * 100)
        : 0;

    document.querySelector(".donut strong")
        .textContent = resolutionRate + "%";

    const resolvedEnd = total
        ? resolved / total * 100
        : 0;

    const openEnd = total
        ? (resolved + open) / total * 100
        : 0;

    document.querySelector(".donut").style.background =
        total
        ? `conic-gradient(
            #10b981 0% ${resolvedEnd}%,
            #f59e0b ${resolvedEnd}% ${openEnd}%,
            #2563eb ${openEnd}% 100%
          )`
        : "#e2e8f0";
}

// Update seven-day ticket activity
function updateChart() {
    const days = [];

    for (let i = 6; i >= 0; i--) {
        const start = new Date();

        start.setDate(start.getDate() - i);
        start.setHours(0, 0, 0, 0);

        const end = new Date(start);
        end.setDate(end.getDate() + 1);

        const count = allTickets.filter(ticket => {
            const created = new Date(ticket.created_at);
            return created >= start && created < end;
        }).length;

        days.push({
            label: start.toLocaleDateString(
                "en", { weekday: "short" }
            ),
            count: count
        });
    }

    const maximum = Math.max(
        1, ...days.map(day => day.count)
    );

    const chart = document.querySelector(".chart");

    chart.replaceChildren();

    chart.setAttribute(
        "aria-label",
        days.map(d => d.label + ": " + d.count).join(", ")
    );

    days.forEach(day => {
        const container = document.createElement("div");
        const bar = document.createElement("i");
        const label = document.createElement("small");

        bar.style.setProperty(
            "--h",
            (day.count / maximum * 100) + "%"
        );

        bar.title = day.count + " ticket(s)";
        label.textContent = day.label;

        container.append(bar, label);
        chart.appendChild(container);
    });
}

// Display actual recent tickets
function renderRecentTickets() {
    const table = document.getElementById("tickets");

    const search = document.getElementById("search")
        .value.toLowerCase();

    table.replaceChildren();

    const filtered = allTickets.filter(ticket => {
        return [
            "TD-" + String(ticket.id).padStart(4, "0"),
            ticket.subject,
            ticket.category,
            ticket.priority,
            ticket.status
        ].join(" ").toLowerCase().includes(search);
    });

    const recent = filtered.slice(0, 10);

    if (!recent.length) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No tickets found.";

        row.appendChild(cell);
        table.appendChild(row);
        return;
    }

    recent.forEach(ticket => {
        const row = document.createElement("tr");

        const values = [
            "TD-" + String(ticket.id).padStart(4, "0"),
            ticket.subject,
            ticket.category,
            ticket.priority
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const badge = document.createElement("b");

        const colors = {
            "Open": "amber",
            "In Progress": "blue",
            "Resolved": "green",
            "Closed": "green"
        };

        badge.className =
            "pill " + (colors[ticket.status] || "");

        badge.textContent = ticket.status;

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        table.appendChild(row);
    });
}

// Ticket search
document.getElementById("search")
    .addEventListener("input", renderRecentTickets);

// New ticket button
document.getElementById("newTicket")
    .addEventListener("click", () => {
        location.href = "tickets.html";
    });

// Sidebar navigation
document.querySelectorAll("[data-pending]")
    .forEach(element => {
        element.addEventListener("click", event => {
            if (element.getAttribute("href") === "tickets.html") {
                return;
            }

            event.preventDefault();

            notice.textContent =
                "This module is coming soon.";
        });
    });

// Mobile navigation
document.getElementById("menu")
    .addEventListener("click", () => {
        document.getElementById("sidebar")
            .classList.toggle("open");
    });

// Logout
document.getElementById("logout")
    .addEventListener("click", async () => {
        const { error } =
            await supabaseClient.auth.signOut();

        if (error) {
            alert(error.message);
            return;
        }

        location.replace("./");
    });

// Remove sample data labels
document.querySelectorAll(".panels article > p")[0]
    .textContent = "Support requests over the last seven days";

document.querySelectorAll(".panels article > p")[1]
    .textContent = "Actual ticket distribution";

document.querySelector(".tablehead p")
    .textContent = "Latest support requests";

// Refresh when returning to the dashboard
window.addEventListener("pageshow", event => {
    if (event.persisted) initialize();
});

// Start application
initialize();
