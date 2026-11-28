
const password = document.getElementById("password");
const toggle = document.getElementById("togglePassword");
const message = document.getElementById("message");

toggle.addEventListener("click", () => {
    const hidden = password.type === "password";
    password.type = hidden ? "text" : "password";
    toggle.textContent = hidden ? "Hide" : "Show";
});

document.getElementById("loginForm")
    .addEventListener("submit", (event) => {
        event.preventDefault();

        message.textContent =
            "Login interface is ready. Authentication will be connected in the next development phase.";
    });

document.getElementById("forgotPassword")
    .addEventListener("click", (event) => {
        event.preventDefault();

        message.textContent =
            "Password recovery is not yet configured.";
    });

