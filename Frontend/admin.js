
const adminMessage = document.getElementById("admin-message");
let managedHotel = null; // hotel whose rooms / photos are open

function flash(text, isError) {
    adminMessage.textContent = text;
    adminMessage.className = isError ? "form-message error" : "form-message success";
    if (!isError) setTimeout(() => { if (adminMessage.textContent === text) adminMessage.textContent = ""; }, 4000);
}

// Small helper: <td> with text (safe)
function cell(text) {
    const td = document.createElement("td");
    td.textContent = text;
    return td;
}

function actionButton(text, onClick, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    if (className) button.className = className;
    button.onclick = onClick;
    return button;
}

/* ---------- TABS ---------- */

document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(other => other.classList.remove("active"));
        document.querySelectorAll(".admin-panel").forEach(panel => { panel.hidden = true; });
        tab.classList.add("active");
        document.getElementById(tab.dataset.panel).hidden = false;

        if (tab.dataset.panel === "panel-dashboard") loadStats();
        if (tab.dataset.panel === "panel-reservations") loadReservations();
        if (tab.dataset.panel === "panel-hotels") loadHotels();
    });
});

/* ---------- DASHBOARD ---------- */

async function loadStats() {
    const data = await apiFetch("/admin/stats");
    const t = data.totals;

    const cards = [
        ["Total revenue", formatPrice(t.revenue)],
        ["Active bookings", t.bookings],
        ["Upcoming stays", t.upcoming],
        ["Cancelled", t.cancelled],
        ["Users", t.users],
        ["Hotels", t.hotels],
        ["Rooms", t.rooms],
        ["Reviews", t.reviews]
    ];

    const statCards = document.getElementById("stat-cards");
    statCards.innerHTML = "";
    cards.forEach(([label, value]) => {
        const card = document.createElement("div");
        card.className = "stat-card";
        const number = document.createElement("p");
        number.className = "stat-value";
        number.textContent = value;
        const name = document.createElement("p");
        name.className = "stat-label";
        name.textContent = label;
        card.append(number, name);
        statCards.appendChild(card);
    });

    // Revenue by month (simple CSS bar chart)
    const chart = document.getElementById("monthly-chart");
    chart.innerHTML = "";
    if (data.monthly.length === 0) {
        chart.textContent = "No bookings in the last 6 months.";
    } else {
        const max = Math.max(...data.monthly.map(row => row.revenue), 1);
        data.monthly.forEach(row => {
            const line = document.createElement("div");
            line.className = "bar-row";
            line.innerHTML = `
                <span class="bar-label">${escapeHtml(row.month)}</span>
                <span class="bar-track"><span class="bar-fill" style="width:${(row.revenue / max) * 100}%"></span></span>
                <span class="bar-value">${escapeHtml(formatPrice(row.revenue))}</span>
            `;
            chart.appendChild(line);
        });
    }

    const cityList = document.getElementById("city-list");
    cityList.innerHTML = "";
    if (data.cities.length === 0) {
        cityList.textContent = "No bookings yet.";
    } else {
        const ol = document.createElement("ol");
        ol.className = "city-list";
        data.cities.forEach(city => {
            const li = document.createElement("li");
            li.textContent = `${city.city} - ${city.bookings} booking${city.bookings === 1 ? "" : "s"}`;
            ol.appendChild(li);
        });
        cityList.appendChild(ol);
    }

    document.getElementById("occupancy-month").textContent = `(${data.month})`;
    const tbody = document.getElementById("hotel-stats");
    tbody.innerHTML = "";
    data.hotels.forEach(hotel => {
        const row = document.createElement("tr");
        row.append(
            cell(hotel.name),
            cell(hotel.city),
            cell(hotel.rooms),
            cell(hotel.bookings),
            cell(formatPrice(hotel.revenue))
        );
        const occupancy = document.createElement("td");
        occupancy.innerHTML = `
            <span class="bar-track small"><span class="bar-fill" style="width:${Math.min(hotel.occupancy, 100)}%"></span></span>
            ${escapeHtml(hotel.occupancy)}%`;
        row.appendChild(occupancy);
        tbody.appendChild(row);
    });
}

/* ---------- RESERVATIONS ---------- */

