
const loginForm =
    document.getElementById("loginForm");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const message =
    document.getElementById("message");

const signupLink =
    document.getElementById("signupLink");

const forgotPassword =
    document.getElementById("forgotPassword");

const togglePassword =
    document.getElementById("togglePassword");

let busy = false;

function showMessage(text, error = false) {

    message.textContent = text;

    message.style.color =
        error ? "#dc2626" : "#059669";

}

async function redirectUser() {

    await TechDeskRoles.redirectToDashboard();

}

// User login

loginForm.addEventListener("submit", async event => {

    event.preventDefault();

    if (busy) return;

    busy = true;

    showMessage("Signing in...");

    try {

        const { error } =
            await supabaseClient.auth.signInWithPassword({

                email: emailInput.value.trim(),

                password: passwordInput.value

            });

        if (error) throw error;

        showMessage("Login successful. Redirecting...");

        await redirectUser();

    } catch (error) {

        showMessage(error.message, true);

    } finally {

        busy = false;

    }

});

// Account registration

signupLink.addEventListener("click", async event => {

    event.preventDefault();

    if (busy) return;

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || password.length < 6) {

        showMessage(
            "Enter a valid email and a password of at least 6 characters.",
            true
        );

        return;

    }

    const fullName = prompt("Enter your full name:");

    if (!fullName || !fullName.trim()) return;

    if (fullName.trim().length > 150) {

        showMessage("Name is too long.", true);
        return;

    }

    busy = true;

    showMessage("Creating your account...");

    try {

        const { data, error } =
            await supabaseClient.auth.signUp({

                email: email,

                password: password,

                options: {

                    emailRedirectTo:
                        new URL("./", location.href).href,

                    data: {
                        full_name: fullName.trim()
                    }

                }

            });

        if (error) throw error;

        if (data.session) {

            await redirectUser();

        } else {

            showMessage(
                "Check your email to confirm your registration."
            );

        }

    } catch (error) {

        showMessage(error.message, true);

    } finally {

        busy = false;

    }

});

// Password visibility

togglePassword.addEventListener("click", event => {

    event.preventDefault();

    passwordInput.type =
        passwordInput.type === "password"
        ? "text"
        : "password";

});

// Password recovery placeholder

forgotPassword.addEventListener("click", event => {

    event.preventDefault();

    showMessage(
        "Password recovery is coming soon. Contact your administrator."
    );

});

// Redirect existing authenticated users

async function checkSession() {

    try {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        if (data.session) {
            await redirectUser();
        }

    } catch (error) {

        showMessage(error.message, true);

    }

}

checkSession();
