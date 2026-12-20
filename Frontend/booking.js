// Needs config.js (login session + apiFetch)

async function createBooking() {
    const params = new URLSearchParams(window.location.search);
    const roomId = params.get("room_id");

    const checkIn = document.getElementById("checkIn").value;
    const checkOut = document.getElementById("checkOut").value;
    const guests = Number(document.getElementById("guests").value);
    const message = document.getElementById("message");

    if (!isLoggedIn()) {
        redirectToLogin();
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
        const data = await apiFetch("/reservations", {
            method: "POST",
            body: {
                room_id: Number(roomId),
                check_in: checkIn,
                check_out: checkOut,
                guests: guests
            }
        });

        message.textContent = `Booking successful! Total price: ${data.totalPrice}`;
    } catch (error) {
        if (error.status === 401) {
            redirectToLogin();
            return;
        }
        message.textContent = error.message;
    }
}
