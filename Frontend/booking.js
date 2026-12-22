// Owner: Ahmed Adel Eshak - Feature 3 (Booking Summary & Live Price Calculator)
//
// URL: booking.html?room_id=2&hotel_id=1&check_in=2027-01-10&check_out=2027-01-12&guests=2
//
// The price shown here is only a preview: the SERVER calculates the
// real total again when the booking is saved.

const params = new URLSearchParams(window.location.search);
const roomId = params.get("room_id");

const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");
const guestsInput = document.getElementById("guests");
const breakdown = document.getElementById("price-breakdown");
const message = document.getElementById("message");
const confirmButton = document.getElementById("confirmButton");

let room = null; // filled by loadRoomSummary()

function showMessage(text, isError) {
    message.textContent = text;
    message.className = isError ? "form-message error" : "form-message success";
}

function renderSummary() {
    const summary = document.getElementById("booking-summary");
    summary.innerHTML = "";

    summary.appendChild(createImage(
        room.image_url || room.hotel_image_url,
        room.room_type,
        PLACEHOLDER_ROOM_IMAGE,
        "summary-image"
    ));

    const details = document.createElement("div");
    details.className = "summary-details";
    details.innerHTML = `
        <p class="summary-label">You are booking</p>
        <h2>${escapeHtml(room.room_type)}</h2>
        <p><strong>${escapeHtml(room.hotel_name)}</strong></p>
        <p>📍 ${escapeHtml(room.city)}${room.address ? " - " + escapeHtml(room.address) : ""}</p>
        <p>👤 Up to ${Number(room.capacity)} guest${Number(room.capacity) === 1 ? "" : "s"}</p>
        <p>💰 ${escapeHtml(formatPrice(room.price_per_night))} per night</p>
        <p class="summary-policy">Free cancellation until the day before check-in.</p>
    `;
    summary.appendChild(details);

    document.getElementById("backLink").href = `hotel-details.html?id=${encodeURIComponent(room.hotel_id)}`;
}

// Runs every time a date or the number of guests changes
function updatePrice() {
    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;
    const guests = Number(guestsInput.value);

    confirmButton.disabled = true;

    if (!room) return;

    if (!checkIn || !checkOut) {
        breakdown.textContent = "Choose your dates to see the total price.";
        return;
    }
    if (checkIn < todayISO()) {
        breakdown.textContent = "Check-in cannot be in the past.";
        return;
    }
    if (checkOut <= checkIn) {
        breakdown.textContent = "Check-out must be after check-in.";
        return;
    }

    const nights = nightsBetween(checkIn, checkOut);
    if (nights > 30) {
        breakdown.textContent = "A single booking can be at most 30 nights.";
        return;
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > room.capacity) {
        breakdown.textContent = `This room fits 1 to ${room.capacity} guests.`;
        return;
    }

    const total = nights * Number(room.price_per_night);

    breakdown.innerHTML = `
        <div class="price-row"><span>${escapeHtml(formatDate(checkIn))} → ${escapeHtml(formatDate(checkOut))}</span></div>
        <div class="price-row">
            <span>${escapeHtml(formatPrice(room.price_per_night))} × ${nights} night${nights === 1 ? "" : "s"}</span>
            <span>${escapeHtml(formatPrice(total))}</span>
        </div>
        <div class="price-row price-total"><span>Total</span><span>${escapeHtml(formatPrice(total))}</span></div>
    `;
    confirmButton.disabled = false;
}

async function loadRoomSummary() {
    // Dates and guests carried over from the previous pages
    checkInInput.min = todayISO();
    checkOutInput.min = addDaysISO(todayISO(), 1);

    const checkIn = params.get("check_in");
    const checkOut = params.get("check_out");
    if (checkIn && checkIn >= todayISO()) checkInInput.value = checkIn;
    if (checkOut && checkOut > checkInInput.value) checkOutInput.value = checkOut;
    if (params.get("guests")) guestsInput.value = params.get("guests");

    if (!roomId) {
        document.getElementById("booking-summary").textContent = "No room selected.";
        showMessage("Please choose a room from a hotel page first.", true);
        confirmButton.disabled = true;
        return;
    }

    try {
        room = await apiFetch(`/rooms/${encodeURIComponent(roomId)}`);
        room.capacity = Number(room.capacity);
        guestsInput.max = room.capacity;
        renderSummary();
        updatePrice();
    } catch (error) {
        document.getElementById("booking-summary").textContent = error.message;
        confirmButton.disabled = true;
    }

    if (!isLoggedIn()) {
        showMessage("You need to login before booking.", true);
    }
}

async function createBooking() {
    if (!isLoggedIn()) {
        redirectToLogin();
        return;
    }

    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;
    const guests = Number(guestsInput.value);

    if (!roomId || !checkIn || !checkOut || guests < 1) {
        showMessage("Please complete all booking details.", true);
        return;
    }
    if (checkOut <= checkIn) {
        showMessage("Check-out must be after check-in.", true);
        return;
    }

    confirmButton.disabled = true;
    showMessage("Booking your room...", false);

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

        // Feature 7 (Muhammed): go to the confirmation / voucher page
        window.location.href = `confirmation.html?id=${data.reservationId}`;
    } catch (error) {
        if (error.status === 401) {
            redirectToLogin();
            return;
        }
        showMessage(error.message, true);
        confirmButton.disabled = false;
    }
}

checkInInput.addEventListener("change", () => {
    if (checkInInput.value) {
        checkOutInput.min = addDaysISO(checkInInput.value, 1);
        if (!checkOutInput.value || checkOutInput.value <= checkInInput.value) {
            checkOutInput.value = addDaysISO(checkInInput.value, 1);
        }
    }
    updatePrice();
});
checkOutInput.addEventListener("change", updatePrice);
guestsInput.addEventListener("input", updatePrice);

loadRoomSummary();
