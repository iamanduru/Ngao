import {
    describe,
    it,
    expect
} from "vitest";

import {
    render,
    screen
} from "@testing-library/react";

import StatusBadge from
    "../../src/components/ui/StatusBadge.jsx";


describe("StatusBadge component", () => {


    it("displays the submitted status", () => {

        render(
            <StatusBadge status="SUBMITTED" />
        );

        expect(
            screen.getByText("Submitted")
        ).toHaveClass("status-submitted");

    });


    it("displays the under review status", () => {

        render(
            <StatusBadge status="UNDER_REVIEW" />
        );

        expect(
            screen.getByText("Under Review")
        ).toHaveClass("status-under-review");

    });


    it("displays the resolved status", () => {

        render(
            <StatusBadge status="RESOLVED" />
        );

        expect(
            screen.getByText("Resolved")
        ).toHaveClass("status-resolved");

    });


    it("displays the withdrawn status", () => {

        render(
            <StatusBadge status="WITHDRAWN" />
        );

        expect(
            screen.getByText("Withdrawn")
        ).toHaveClass("status-withdrawn");

    });


    it("handles an unrecognised report status safely", () => {

        render(
            <StatusBadge status="INVALID_STATUS" />
        );

        expect(
            screen.getByText("Unknown")
        ).toHaveClass("status-unknown");

    });


});