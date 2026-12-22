

async function loadVoucher() {
    const box = document.getElementById("voucher");
    const id = new URLSearchParams(window.location.search).get("id");

    if (!id) {
        box.textContent = "No reservation selected.";
        return;
    }
    if (!isLoggedIn()) {
        redirectToLogin();
        return;
    }

    let v;
    try {
        v = await apiFetch(`/reservations/${encodeURIComponent(id)}/voucher`);
    } catch (error) {
        if (error.status === 401) {
            redirectToLogin();
            return;
        }
        box.textContent = error.message;
        return;
    }

    const isCancelled = v.status_label === "Cancelled";
    const nights = Number(v.nights);

    box.classList.toggle("voucher-cancelled", isCancelled);
    box.innerHTML = `
        <div class="voucher-header">
            <div>
                <h2 class="logo">Travel<span>Go</span></h2>
                <p class="muted">Booking voucher</p>
            </div>
            <div class="voucher-code-box">
                <p class="muted">Confirmation code</p>
                <p class="voucher-code">${escapeHtml(v.confirmation_code || "-")}</p>
            </div>
        </div>

        <p class="voucher-status status-pill status-${escapeHtml(v.status_label.toLowerCase())}">
            ${escapeHtml(v.status_label)}
        </p>

        ${isCancelled ? "" : `<h1 class="voucher-title">Your booking is confirmed! 🎉</h1>`}

        <section class="voucher-grid">
            <div>
                <h3>Hotel</h3>
                <p><strong>${escapeHtml(v.hotel_name)}</strong></p>
                <p>${escapeHtml(v.address || "")}</p>
                <p>${escapeHtml(v.city)}</p>
            </div>
            <div>
                <h3>Guest</h3>
                <p><strong>${escapeHtml(v.guest_name)}</strong></p>
                <p>${escapeHtml(v.guest_email)}</p>
                <p>${Number(v.guests)} guest${Number(v.guests) === 1 ? "" : "s"}</p>
            </div>
            <div>
                <h3>Check-in</h3>
                <p><strong>${escapeHtml(formatDate(v.check_in))}</strong></p>
                <p class="muted">from 14:00</p>
            </div>
            <div>
                <h3>Check-out</h3>
                <p><strong>${escapeHtml(formatDate(v.check_out))}</strong></p>
                <p class="muted">until 12:00</p>
            </div>
        </section>

        <table class="voucher-table">
            <tr><th>Room</th><td>${escapeHtml(v.room_type)} (up to ${Number(v.capacity)} guests)</td></tr>
            <tr><th>Price per night</th><td>${escapeHtml(formatPrice(v.price_per_night))}</td></tr>
            <tr><th>Nights</th><td>${nights}</td></tr>
            <tr class="voucher-total"><th>Total</th><td>${escapeHtml(formatPrice(v.total_price))}</td></tr>
        </table>

        <p class="muted voucher-footer">
            Booked on ${escapeHtml(formatDate(v.created_at))}
            ${v.cancelled_at ? ` · Cancelled on ${escapeHtml(formatDate(v.cancelled_at))}` : ""}
            · Reservation #${Number(v.id)}<br>
            Please show this voucher and a valid ID at check-in.
            Free cancellation until the day before check-in.
        </p>
    `;

    document.title = `TravelGo | Booking ${v.confirmation_code || ""}`;
}

loadVoucher();
