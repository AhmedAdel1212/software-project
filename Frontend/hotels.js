
const API_URL = "http://localhost:5000";

const hotelsList = document.getElementById("hotels-list");

async function loadHotels() {
    try {
        const params = new URLSearchParams(window.location.search);
        const city = params.get("city");

        const endpoint = city
            ? `/hotels/search?q=${encodeURIComponent(city)}`
            : "/hotels";

        const response = await fetch(API_URL + endpoint);

        if (!response.ok) {
            throw new Error("Failed to load hotels");
        }

        const hotels = await response.json();

        hotelsList.innerHTML = "";

        if (hotels.length === 0) {
            hotelsList.innerHTML = "<p>No hotels found.</p>";
            return;
        }

        hotels.forEach(hotel => {
            const card = document.createElement("div");
            card.className = "hotel-card";

            const title = document.createElement("h3");
            title.textContent = hotel.name;

            const location = document.createElement("p");
            location.textContent = hotel.city;

            const rating = document.createElement("p");
            rating.textContent = `Rating: ${hotel.rating || "Not rated"}`;

            const description = document.createElement("p");
            description.textContent = hotel.description || "";

            const button = document.createElement("button");
            button.textContent = "View Details";
            button.onclick = () => {
                window.location.href = `hotel-details.html?id=${hotel.id}`;
            };

            card.append(title, location, rating, description, button);
            hotelsList.appendChild(card);
        });

    } catch (error) {
        hotelsList.innerHTML = "<p>Could not load hotels. Please try again.</p>";
        console.error(error);
    }
}

loadHotels();