async function loadReservations() {
    const status = document.getElementById("res-status").value;
    const q = document.getElementById("res-search").value.trim();
    const params = new URLSearchParams({ status, q });

    const tbody = document.getElementById("reservation-rows");
    tbody.innerHTML = "<tr><td colspan='8'>Loading...</td></tr>";

    const reservations = await apiFetch(`/admin/reservations?${params.toString()}`);
    tbody.innerHTML = "";

    if (reservations.length === 0) {
        tbody.innerHTML = "<tr><td colspan='8'>No reservations found.</td></tr>";
        return;
    }

    reservations.forEach(r => {
        const row = document.createElement("tr");

        const guest = document.createElement("td");
        guest.innerHTML = `${escapeHtml(r.guest_name)}<br><span class="muted">${escapeHtml(r.guest_email)}</span>`;

        const hotel = document.createElement("td");
        hotel.innerHTML = `${escapeHtml(r.hotel_name)}<br><span class="muted">${escapeHtml(r.room_type)}</span>`;

        const status = document.createElement("td");
        const pill = document.createElement("span");
        pill.className = `status-pill status-${r.status_label.toLowerCase()}`;
        pill.textContent = r.status_label;
        status.appendChild(pill);

        const actions = document.createElement("td");
        const voucher = document.createElement("a");
        voucher.href = `confirmation.html?id=${r.id}`;
        voucher.textContent = "Voucher";
        actions.appendChild(voucher);

        if (r.status_label === "Confirmed") {
            actions.appendChild(actionButton("Cancel", async () => {
                if (!confirm(`Cancel reservation ${r.confirmation_code || "#" + r.id} for ${r.guest_name}?`)) return;
                try {
                    const result = await apiFetch(`/admin/reservations/${r.id}/cancel`, { method: "PATCH" });
                    flash(result.message);
                    loadReservations();
                } catch (error) {
                    flash(error.message, true);
                }
            }, "button-danger small-button"));
        }

        row.append(
            cell(r.confirmation_code || `#${r.id}`),
            guest,
            hotel,
            cell(`${formatDate(r.check_in)} → ${formatDate(r.check_out)}`),
            cell(r.guests),
            cell(formatPrice(r.total_price)),
            status,
            actions
        );
        tbody.appendChild(row);
    });
}

document.getElementById("reservation-filters").addEventListener("submit", event => {
    event.preventDefault();
    loadReservations().catch(error => flash(error.message, true));
});
document.getElementById("res-status").addEventListener("change", () => {
    loadReservations().catch(error => flash(error.message, true));
});

/* ---------- HOTELS ---------- */

const hotelForm = document.getElementById("hotel-form");

function resetHotelForm() {
    hotelForm.reset();
    document.getElementById("hotel-id").value = "";
    document.getElementById("hotel-form-title").textContent = "Add hotel";
}

function editHotel(hotel) {
    document.getElementById("hotel-id").value = hotel.id;
    document.getElementById("hotel-name").value = hotel.name;
    document.getElementById("hotel-city").value = hotel.city;
    document.getElementById("hotel-address").value = hotel.address || "";
    document.getElementById("hotel-description").value = hotel.description || "";
    document.getElementById("hotel-image").value = hotel.image_url || "";
    document.getElementById("hotel-form-title").textContent = `Edit hotel #${hotel.id}`;
    hotelForm.scrollIntoView({ behavior: "smooth" });
}

async function loadHotels() {
    const hotels = await apiFetch("/admin/hotels");
    const tbody = document.getElementById("hotel-rows");
    tbody.innerHTML = "";

    hotels.forEach(hotel => {
        const row = document.createElement("tr");
        const name = document.createElement("td");
        name.innerHTML = `${escapeHtml(hotel.name)}<br><span class="muted">${escapeHtml(hotel.city)} · ${Number(hotel.image_count)} photo(s)</span>`;

        const actions = document.createElement("td");
        actions.className = "nowrap";
        actions.append(
            actionButton("Manage", () => openHotelManager(hotel), "small-button"),
            actionButton("Edit", () => editHotel(hotel), "small-button button-secondary"),
            actionButton("Delete", () => deleteHotel(hotel), "small-button button-danger")
        );

        row.append(cell(hotel.id), name, cell(hotel.room_count), cell(hotel.reservation_count), actions);
        tbody.appendChild(row);
    });
}

async function deleteHotel(hotel) {
    if (!confirm(`Delete "${hotel.name}" with all its rooms and photos? This cannot be undone.`)) return;
    try {
        const result = await apiFetch(`/admin/hotels/${hotel.id}`, { method: "DELETE" });
        flash(result.message);
        if (managedHotel && managedHotel.id === hotel.id) {
            document.getElementById("hotel-manage").hidden = true;
            managedHotel = null;
        }
        loadHotels();
    } catch (error) {
        flash(error.message, true);
    }
}

hotelForm.addEventListener("submit", async event => {
    event.preventDefault();
    const id = document.getElementById("hotel-id").value;
    const body = {
        name: document.getElementById("hotel-name").value,
        city: document.getElementById("hotel-city").value,
        address: document.getElementById("hotel-address").value,
        description: document.getElementById("hotel-description").value,
        image_url: document.getElementById("hotel-image").value
    };

    try {
        const result = id
            ? await apiFetch(`/admin/hotels/${id}`, { method: "PUT", body })
            : await apiFetch("/admin/hotels", { method: "POST", body });
        flash(result.message);
        resetHotelForm();
        loadHotels();
    } catch (error) {
        flash(error.message, true);
    }
});

document.getElementById("hotel-form-reset").addEventListener("click", resetHotelForm);

/* ---------- ROOMS OF ONE HOTEL ---------- */

const roomForm = document.getElementById("room-form");

