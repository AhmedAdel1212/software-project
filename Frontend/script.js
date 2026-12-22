

const destinationInput = document.getElementById("destination");
const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");
const guestsInput = document.getElementById("guests");

// No past dates, and check-out always after check-in
checkInInput.min = todayISO();
checkOutInput.min = addDaysISO(todayISO(), 1);

checkInInput.addEventListener("change", () => {
    if (!checkInInput.value) return;
    checkOutInput.min = addDaysISO(checkInInput.value, 1);
    if (checkOutInput.value && checkOutInput.value <= checkInInput.value) {
        checkOutInput.value = addDaysISO(checkInInput.value, 1);
    }
});

document.getElementById("searchButton").addEventListener("click", () => {
    const destination = destinationInput.value.trim();
    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;
    const guests = Number(guestsInput.value) || 1;

    if (!destination) {
        alert("Please enter your destination");
        return;
    }

    if (!checkIn || !checkOut) {
        alert("Please select check-in and check-out dates");
        return;
    }

    if (checkIn < todayISO()) {
        alert("Check-in cannot be in the past");
        return;
    }

    if (checkOut <= checkIn) {
        alert("Check-out must be after check-in");
        return;
    }

    const params = new URLSearchParams({
        city: destination,
        check_in: checkIn,
        check_out: checkOut,
        guests: String(guests)
    });

    window.location.href = `hotels.html?${params.toString()}`;
});
