// Unit tests for utils/dates.js (no database needed)
const test = require("node:test");
const assert = require("node:assert/strict");
const { isValidDate, todayString, nightsBetween, validateStayDates } = require("../../utils/dates");

function addDays(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

test("isValidDate accepts real YYYY-MM-DD dates", () => {
    assert.equal(isValidDate("2027-01-15"), true);
    assert.equal(isValidDate("2028-02-29"), true); // leap year
});

test("isValidDate rejects wrong formats and impossible dates", () => {
    assert.equal(isValidDate("2027-02-30"), false);
    assert.equal(isValidDate("2027-13-01"), false);
    assert.equal(isValidDate("15-01-2027"), false);
    assert.equal(isValidDate("2027-1-5"), false);
    assert.equal(isValidDate(""), false);
    assert.equal(isValidDate(null), false);
    assert.equal(isValidDate(20270115), false);
});

test("todayString returns today's date as YYYY-MM-DD", () => {
    assert.match(todayString(), /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(todayString(), addDays(0));
});

test("nightsBetween counts the nights of a stay", () => {
    assert.equal(nightsBetween("2027-01-10", "2027-01-13"), 3);
    assert.equal(nightsBetween("2027-01-31", "2027-02-01"), 1);
    assert.equal(nightsBetween("2027-12-30", "2028-01-02"), 3);
});

test("validateStayDates accepts a valid future stay", () => {
    assert.equal(validateStayDates(addDays(10), addDays(12)), null);
});

test("validateStayDates rejects check-out on or before check-in", () => {
    assert.equal(validateStayDates(addDays(10), addDays(10)), "Check-out must be after check-in");
    assert.equal(validateStayDates(addDays(10), addDays(8)), "Check-out must be after check-in");
});

test("validateStayDates rejects past check-in unless allowed", () => {
    assert.equal(validateStayDates(addDays(-5), addDays(-2)), "Check-in date cannot be in the past");
    assert.equal(validateStayDates(addDays(-5), addDays(-2), { allowPast: true }), null);
});

test("validateStayDates rejects stays longer than 30 nights", () => {
    assert.equal(validateStayDates(addDays(5), addDays(36)), "A single booking can be at most 30 nights");
    assert.equal(validateStayDates(addDays(5), addDays(35)), null);
});

test("validateStayDates rejects invalid dates", () => {
    assert.equal(validateStayDates("abc", addDays(3)), "Please choose valid check-in and check-out dates");
});
