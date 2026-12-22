// Owner: Ahmed Adel Eshak - Feature 2 (Token-Based Authentication)
// Used by login.html and register.html. Needs config.js loaded first.

// Only allow redirects to our own pages (never to another website)
function getSafeRedirect() {
    const redirect = new URLSearchParams(window.location.search).get("redirect") || "";
    return /^[a-z-]+\.html(\?.*)?$/i.test(redirect) ? redirect : "index.html";
}

function showMessage(text, isError) {
    const message = document.getElementById("message");
    message.textContent = text;
    message.className = isError ? "form-message error" : "form-message success";
}

async function registerUser() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!name || !email || !password) {
        showMessage("All fields are required", true);
        return;
    }
    if (password.length < 6) {
        showMessage("Password must be at least 6 characters", true);
        return;
    }

    try {
        const data = await apiFetch("/register", {
            method: "POST",
            body: { name, email, password }
        });
        showMessage(data.message, false);

        const redirect = new URLSearchParams(window.location.search).get("redirect");
        window.location.href = redirect
            ? `login.html?redirect=${encodeURIComponent(getSafeRedirect())}`
            : "login.html";
    } catch (error) {
        showMessage(error.message, true);
    }
}

async function loginUser() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        showMessage("Email and password are required", true);
        return;
    }

    try {
        const data = await apiFetch("/login", {
            method: "POST",
            body: { email, password }
        });

        saveSession(data.token, data.user);
        showMessage(data.message, false);
        window.location.href = getSafeRedirect();
    } catch (error) {
        showMessage(error.message, true);
    }
}

// Pressing Enter in any input submits the form
document.querySelectorAll(".auth-container input").forEach(input => {
    input.addEventListener("keydown", event => {
        if (event.key !== "Enter") return;
        if (document.getElementById("name")) registerUser();
        else loginUser();
    });
});

// Keep the ?redirect= when switching between login and register
const redirectParam = new URLSearchParams(window.location.search).get("redirect");
if (redirectParam) {
    document.querySelectorAll('a[href="register.html"], a[href="login.html"]').forEach(link => {
        link.href += `?redirect=${encodeURIComponent(redirectParam)}`;
    });
}
