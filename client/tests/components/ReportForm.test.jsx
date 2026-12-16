import {
    describe,
    it,
    expect,
    vi
} from "vitest";

import {
    render,
    screen,
    waitFor
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import ReportForm from
    "../../src/components/reports/ReportForm.jsx";

import {
    reportDefaultValues
} from "../../src/schemas/reportSchema.js";


/* =========================================
   TEST DATA
========================================= */

function createValidReport(overrides = {}) {

    return {
        ...reportDefaultValues,
        title: "Suspicious recruitment message",
        category: "FAKE_JOB_OFFER",
        platform: "WHATSAPP",
        senderOrSource: "Unknown recruiter",
        suspiciousUrl: "https://example.com",
        description:
            "I received a suspicious recruitment message requesting a registration fee.",
        impactTypes: ["NO_CONFIRMED_HARM"],
        warningSigns: ["REQUESTED_PAYMENT"],
        ...overrides
    };

}


/* =========================================
   RENDERING HELPER
========================================= */

function renderReportForm(props = {}) {

    const onSave = vi.fn().mockResolvedValue(true);

    const user = userEvent.setup();

    render(
        <ReportForm
            onSave={onSave}
            initialValues={createValidReport()}
            {...props}
        />
    );

    return {
        user,
        onSave: props.onSave ?? onSave
    };

}


/* =========================================
   NAVIGATION HELPERS
========================================= */

async function clickContinue(user) {

    const button = screen.getByRole("button", {
        name: "Continue",
        exact: true
    });

    await waitFor(() => {
        expect(button).toBeEnabled();
    });

    await user.click(button);

}


async function continueStep(user, nextHeading) {

    await clickContinue(user);

    await screen.findByRole("heading", {
        name: nextHeading,
        exact: true
    });

}


async function goToImpact(user) {

    await continueStep(user, "Tell us what happened");

    await continueStep(user, "What was the impact?");

}


async function goToReview(user) {

    await goToImpact(user);

    await continueStep(user, "Review your report");

}


async function clickSave(user, name = "Submit Report") {

    const button = screen.getByRole("button", {
        name,
        exact: true
    });

    await waitFor(() => {
        expect(button).toBeEnabled();
    });

    await user.click(button);

}


/* =========================================
   GUIDED NAVIGATION — 4 TESTS
========================================= */

describe("ReportForm guided navigation", () => {

    it("starts on incident information", () => {

        renderReportForm();

        expect(
            screen.getByRole("heading", {
                name: "Incident information"
            })
        ).toBeVisible();

        expect(
            screen.getByLabelText("Report Title")
        ).toBeVisible();

        expect(
            screen.queryByRole("button", {
                name: "Submit Report"
            })
        ).not.toBeInTheDocument();

    });


    it("preserves entered information when navigating backwards", async () => {

        const { user } = renderReportForm();

        const title = screen.getByLabelText("Report Title");

        await user.clear(title);

        await user.type(
            title,
            "Updated suspicious recruitment message"
        );

        await continueStep(user, "Tell us what happened");

        await user.click(
            screen.getByRole("button", {
                name: "Back",
                exact: true
            })
        );

        expect(
            screen.getByLabelText("Report Title")
        ).toHaveValue(
            "Updated suspicious recruitment message"
        );

    });


    it("does not save before final review", async () => {

        const { user, onSave } = renderReportForm();

        await goToReview(user);

        expect(onSave).not.toHaveBeenCalled();

        expect(
            screen.getByRole("button", {
                name: "Submit Report"
            })
        ).toBeEnabled();

    });


    it("allows editing an earlier section from review", async () => {

        const { user } = renderReportForm();

        await goToReview(user);

        await user.click(
            screen.getByRole("button", {
                name: "Edit incident information"
            })
        );

        expect(
            screen.getByRole("heading", {
                name: "Incident information"
            })
        ).toBeVisible();

        expect(
            screen.getByLabelText("Report Title")
        ).toHaveValue(
            "Suspicious recruitment message"
        );

    });

});


/* =========================================
   CONDITIONAL FINANCIAL FIELDS — 3 TESTS
========================================= */

describe("ReportForm conditional fields", () => {

    it("hides financial fields when financial loss is not selected", async () => {

        const { user } = renderReportForm();

        await goToImpact(user);

        expect(
            screen.queryByLabelText("Amount Lost")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByLabelText("Currency")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByLabelText("Payment Method")
        ).not.toBeInTheDocument();

    });


    it("displays financial fields when financial loss is selected", async () => {

        const { user } = renderReportForm();

        await goToImpact(user);

        await user.click(
            screen.getByRole("checkbox", {
                name: "No confirmed harm"
            })
        );

        await user.click(
            screen.getByRole("checkbox", {
                name: "Financial loss"
            })
        );

        expect(
            screen.getByLabelText("Amount Lost")
        ).toBeVisible();

        expect(
            screen.getByLabelText("Currency")
        ).toBeVisible();

        expect(
            screen.getByLabelText("Payment Method")
        ).toBeVisible();

    });


    it("hides financial fields when financial loss is deselected", async () => {

        const { user } = renderReportForm({
            initialValues: createValidReport({
                impactTypes: ["FINANCIAL_LOSS"]
            })
        });

        await goToImpact(user);

        expect(
            screen.getByLabelText("Amount Lost")
        ).toBeVisible();

        await user.click(
            screen.getByRole("checkbox", {
                name: "Financial loss"
            })
        );

        expect(
            screen.queryByLabelText("Amount Lost")
        ).not.toBeInTheDocument();

    });

});


/* =========================================
   VALIDATION — 2 TESTS
========================================= */

describe("ReportForm validation", () => {

    it("prevents advancing when the report title is missing", async () => {

        const { user, onSave } = renderReportForm({
            initialValues: createValidReport({
                title: ""
            })
        });

        await clickContinue(user);

        expect(
            await screen.findByText(
                "Report title must contain at least 5 characters."
            )
        ).toBeVisible();

        expect(
            screen.getByRole("heading", {
                name: "Incident information"
            })
        ).toBeVisible();

        expect(onSave).not.toHaveBeenCalled();

    });


    it("prevents advancing when incident impacts conflict", async () => {

        const { user, onSave } = renderReportForm();

        await goToImpact(user);

        await user.click(
            screen.getByRole("checkbox", {
                name: "Financial loss"
            })
        );

        await clickContinue(user);

        expect(
            await screen.findByText(
                "No confirmed harm and unknown impact must be selected individually."
            )
        ).toBeVisible();

        expect(
            screen.getByRole("heading", {
                name: "What was the impact?"
            })
        ).toBeVisible();

        expect(onSave).not.toHaveBeenCalled();

    });

});


/* =========================================
   SUBMISSION — 2 TESTS
========================================= */

describe("ReportForm submission", () => {

    it("submits a valid report using the Spring Boot payload format", async () => {

        const { user, onSave } = renderReportForm();

        await goToReview(user);

        await clickSave(user);

        await waitFor(() => {
            expect(onSave).toHaveBeenCalledTimes(1);
        });

        expect(onSave).toHaveBeenCalledWith({
            title: "Suspicious recruitment message",
            description:
                "I received a suspicious recruitment message requesting a registration fee.",
            category: "FAKE_JOB_OFFER",
            platform: "WHATSAPP",
            incidentDate: null,
            senderOrSource: "Unknown recruiter",
            suspiciousUrl: "https://example.com",
            impactTypes: ["NO_CONFIRMED_HARM"],
            amountLost: null,
            currency: null,
            paymentMethod: null,
            warningSigns: ["REQUESTED_PAYMENT"]
        });

    });


    it("preserves entered information when submission fails", async () => {

        const onSave = vi.fn().mockResolvedValue(false);

        const { user } = renderReportForm({
            onSave
        });

        const title = screen.getByLabelText("Report Title");

        await user.clear(title);

        await user.type(
            title,
            "Updated suspicious message"
        );

        await goToReview(user);

        await clickSave(user);

        await waitFor(() => {

            expect(onSave).toHaveBeenCalledTimes(1);

            expect(
                screen.getByRole("button", {
                    name: "Submit Report"
                })
            ).toBeEnabled();

        });

        expect(
            screen.getByRole("heading", {
                name: "Review your report"
            })
        ).toBeVisible();

        await user.click(
            screen.getByRole("button", {
                name: "Edit incident information"
            })
        );

        expect(
            screen.getByLabelText("Report Title")
        ).toHaveValue("Updated suspicious message");

    });

});


/* =========================================
   REPORT EDITING — 1 TEST
========================================= */

describe("ReportForm editing", () => {

    it("loads an existing report and saves updated financial details", async () => {

        const { user, onSave } = renderReportForm({

            initialValues: createValidReport({
                impactTypes: ["FINANCIAL_LOSS"],
                amountLost: "5000",
                currency: "RWF",
                paymentMethod: "MOBILE_MONEY"
            }),

            submitLabel: "Save Changes",

            submittingLabel: "Saving changes...",

            resetOnSuccess: false

        });

        await goToImpact(user);

        const amountInput =
            screen.getByLabelText("Amount Lost");

        expect(amountInput).toBeVisible();

        expect(amountInput).toHaveValue("5000");

        expect(
            screen.getByLabelText("Currency")
        ).toHaveValue("RWF");

        await user.clear(amountInput);

        await user.type(amountInput, "7500");

        await continueStep(user, "Review your report");

        await clickSave(user, "Save Changes");

        await waitFor(() => {
            expect(onSave).toHaveBeenCalledTimes(1);
        });

        expect(onSave).toHaveBeenCalledWith(
            expect.objectContaining({
                impactTypes: ["FINANCIAL_LOSS"],
                amountLost: 7500,
                currency: "RWF",
                paymentMethod: "MOBILE_MONEY"
            })
        );

        await waitFor(() => {
            expect(
                screen.getByRole("button", {
                    name: "Save Changes"
                })
            ).toBeEnabled();
        });

        await user.click(
            screen.getByRole("button", {
                name: "Edit incident impact"
            })
        );

        expect(
            screen.getByLabelText("Amount Lost")
        ).toHaveValue("7500");

    });

});