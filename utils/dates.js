// Owner: Ahmed Adel Eshak - Feature 3 (date helpers, also used by Features 1, 4 and 10)
//
// All dates in TravelGo are plain "YYYY-MM-DD" strings.
// Comparing two such strings with < or > works correctly.

// true if text is a real calendar date in the form YYYY-MM-DD
function isValidDate(text) {
    if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;

    const [year, month, day] = text.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
}

// Today's date on the server, as YYYY-MM-DD (local time)
function todayString() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

// Number of nights between two YYYY-MM-DD dates
function nightsBetween(checkIn, checkOut) {
    const start = Date.parse(checkIn + "T00:00:00Z");
    const end = Date.parse(checkOut + "T00:00:00Z");
    return Math.round((end - start) / (24 * 60 * 60 * 1000));
}

// Checks a check-in / check-out pair. Returns an error message, or null if OK.
function validateStayDates(checkIn, checkOut, { allowPast = false } = {}) {
    if (!isValidDate(checkIn) || !isValidDate(checkOut)) {
        return "Please choose valid check-in and check-out dates";
    }
    if (checkOut <= checkIn) {
        return "Check-out must be after check-in";
    }
    if (!allowPast && checkIn < todayString()) {
        return "Check-in date cannot be in the past";
    }
    if (nightsBetween(checkIn, checkOut) > 30) {
        return "A single booking can be at most 30 nights";
    }
    return null;
}

module.exports = { isValidDate, todayString, nightsBetween, validateStayDates };
