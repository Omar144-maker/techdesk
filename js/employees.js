
const $ = id => document.getElementById(id);

let currentEmployee = null;
let myTickets = [];

async function initialize() {

    try {

        currentEmployee =
            await TechDeskRoles.requireRole([
                "employee"
            ]);

        if (!currentEmployee) return;

        const name =
            currentEmployee.full_name
            || currentEmployee.email.split("@")[0];

        $("welcome").textContent =
            "Welcome back, " + name + "!";

        $("userEmail").textContent =
            currentEmployee.email;

        $("loading").hidden = true;
        $("workspace").hidden = false;

        await loadMyTickets();

    } catch (error) {

        $("loading").hidden = false;

        $("loading").textContent =
            "Unable to load workspace: "
            + error.message;

    }

}

async function loadMyTickets() {

    $("notice").textContent =
        "Loading your support requests...";

    try {

        let records = [];
        let offset = 0;
        const pageSize = 500;

        while (true) {

            const { data, error } =
                await supabaseClient
                    .from("tickets")
                    .select(
                        "id, subject, priority, status, created_at"
                    )
                    .eq("created_by", currentEmployee.id)
                    .order("created_at", {
                        ascending: false
                    })
                    .order("id", {
                        ascending: false
                    })
                    .range(
                        offset,
                        offset + pageSize - 1
                    );

            if (error) throw error;

            records.push(...data);

            if (data.length < pageSize) break;

            offset += pageSize;

        }

        myTickets = records;

        updateStatistics();
        renderTickets();

        $("notice").textContent =
            "Your support requests are up to date.";

    } catch (error) {

        $("notice").textContent =
            "Unable to retrieve tickets: "
            + error.message;

        ["total", "open", "progress", "resolved"]
            .forEach(id => {
                $(id).textContent = "—";
            });

        $("ticketList").replaceChildren();

    }

}

function updateStatistics() {

    $("total").textContent =
        myTickets.length;

    $("open").textContent =
        myTickets.filter(
            t => t.status === "Open"
        ).length;

    $("progress").textContent =
        myTickets.filter(
            t => t.status === "In Progress"
        ).length;

    $("resolved").textContent =
        myTickets.filter(
            t => ["Resolved", "Closed"]
                .includes(t.status)
        ).length;

}

function renderTickets() {

    const list = $("ticketList");

    list.replaceChildren();

    const recent = myTickets.slice(0, 5);

    if (!recent.length) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.textContent =
            "You have not submitted any support tickets.";

        row.appendChild(cell);
        list.appendChild(row);

        return;

    }

    recent.forEach(ticket => {

        const row = document.createElement("tr");

        const values = [

            "TD-" + String(ticket.id).padStart(4, "0"),

            ticket.subject,

            ticket.priority,

            ticket.status,

            new Date(ticket.created_at)
                .toLocaleDateString()

        ];

        values.forEach((value, index) => {

            const cell = document.createElement("td");

            if (index === 3) {

                const badge =
                    document.createElement("span");

                badge.className =
                    "badge " +
                    value.toLowerCase()
                        .replaceAll(" ", "-");

                badge.textContent = value;

                cell.appendChild(badge);

            } else {

                cell.textContent = value;

            }

            row.appendChild(cell);

        });

        list.appendChild(row);

    });

}

$("menu").addEventListener("click", () => {

    $("sidebar").classList.toggle("open");

});

document.querySelectorAll("[data-pending]")
    .forEach(element => {

        element.addEventListener("click", event => {

            event.preventDefault();

            $("notice").textContent =
                "This feature is coming soon.";

        });

    });

$("logout").addEventListener("click", async () => {

    const { error } =
        await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    location.replace("index.html");

});

window.addEventListener("pageshow", event => {

    if (event.persisted) initialize();

});

initialize();
