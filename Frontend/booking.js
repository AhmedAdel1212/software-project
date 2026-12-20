
const API = "http://localhost:5000";

async function createBooking() {
    const user = JSON.parse(localStorage.getItem("travelgoUser") || "null");
    const params = new URLSearchParams(window.location.search);
    const roomId = params.get("room_id");

    const checkIn = document.getElementById("checkIn").value;
    const checkOut = document.getElementById("checkOut").value;
    const guests = Number(document.getElementById("guests").value);
    const message = document.getElementById("message");

    if (!user) {
        message.textContent = "Please login before booking.";
        return;
    }

    if (!roomId || !checkIn || !checkOut || guests < 1) {
        message.textContent = "Please complete all booking details.";
        return;
    }

    if (checkOut <= checkIn) {
        message.textContent = "Check-out must be after check-in.";
        return;
    }

    try {
        const response = await fetch(`${API}/reservations`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: user.id,
                room_id: Number(roomId),
                check_in: checkIn,
                check_out: checkOut,
                guests: guests
            })
        });

        const data = await response.json();
        message.textContent = data.message;

        if (response.ok) {
            message.textContent =
                `Booking successful! Total price: ${data.totalPrice}`;
        }
    } catch (error) {
        message.textContent = "Cannot connect to server.";
    }
}
