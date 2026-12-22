

const hotelsList = document.getElementById("hotels-list");
const resultsCount = document.getElementById("results-count");
const form = document.getElementById("filters");

// URL parameter  ->  input id
const FILTER_FIELDS = {
    city: "f-city",
    check_in: "f-checkin",
    check_out: "f-checkout",
    guests: "f-guests",
    min_price: "f-min",
    max_price: "f-max",
    min_rating: "f-rating",
    sort: "f-sort"
};

function readFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    // Old links used checkIn / checkOut
    if (!params.get("check_in") && params.get("checkIn")) params.set("check_in", params.get("checkIn"));
    if (!params.get("check_out") && params.get("checkOut")) params.set("check_out", params.get("checkOut"));
    return params;
}

function fillForm(params) {
    Object.entries(FILTER_FIELDS).forEach(([name, inputId]) => {
        const value = params.get(name);
        if (value !== null) document.getElementById(inputId).value = value;
    });
}

function readForm() {
    const params = new URLSearchParams();
    Object.entries(FILTER_FIELDS).forEach(([name, inputId]) => {
        const value = document.getElementById(inputId).value.trim();
        if (value !== "" && !(name === "sort" && value === "recommended")) {
            params.set(name, value);
        }
    });
    return params;
}

// Link to the details page that keeps the chosen dates and guests
function detailsLink(hotelId, params) {
    const keep = new URLSearchParams({ id: hotelId });
    ["check_in", "check_out", "guests"].forEach(name => {
        if (params.get(name)) keep.set(name, params.get(name));
    });
    return `hotel-details.html?${keep.toString()}`;
}

function renderHotelCard(hotel, params) {
    const card = document.createElement("div");
    card.className = "hotel-card hotel-card-with-image";

    // Feature 8 (Basel): cover image
    const imageWrap = document.createElement("div");
    imageWrap.className = "card-image";
    imageWrap.appendChild(createImage(hotel.image_url, hotel.name, PLACEHOLDER_HOTEL_IMAGE));

    // Feature 9 (Mahmoud): save to wishlist
    if (typeof createFavoriteButton === "function") {
        imageWrap.appendChild(createFavoriteButton(hotel.id));
    }

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    title.textContent = hotel.name;

    const location = document.createElement("p");
    location.textContent = `📍 ${hotel.city}`;

    const rating = document.createElement("p");
    rating.className = "rating";
    rating.textContent = Number(hotel.rating) > 0
        ? `${starText(hotel.rating)} ${Number(hotel.rating).toFixed(1)}`
        : "Not rated yet";

    const description = document.createElement("p");
    description.textContent = hotel.description || "";

    const price = document.createElement("p");
    price.className = "card-price";
    if (hotel.min_price !== null) {
        price.innerHTML = `From <strong>${escapeHtml(formatPrice(hotel.min_price))}</strong> / night`;
    } else {
        price.textContent = "No rooms listed yet";
    }

    body.append(title, location, rating, description, price);

    if (params.get("check_in") && hotel.min_price !== null) {
        const free = document.createElement("p");
        free.className = "badge badge-available";
        free.textContent = `${hotel.room_count} room${hotel.room_count === 1 ? "" : "s"} available for your dates`;
        body.appendChild(free);
    }

    const button = document.createElement("button");
    button.textContent = "View Details";
    button.onclick = () => {
        window.location.href = detailsLink(hotel.id, params);
    };
    body.appendChild(button);

    card.append(imageWrap, body);
    return card;
}

async function loadHotels() {
    const params = readFiltersFromUrl();
    fillForm(params);

    // Translate the URL into the API's parameter names
    const apiParams = new URLSearchParams(params);
    if (apiParams.get("city")) {
        apiParams.set("q", apiParams.get("city"));
        apiParams.delete("city");
    }

    hotelsList.innerHTML = "<p>Loading hotels...</p>";
    resultsCount.textContent = "";

    try {
        if (typeof loadFavoriteIds === "function") await loadFavoriteIds();

        const hotels = await apiFetch(`/hotels?${apiParams.toString()}`);
        hotelsList.innerHTML = "";

        if (hotels.length === 0) {
            hotelsList.innerHTML = "<p>No hotels match your search. Try changing the filters.</p>";
            return;
        }

        resultsCount.textContent = `${hotels.length} hotel${hotels.length === 1 ? "" : "s"} found`;
        hotels.forEach(hotel => hotelsList.appendChild(renderHotelCard(hotel, params)));
    } catch (error) {
        hotelsList.innerHTML = "";
        const message = document.createElement("p");
        message.textContent = `Could not load hotels: ${error.message}`;
        hotelsList.appendChild(message);
    }
}

// Date inputs: no past dates, check-out after check-in
const checkInInput = document.getElementById("f-checkin");
const checkOutInput = document.getElementById("f-checkout");
checkInInput.min = todayISO();
checkOutInput.min = addDaysISO(todayISO(), 1);
checkInInput.addEventListener("change", () => {
    if (!checkInInput.value) return;
    checkOutInput.min = addDaysISO(checkInInput.value, 1);
    if (checkOutInput.value && checkOutInput.value <= checkInInput.value) {
        checkOutInput.value = addDaysISO(checkInInput.value, 1);
    }
});

form.addEventListener("submit", event => {
    event.preventDefault();

    const params = readForm();
    if (Boolean(params.get("check_in")) !== Boolean(params.get("check_out"))) {
        alert("Please choose both check-in and check-out dates, or neither.");
        return;
    }

    history.pushState(null, "", `hotels.html?${params.toString()}`);
    loadHotels();
});

// Changing the sort applies immediately
document.getElementById("f-sort").addEventListener("change", () => form.requestSubmit());

document.getElementById("clear-filters").addEventListener("click", () => {
    form.reset();
    history.pushState(null, "", "hotels.html");
    loadHotels();
});

window.addEventListener("popstate", () => {
    form.reset();
    loadHotels();
});

loadHotels();
