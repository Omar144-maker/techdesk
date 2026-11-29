
const notice = document.getElementById('notice');

// Verify user authentication
async function initialize() {
    try {
        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error || !data.user) {
            location.replace('./');
            return;
        }

        document.getElementById('userEmail').textContent =
            data.user.email;

        document.getElementById('content').hidden = false;

    } catch (error) {
        document.getElementById('userEmail').textContent =
            'Unable to verify session. Refresh to retry.';
    }
}

// Logout functionality
document.getElementById('logout')
    .addEventListener('click', async () => {
        try {
            const { error } =
                await supabaseClient.auth.signOut();

            if (error) throw error;

            location.replace('./');

        } catch (error) {
            alert(error.message);
        }
    });

// Mobile sidebar navigation
document.getElementById('menu')
    .addEventListener('click', () => {
        document.getElementById('sidebar')
            .classList.toggle('open');
    });

// Ticket search functionality
document.getElementById('search')
    .addEventListener('input', event => {

        const query = event.target.value.toLowerCase();

        document.querySelectorAll('#tickets tr')
            .forEach(row => {
                row.hidden =
                    !row.textContent.toLowerCase()
                        .includes(query);
            });
    });

// Pending application modules
document.querySelectorAll('[data-pending], #newTicket')
    .forEach(element => {
        element.addEventListener('click', event => {
            event.preventDefault();

            notice.textContent =
                'This module is coming in the next development phase. Demo data only.';
        });
    });

// Initialize dashboard
initialize();
