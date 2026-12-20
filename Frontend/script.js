
// TravelGo Home Page

const searchButton = document.querySelector(".search-box button");

searchButton.addEventListener("click", () => {
    const destination = document.querySelector(
        '.search-field input[type="text"]'
    ).value.trim();

    const checkIn = document.querySelector(
        '.search-field input[type="date"]'
    );

    const checkOut = document.querySelectorAll(
        '.search-field input[type="date"]'
    )[1];

    if (!destination) {
        alert("Please enter your destination");
        return;
    }

    if (!checkIn.value || !checkOut.value) {
        alert("Please select check-in and check-out dates");
        return;
    }

    if (checkOut.value <= checkIn.value) {
        alert("Check-out must be after check-in");
        return;
    }

    window.location.href =
        `hotels.html?city=${encodeURIComponent(destination)}&checkIn=${checkIn.value}&checkOut=${checkOut.value}`;
});

