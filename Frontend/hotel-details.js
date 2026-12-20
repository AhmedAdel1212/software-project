const API = API_URL; // from config.js

const params = new URLSearchParams(window.location.search);
const hotelId = params.get("id");

async function loadHotelDetails() {
    const hotelInfo = document.getElementById("hotel-info");
    const roomsList = document.getElementById("rooms-list");

    if (!hotelId) {
        hotelInfo.textContent = "Hotel ID is missing.";
        return;
    }

    try {
        const hotelResponse = await fetch(`${API}/hotels/${hotelId}`);
        if (!hotelResponse.ok) throw new Error("Hotel not found");

        const hotel = await hotelResponse.json();

        hotelInfo.innerHTML = `
            <h1>${hotel.name}</h1>
            <p>📍 ${hotel.city}</p>
            <p>⭐ Rating: ${hotel.rating || "Not rated"}</p>
            <p>${hotel.description || "No description available."}</p>
            <p>${hotel.address || ""}</p>
        `;

        const roomsResponse = await fetch(`${API}/hotels/${hotelId}/rooms`);
        if (!roomsResponse.ok) throw new Error("Could not load rooms");

        const rooms = await roomsResponse.json();
        roomsList.innerHTML = "";

        if (rooms.length === 0) {
            roomsList.textContent = "No rooms available.";
            return;
        }

        rooms.forEach(room => {
            const card = document.createElement("div");
            card.className = "hotel-card";

            card.innerHTML = `
                <h3>${room.room_type}</h3>
                <p>Capacity: ${room.capacity} guests</p>
                <p>Price per night: ${room.price_per_night}</p>
                <button onclick="bookRoom(${room.id})">Book This Room</button>
            `;

            roomsList.appendChild(card);
        });

    } catch (error) {
        hotelInfo.textContent = error.message;
        roomsList.textContent = "Please try again later.";
    }
}

function bookRoom(roomId) {
    window.location.href =
        `booking.html?room_id=${roomId}&hotel_id=${hotelId}`;
}

loadHotelDetails();
