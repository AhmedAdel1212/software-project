
let favoriteIds = new Set();

async function loadFavoriteIds() {
    if (!isLoggedIn()) {
        favoriteIds = new Set();
        return;
    }
    try {
        const ids = await apiFetch("/favorites/ids");
        favoriteIds = new Set(ids);
    } catch (error) {
        favoriteIds = new Set(); // the page still works without hearts
    }
}

function paintFavoriteButton(button, saved) {
    button.classList.toggle("saved", saved);
    button.textContent = saved ? "♥" : "♡";
    button.title = saved ? "Remove from wishlist" : "Save to wishlist";
    button.setAttribute("aria-pressed", String(saved));
}

function createFavoriteButton(hotelId) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "favorite-button";
    button.setAttribute("aria-label", "Save to wishlist");
    paintFavoriteButton(button, favoriteIds.has(hotelId));

    button.addEventListener("click", async event => {
        event.stopPropagation();

        if (!isLoggedIn()) {
            redirectToLogin();
            return;
        }

        const saved = favoriteIds.has(hotelId);
        button.disabled = true;

        try {
            if (saved) {
                await apiFetch(`/favorites/${hotelId}`, { method: "DELETE" });
                favoriteIds.delete(hotelId);
            } else {
                await apiFetch("/favorites", { method: "POST", body: { hotel_id: hotelId } });
                favoriteIds.add(hotelId);
            }
            paintFavoriteButton(button, !saved);
        } catch (error) {
            if (error.status === 401) {
                redirectToLogin();
                return;
            }
            alert(error.message);
        } finally {
            button.disabled = false;
        }
    });

    return button;
}
