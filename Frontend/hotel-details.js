

const params = new URLSearchParams(window.location.search);
const hotelId = params.get("id");

const checkInInput = document.getElementById("d-checkin");
const checkOutInput = document.getElementById("d-checkout");
const guestsInput = document.getElementById("d-guests");
const availabilityNote = document.getElementById("availability-note");

function setupDateInputs() {
    checkInInput.min = todayISO();
    checkOutInput.min = addDaysISO(todayISO(), 1);

    // Dates chosen on the home page / hotels page
    const checkIn = params.get("check_in") || params.get("checkIn");
    const checkOut = params.get("check_out") || params.get("checkOut");
    if (checkIn && checkIn >= todayISO()) checkInInput.value = checkIn;
    if (checkOut && checkOut > checkInInput.value) checkOutInput.value = checkOut;
    if (params.get("guests")) guestsInput.value = params.get("guests");

    checkInInput.addEventListener("change", () => {
        if (!checkInInput.value) return;
        checkOutInput.min = addDaysISO(checkInInput.value, 1);
        if (!checkOutInput.value || checkOutInput.value <= checkInInput.value) {
            checkOutInput.value = addDaysISO(checkInInput.value, 1);
        }
    });
}

async function loadHotelInfo() {
    const hotelInfo = document.getElementById("hotel-info");
    const hotel = await apiFetch(`/hotels/${encodeURIComponent(hotelId)}`);

    document.title = `TravelGo | ${hotel.name}`;
    hotelInfo.innerHTML = "";

    const top = document.createElement("div");
    top.className = "hotel-info-top";

    const title = document.createElement("h1");
    title.textContent = hotel.name;
    top.appendChild(title);

    if (typeof createFavoriteButton === "function") {
        const heart = createFavoriteButton(hotel.id);
        heart.classList.add("favorite-inline");
        top.appendChild(heart);
    }

    const city = document.createElement("p");
    city.textContent = `📍 ${hotel.city}${hotel.address ? " - " + hotel.address : ""}`;

    const rating = document.createElement("p");
    rating.id = "hotel-rating";
    rating.textContent = Number(hotel.rating) > 0
        ? `⭐ Rating: ${Number(hotel.rating).toFixed(1)} / 5`
        : "⭐ Not rated yet";

    const description = document.createElement("p");
    description.textContent = hotel.description || "No description available.";

    hotelInfo.append(top, city, rating, description);

    if (hotel.min_price !== null) {
        const price = document.createElement("p");
        price.className = "card-price";
        price.innerHTML = `Rooms from <strong>${escapeHtml(formatPrice(hotel.min_price))}</strong> / night`;
        hotelInfo.appendChild(price);
    }
}

function renderRoomCard(room, checkIn, checkOut, guests) {
    const card = document.createElement("div");
    card.className = "hotel-card hotel-card-with-image";

    // Feature 8 (Basel): room image
    const imageWrap = document.createElement("div");
    imageWrap.className = "card-image";
    imageWrap.appendChild(createImage(room.image_url, room.room_type, PLACEHOLDER_ROOM_IMAGE));

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    title.textContent = room.room_type;

    const capacity = document.createElement("p");
    capacity.textContent = `👤 Up to ${room.capacity} guest${room.capacity === 1 ? "" : "s"}`;

    const price = document.createElement("p");
    price.className = "card-price";
    price.innerHTML = `<strong>${escapeHtml(formatPrice(room.price_per_night))}</strong> / night`;

    body.append(title, capacity, price);

    const tooSmall = guests > room.capacity;
    const button = document.createElement("button");
    button.textContent = "Book This Room";

    const badge = document.createElement("p");
    badge.className = "badge";

    if (room.available === null) {
        badge.textContent = "Choose dates to check availability";
        badge.classList.add("badge-neutral");
    } else if (!room.available) {
        badge.textContent = "Not available for these dates";
        badge.classList.add("badge-unavailable");
        button.disabled = true;
        button.textContent = "Sold Out";
        card.classList.add("unavailable");
    } else if (tooSmall) {
        badge.textContent = `Too small for ${guests} guests`;
        badge.classList.add("badge-unavailable");
        button.disabled = true;
    } else {
        const nights = nightsBetween(checkIn, checkOut);
        badge.textContent = `Available · ${nights} night${nights === 1 ? "" : "s"} = ${formatPrice(nights * room.price_per_night)}`;
        badge.classList.add("badge-available");
    }

    body.appendChild(badge);

    button.onclick = () => {
        const bookingParams = new URLSearchParams({ room_id: room.id, hotel_id: hotelId });
        if (checkIn) bookingParams.set("check_in", checkIn);
        if (checkOut) bookingParams.set("check_out", checkOut);
        if (guests) bookingParams.set("guests", guests);
        window.location.href = `booking.html?${bookingParams.toString()}`;
    };
    body.appendChild(button);

    card.append(imageWrap, body);
    return card;
}

async function loadRooms() {
    const roomsList = document.getElementById("rooms-list");
    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;
    const guests = Number(guestsInput.value) || 1;

    const query = checkIn && checkOut
        ? `?check_in=${checkIn}&check_out=${checkOut}`
        : "";

    roomsList.textContent = "Loading rooms...";

    try {
        const rooms = await apiFetch(`/hotels/${encodeURIComponent(hotelId)}/rooms${query}`);
        roomsList.innerHTML = "";

        if (rooms.length === 0) {
            roomsList.textContent = "No rooms available.";
            availabilityNote.textContent = "";
            return;
        }

        if (query) {
            const free = rooms.filter(room => room.available && room.capacity >= guests).length;
            availabilityNote.textContent =
                `${free} of ${rooms.length} rooms available from ${formatDate(checkIn)} to ${formatDate(checkOut)}`;
        } else {
            availabilityNote.textContent = "Pick your dates above to see which rooms are free.";
        }

        rooms.forEach(room => roomsList.appendChild(renderRoomCard(room, checkIn, checkOut, guests)));
    } catch (error) {
        roomsList.textContent = error.message;
    }
}

document.getElementById("availability-form").addEventListener("submit", event => {
    event.preventDefault();

    if (checkOutInput.value <= checkInInput.value) {
        alert("Check-out must be after check-in");
        return;
    }

    // Keep the dates in the URL so a refresh keeps them
    const newParams = new URLSearchParams({
        id: hotelId,
        check_in: checkInInput.value,
        check_out: checkOutInput.value,
        guests: guestsInput.value || "1"
    });
    history.replaceState(null, "", `hotel-details.html?${newParams.toString()}`);

    loadRooms();
});

async function loadHotelDetails() {
    const hotelInfo = document.getElementById("hotel-info");
    const roomsList = document.getElementById("rooms-list");

    if (!hotelId) {
        hotelInfo.textContent = "Hotel ID is missing.";
        roomsList.textContent = "";
        return;
    }

    setupDateInputs();

    try {
        if (typeof loadFavoriteIds === "function") await loadFavoriteIds();
        await loadHotelInfo();
    } catch (error) {
        hotelInfo.textContent = error.message;
        roomsList.textContent = "Please try again later.";
        return;
    }

    loadRooms();
    if (typeof loadGallery === "function") loadGallery(hotelId);
    if (typeof loadReviews === "function") loadReviews(hotelId);
}

loadHotelDetails();
