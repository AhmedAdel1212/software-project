const API = "http://localhost:5000";
async function registerUser() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");

    try {
        const response = await fetch(`${API}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        message.textContent = data.message;

        if (response.ok) {
            window.location.href = "login.html";
        }
    } catch (error) {
        message.textContent = "Cannot connect to server.";
    }
}

async function loginUser() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");

    try {
        const response = await fetch(`${API}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        message.textContent = data.message;

        if (response.ok) {
            localStorage.setItem("travelgoUser", JSON.stringify(data.user));
            window.location.href = "index.html";
        }
    } catch (error) {
        message.textContent = "Cannot connect to server.";
    }
}
