// Owner: Muhammed Majdi Bdair - Feature 4 (Booking History) + Feature 6 (Write Review)
//
// Uses: GET /reservations/me, PATCH /reservations/:id/cancel, POST /reviews
// Links to: confirmation.html?id=... (Mahmoud, Feature 7)

const list = document.getElementById("reservations-list");

let allReservations = [];
let currentSection = "upcoming";

const EMPTY_TEXT = {
    upcoming: "You have no upcoming reservations. Find your next stay on the Hotels page!",
    past: "No past stays yet.",
    cancelled: "You have no cancelled reservations."
};

function renderReservationCard(reservation) {
    const card = document.createElement("div");
    card.className = `hotel-card reservation-card section-${reservation.section}`;

    const title = document.createElement("h3");
    title.textContent = reservation.hotel_name;

    const status = document.createElement("span");
    status.className = `status-pill status-${reservation.status_label.toLowerCase().replace(/\s+/g, "-")}`;
    status.textContent = reservation.status_label;

    const room = document.createElement("p");
    room.textContent = `🛏️ ${reservation.room_type} · ${reservation.city}`;

    const dates = document.createElement("p");
    dates.textContent =
        `📅 ${formatDate(reservation.check_in)} → ${formatDate(reservation.check_out)} (${reservation.nights} night${reservation.nights === 1 ? "" : "s"})`;

    const guests = document.createElement("p");
    guests.textContent = `👤 Guests: ${reservation.guests}`;

    const price = document.createElement("p");
    price.className = "card-price";
    price.textContent = `Total: ${formatPrice(reservation.total_price)}`;

    const code = document.createElement("p");
    code.className = "confirmation-code-small";
    code.textContent = reservation.confirmation_code ? `Code: ${reservation.confirmation_code}` : "";

    card.append(title, status, room, dates, guests, price, code);

    if (reservation.cancelled_at) {
        const cancelledAt = document.createElement("p");
        cancelledAt.className = "muted";
        cancelledAt.textContent = `Cancelled on ${formatDate(reservation.cancelled_at)}`;
        card.appendChild(cancelledAt);
    }

    if (reservation.review_rating) {
        const reviewed = document.createElement("p");
        reviewed.className = "rating";
        reviewed.textContent = `Your review: ${starText(reservation.review_rating)}`;
        card.appendChild(reviewed);
    }

    const actions = document.createElement("div");
    actions.className = "card-actions";

    // Feature 7 (Mahmoud): voucher
    const voucher = document.createElement("a");
    voucher.className = "button-link";
    voucher.href = `confirmation.html?id=${reservation.id}`;
    voucher.textContent = "View Voucher";
    actions.appendChild(voucher);

    if (reservation.can_cancel) {
        const cancel = document.createElement("button");
        cancel.className = "button-danger";
        cancel.textContent = "Cancel Reservation";
        cancel.onclick = () => cancelReservation(reservation.id);
        actions.appendChild(cancel);
    }

    if (reservation.can_review) {
        const review = document.createElement("button");
        review.textContent = "Write a Review";
        review.onclick = () => openReviewForm(reservation);
        actions.appendChild(review);
    }

    card.appendChild(actions);
    return card;
}

function renderSection() {
    const items = allReservations.filter(reservation => reservation.section === currentSection);

    // Upcoming: soonest first. Past / cancelled: most recent first.
    if (currentSection === "upcoming") {
        items.sort((a, b) => a.check_in.localeCompare(b.check_in));
    }

    list.innerHTML = "";

    if (items.length === 0) {
        list.textContent = EMPTY_TEXT[currentSection];
        return;
    }

    items.forEach(reservation => list.appendChild(renderReservationCard(reservation)));
}

function updateCounts() {
    ["upcoming", "past", "cancelled"].forEach(section => {
        document.getElementById(`count-${section}`).textContent =
            allReservations.filter(reservation => reservation.section === section).length;
    });
}

async function loadReservations() {
    if (!isLoggedIn()) {
        list.innerHTML = 'Please <a href="login.html?redirect=reservations.html">login</a> to view your reservations.';
        return;
    }

    try {
        allReservations = await apiFetch("/reservations/me");
        updateCounts();
        renderSection();
    } catch (error) {
        if (error.status === 401) {
            redirectToLogin();
            return;
        }
        list.textContent = error.message;
    }
}

async function cancelReservation(id) {
    if (!confirm("Are you sure you want to cancel this reservation?")) {
        return;
    }

    try {
        const data = await apiFetch(`/reservations/${id}/cancel`, { method: "PATCH" });
        alert(data.message);
        await loadReservations();
    } catch (error) {
        alert(error.message);
    }
}

/* ---------- TABS ---------- */

document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(other => other.classList.remove("active"));
        tab.classList.add("active");
        currentSection = tab.dataset.section;
        renderSection();
    });
});

/* ---------- REVIEW FORM (Feature 6) ---------- */

const modal = document.getElementById("review-modal");
const reviewForm = document.getElementById("review-form");
const reviewMessage = document.getElementById("review-message");
const starButtons = document.querySelectorAll("#star-picker button");

let reviewReservationId = null;
let selectedRating = 0;

function showStars(value) {
    starButtons.forEach(button => {
        button.classList.toggle("selected", Number(button.dataset.value) <= value);
    });
}

starButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedRating = Number(button.dataset.value);
        showStars(selectedRating);
    });
    button.addEventListener("mouseenter", () => showStars(Number(button.dataset.value)));
    button.addEventListener("mouseleave", () => showStars(selectedRating));
});

function openReviewForm(reservation) {
    reviewReservationId = reservation.id;
    selectedRating = 0;
    showStars(0);
    document.getElementById("review-comment").value = "";
    document.getElementById("review-hotel-name").textContent =
        `${reservation.hotel_name} · ${formatDate(reservation.check_in)} → ${formatDate(reservation.check_out)}`;
    reviewMessage.textContent = "";
    modal.hidden = false;
}

function closeReviewForm() {
    modal.hidden = true;
}

document.getElementById("review-cancel").addEventListener("click", closeReviewForm);
modal.addEventListener("click", event => {
    if (event.target === modal) closeReviewForm();
});

reviewForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (selectedRating < 1) {
        reviewMessage.textContent = "Please choose 1 to 5 stars.";
        reviewMessage.className = "form-message error";
        return;
    }

    try {
        const data = await apiFetch("/reviews", {
            method: "POST",
            body: {
                reservation_id: reviewReservationId,
                rating: selectedRating,
                comment: document.getElementById("review-comment").value
            }
        });
        closeReviewForm();
        alert(data.message);
        await loadReservations();
    } catch (error) {
        reviewMessage.textContent = error.message;
        reviewMessage.className = "form-message error";
    }
});

loadReservations();