function resetRoomForm() {
    roomForm.reset();
    document.getElementById("room-id").value = "";
    document.getElementById("room-submit").textContent = "Add room";
}

function openHotelManager(hotel) {
    managedHotel = hotel;
    document.getElementById("manage-hotel-name").textContent = hotel.name;
    document.getElementById("hotel-manage").hidden = false;
    resetRoomForm();
    loadRooms();
    loadImages();
    document.getElementById("hotel-manage").scrollIntoView({ behavior: "smooth" });
}

async function loadRooms() {
    const rooms = await apiFetch(`/hotels/${managedHotel.id}/rooms`);
    const tbody = document.getElementById("room-rows");
    tbody.innerHTML = "";

    if (rooms.length === 0) {
        tbody.innerHTML = "<tr><td colspan='6'>No rooms yet.</td></tr>";
        return;
    }

    rooms.forEach(room => {
        const row = document.createElement("tr");
        const actions = document.createElement("td");
        actions.className = "nowrap";
        actions.append(
            actionButton("Edit", () => {
                document.getElementById("room-id").value = room.id;
                document.getElementById("room-type").value = room.room_type;
                document.getElementById("room-price").value = room.price_per_night;
                document.getElementById("room-capacity").value = room.capacity;
                document.getElementById("room-image").value = room.image_url || "";
                document.getElementById("room-submit").textContent = `Save room #${room.id}`;
            }, "small-button button-secondary"),
            actionButton("Delete", async () => {
                if (!confirm(`Delete room "${room.room_type}"? This cannot be undone.`)) return;
                try {
                    const result = await apiFetch(`/admin/rooms/${room.id}`, { method: "DELETE" });
                    flash(result.message);
                    loadRooms();
                    loadHotels();
                } catch (error) {
                    flash(error.message, true);
                }
            }, "small-button button-danger")
        );

        row.append(
            cell(room.id),
            cell(room.room_type),
            cell(formatPrice(room.price_per_night)),
            cell(room.capacity),
            cell(room.image_url || "-"),
            actions
        );
        tbody.appendChild(row);
    });
}

roomForm.addEventListener("submit", async event => {
    event.preventDefault();
    const id = document.getElementById("room-id").value;
    const body = {
        hotel_id: managedHotel.id,
        room_type: document.getElementById("room-type").value,
        price_per_night: document.getElementById("room-price").value,
        capacity: document.getElementById("room-capacity").value,
        image_url: document.getElementById("room-image").value
    };

    try {
        const result = id
            ? await apiFetch(`/admin/rooms/${id}`, { method: "PUT", body })
            : await apiFetch("/admin/rooms", { method: "POST", body });
        flash(result.message);
        resetRoomForm();
        loadRooms();
        loadHotels();
    } catch (error) {
        flash(error.message, true);
    }
});

document.getElementById("room-form-reset").addEventListener("click", resetRoomForm);

/* ---------- GALLERY PHOTOS (Feature 8) ---------- */

async function loadImages() {
    const images = await apiFetch(`/hotels/${managedHotel.id}/images`);
    const list = document.getElementById("image-list");
    list.innerHTML = "";

    if (images.length === 0) {
        list.textContent = "No gallery photos yet.";
        return;
    }

    images.forEach(image => {
        const item = document.createElement("div");
        item.className = "admin-image";
        item.appendChild(createImage(image.image_url, image.caption, PLACEHOLDER_HOTEL_IMAGE));

        const caption = document.createElement("p");
        caption.textContent = image.caption || "(no caption)";

        item.append(caption, actionButton("Delete", async () => {
            if (!confirm("Delete this photo?")) return;
            try {
                const result = await apiFetch(`/admin/images/${image.id}`, { method: "DELETE" });
                flash(result.message);
                loadImages();
                loadHotels();
            } catch (error) {
                flash(error.message, true);
            }
        }, "small-button button-danger"));

        list.appendChild(item);
    });
}

document.getElementById("image-form").addEventListener("submit", async event => {
    event.preventDefault();
    try {
        const result = await apiFetch(`/admin/hotels/${managedHotel.id}/images`, {
            method: "POST",
            body: {
                image_url: document.getElementById("image-url").value,
                caption: document.getElementById("image-caption").value
            }
        });
        flash(result.message);
        event.target.reset();
        loadImages();
        loadHotels();
    } catch (error) {
        flash(error.message, true);
    }
});

/* ---------- START ---------- */

(async function startAdmin() {
    if (!isLoggedIn()) {
        redirectToLogin();
        return;
    }

    // Get the latest role from the server (nav.js) before deciding
    await refreshCurrentUser();

    if (!isAdmin()) {
        document.querySelector(".admin-container").innerHTML =
            "<h1>Admin Dashboard</h1><p>You do not have permission to view this page.</p>";
        return;
    }

    try {
        await loadStats();
    } catch (error) {
        if (error.status === 401) {
            redirectToLogin();
            return;
        }
        flash(error.message, true);
    }
})();
