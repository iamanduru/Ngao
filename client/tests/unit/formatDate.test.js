import {
    describe,
    it,
    expect
} from "vitest";

import {
    formatDate
} from "../../src/utils/formatDate.js";


describe("Date formatting utility", () => {


    it("handles a missing date", () => {

        expect(
            formatDate(null)
        ).toBe("Not available");

    });


    it("handles an undefined date", () => {

        expect(
            formatDate(undefined)
        ).toBe("Not available");

    });


    it("handles an empty date", () => {

        expect(
            formatDate("")
        ).toBe("Not available");

    });


    it("handles an invalid date", () => {

        expect(
            formatDate("invalid-date")
        ).toBe("Invalid date");

    });


    it("formats a valid timestamp", () => {

        const timestamp = "2026-12-15T10:30:00";

        const expected = new Intl.DateTimeFormat(
            "en",
            {
                dateStyle: "medium",
                timeStyle: "short"
            }
        ).format(new Date(timestamp));

        expect(
            formatDate(timestamp)
        ).toBe(expected);

    });


});