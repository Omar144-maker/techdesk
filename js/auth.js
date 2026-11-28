
const password = document.getElementById("password");
const toggle = document.getElementById("togglePassword");
const message = document.getElementById("message");
const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");

const siteURL = "https://omar144-maker.github.io/techdesk/";

function showMessage(text, error = false) {
    message.textContent = text;
    message.style.color = error ? "#dc2626" : "#059669";
}

// Show and hide password
toggle.addEventListener("click", () => {
    const hidden = password.type === "password";
    password.type = hidden ? "text" : "password";
    toggle.textContent = hidden ? "Hide" : "Show";
});

// Login
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    showMessage("Signing in...");

    try {
        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: emailInput.value.trim(),
                password: password.value
            });

        if (error) throw error;

        showMessage("Login successful!");
        window.location.href = "dashboard.html";

    } catch (error) {
        showMessage(error.message, true);
    }
});

// Create account
document.getElementById("signupLink")
    .addEventListener("click", async (event) => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        if (password.value.length < 8) {
            showMessage(
                "Password must contain at least 8 characters.",
                true
            );
            return;
        }

        showMessage("Creating your account...");

        try {
            const { data, error } =
                await supabaseClient.auth.signUp({
                    email: emailInput.value.trim(),
                    password: password.value,
                    options: {
                        emailRedirectTo: siteURL
                    }
                });

            if (error) throw error;

            showMessage(
                "Registration submitted! Check your email for a verification link."
            );

        } catch (error) {
            showMessage(error.message, true);
        }
    });

// Forgot password
document.getElementById("forgotPassword")
    .addEventListener("click", (event) => {
        event.preventDefault();

        showMessage(
            "Password recovery will be available in the next update."
        );
    });
