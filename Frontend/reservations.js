// Needs config.js (login session + apiFetch)

async function loadReservations() {
    const list = document.getElementById("reservations-list");

    if (!isLoggedIn()) {
        list.textContent = "Please login to view your reservations.";
        return;
    }

    try {
        const reservations = await apiFetch("/reservations/me");
        list.innerHTML = "";

        if (reservations.length === 0) {
            list.textContent = "You have no reservations yet.";
            return;
        }

        reservations.forEach(reservation => {
            const card = document.createElement("div");
            card.className = "hotel-card";

            const title = document.createElement("h3");
            title.textContent = reservation.hotel_name;

            const room = document.createElement("p");
            room.textContent = `Room: ${reservation.room_type}`;

            const dates = document.createElement("p");
            dates.textContent =
                `Check-in: ${reservation.check_in} | Check-out: ${reservation.check_out}`;

            const guests = document.createElement("p");
            guests.textContent = `Guests: ${reservation.guests}`;

            const price = document.createElement("p");
            price.textContent = `Total: ${reservation.total_price}`;

            const status = document.createElement("p");
            status.textContent = `Status: ${reservation.status}`;

            const cancel = document.createElement("button");
            cancel.textContent = "Cancel Reservation";
            cancel.onclick = () => cancelReservation(reservation.id, card);

            card.append(title, room, dates, guests, price, status, cancel);
            list.appendChild(card);
        });

    } catch (error) {
        if (error.status === 401) {
            redirectToLogin();
            return;
        }
        list.textContent = error.message;
    }
}

async function cancelReservation(id, card) {
    if (!isLoggedIn() || !confirm("Are you sure you want to cancel this reservation?")) {
        return;
    }

    try {
        const data = await apiFetch(`/reservations/${id}`, { method: "DELETE" });
        card.remove();
        alert(data.message);
    } catch (error) {
        alert(error.message);
    }
}

loadReservations();
