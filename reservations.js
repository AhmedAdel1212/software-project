const API = "http://localhost:5000";

async function loadReservations() {
    const user = JSON.parse(localStorage.getItem("travelgoUser") || "null");
    const list = document.getElementById("reservations-list");

    if (!user) {
        list.textContent = "Please login to view your reservations.";
        return;
    }

    try {
        const response = await fetch(`${API}/reservations/user/${user.id}`);

        if (!response.ok) throw new Error("Could not load reservations");

        const reservations = await response.json();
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
        list.textContent = error.message;
    }
}

async function cancelReservation(id, card) {
    const user = JSON.parse(localStorage.getItem("travelgoUser") || "null");

    if (!user || !confirm("Are you sure you want to cancel this reservation?")) {
        return;
    }

    try {
        const response = await fetch(`${API}/reservations/${id}`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: user.id })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        card.remove();
        alert(data.message);

    } catch (error) {
        alert("Cannot connect to server.");
    }
}

loadReservations();
