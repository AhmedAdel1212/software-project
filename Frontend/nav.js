// Owner: Ahmed Adel Eshak - Feature 2 (Smart Navbar + Logout)
//
// Every page has an empty <header id="site-header"></header>.
// This file fills it with the same navbar everywhere, depending on
// whether the visitor is logged in, and whether they are an admin.

function renderNavbar() {
    const header = document.getElementById("site-header");
    if (!header) return;

    // Old logins (before Feature 2) saved a user but no token: log them out
    if (getCurrentUser() && !getToken()) clearSession();

    const user = getCurrentUser();
    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    const links = [
        { href: "index.html", text: "Home" },
        { href: "hotels.html", text: "Hotels" }
    ];

    if (user) {
        links.push({ href: "reservations.html", text: "My Reservations" });
        links.push({ href: "wishlist.html", text: "Wishlist" });
    }
    if (user && user.role === "admin") {
        links.push({ href: "admin.html", text: "Admin" });
    }

    const nav = document.createElement("nav");
    nav.className = "navbar";

    const logo = document.createElement("h2");
    logo.className = "logo";
    logo.innerHTML = '<a href="index.html">Travel<span>Go</span></a>';

    const list = document.createElement("ul");
    list.className = "nav-links";
    links.forEach(link => {
        const item = document.createElement("li");
        const a = document.createElement("a");
        a.href = link.href;
        a.textContent = link.text;
        if (link.href === currentPage) a.className = "active";
        item.appendChild(a);
        list.appendChild(item);
    });

    const buttons = document.createElement("div");
    buttons.className = "nav-buttons";

    if (user) {
        const greeting = document.createElement("span");
        greeting.className = "nav-user";
        greeting.textContent = `Hi, ${user.name.split(" ")[0]}`;

        const logout = document.createElement("button");
        logout.className = "logout";
        logout.type = "button";
        logout.textContent = "Logout";
        logout.onclick = () => {
            clearSession();
            window.location.href = "index.html";
        };

        buttons.append(greeting, logout);
    } else {
        buttons.innerHTML = `
            <a href="login.html" class="login">Login</a>
            <a href="register.html" class="register">Sign Up</a>
        `;
    }

    nav.append(logo, list, buttons);
    header.innerHTML = "";
    header.appendChild(nav);
}

// Ask the server who is logged in, so a changed role (e.g. made admin)
// or an expired login shows up without logging out and in again.
async function refreshCurrentUser() {
    if (!getToken()) return;

    const before = JSON.stringify(getCurrentUser());
    try {
        const data = await apiFetch("/me");
        localStorage.setItem("travelgoUser", JSON.stringify(data.user));
    } catch (error) {
        // apiFetch already logged out if the token is invalid (401)
    }
    if (JSON.stringify(getCurrentUser()) !== before) renderNavbar();
}

renderNavbar();
refreshCurrentUser();
