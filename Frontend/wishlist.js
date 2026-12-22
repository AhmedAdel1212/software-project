
const wishlist = document.getElementById("wishlist");

function showEmptyWishlist() {
    wishlist.innerHTML =
        'Your wishlist is empty. Tap the ♡ on any hotel to save it. <a href="hotels.html">Browse hotels</a>';
}

function renderWishlistCard(hotel) {
    const card = document.createElement("div");
    card.className = "hotel-card hotel-card-with-image";

    const imageWrap = document.createElement("div");
    imageWrap.className = "card-image";
    imageWrap.appendChild(createImage(hotel.image_url, hotel.name, PLACEHOLDER_HOTEL_IMAGE));

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    title.textContent = hotel.name;

    const city = document.createElement("p");
    city.textContent = `📍 ${hotel.city}`;

    const rating = document.createElement("p");
    rating.className = "rating";
    rating.textContent = Number(hotel.rating) > 0
        ? `${starText(hotel.rating)} ${Number(hotel.rating).toFixed(1)}`
        : "Not rated yet";

    const price = document.createElement("p");
    price.className = "card-price";
    price.textContent = hotel.min_price !== null
        ? `From ${formatPrice(hotel.min_price)} / night`
        : "No rooms listed yet";

    const saved = document.createElement("p");
    saved.className = "muted";
    saved.textContent = `Saved on ${formatDate(hotel.saved_at)}`;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const view = document.createElement("a");
    view.className = "button-link";
    view.href = `hotel-details.html?id=${hotel.id}`;
    view.textContent = "View Hotel";

    const remove = document.createElement("button");
    remove.className = "button-secondary";
    remove.textContent = "Remove";
    remove.onclick = async () => {
        try {
            await apiFetch(`/favorites/${hotel.id}`, { method: "DELETE" });
            card.remove();
            if (!wishlist.querySelector(".hotel-card")) showEmptyWishlist();
        } catch (error) {
            alert(error.message);
        }
    };

    actions.append(view, remove);
    body.append(title, city, rating, price, saved, actions);
    card.append(imageWrap, body);
    return card;
}

async function loadWishlist() {
    if (!isLoggedIn()) {
        redirectToLogin();
        return;
    }

    try {
        const hotels = await apiFetch("/favorites");
        wishlist.innerHTML = "";

        if (hotels.length === 0) {
            showEmptyWishlist();
            return;
        }

        hotels.forEach(hotel => wishlist.appendChild(renderWishlistCard(hotel)));
    } catch (error) {
        if (error.status === 401) {
            redirectToLogin();
            return;
        }
        wishlist.textContent = error.message;
    }
}

loadWishlist();
