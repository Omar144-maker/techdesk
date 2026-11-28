
const password = document.getElementById("password");
const toggle = document.getElementById("togglePassword");
const message = document.getElementById("message");
const form = document.getElementById("loginForm");
const siteURL = "https://omar144-maker.github.io/techdesk/";

function showMessage(text, error = false) {
    message.textContent = text;
    message.style.color = error ? "#dc2626" : "#059669";
}

// Show or hide password
toggle.addEventListener("click", () => {
    const hidden = password.type === "password";
    password.type = hidden ? "text" : "password";
    toggle.textContent = hidden ? "Hide" : "Show";
});

// User login
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    showMessage("Signing in...");

    const { data, error } =
        await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password.value
        });

    if (error) {
        showMessage(error.message, true);
        return;
    }

    showMessage("Login successful!");

    window.location.href = "dashboard.html";
});

// Account registration
document.getElementById("signupLink")
    .addEventListener("click", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();

        if (!form.reportValidity()) return;

        if (password.value.length < 8) {
            showMessage(
                "Use a password with at least 8 characters.",
                true
            );
            return;
        }

        showMessage("Creating your account...");

        const { data, error } =
            await supabaseClient.auth.signUp({
                email: email,
                password: password.value,
                options: {
                    emailRedirectTo: siteURL
                }
            });

        if (error) {
            showMessage(error.message, true);
            return;
        }

        showMessage(
            "Registration submitted. Check your email for a verification link."
        );
    });

// Password recovery
document.getElementById("forgotPassword")
    .addEventListener("click", async (event) => {
        event.preventDefault();

        showMessage(
            "Password recovery will be available in the next update."
        );
    });

