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
   REPORT FORM RENDERING HELPER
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
   CONDITIONAL FINANCIAL INFORMATION
========================================= */

describe("ReportForm conditional fields", () => {

    it("hides financial fields when financial loss is not selected", () => {

        renderReportForm();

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

        ).toBeInTheDocument();

        expect(

            screen.getByLabelText("Currency")

        ).toBeInTheDocument();

        expect(

            screen.getByLabelText("Payment Method")

        ).toBeInTheDocument();

    });


    it("hides financial fields when financial loss is deselected", async () => {

        const { user } = renderReportForm({

            initialValues: createValidReport({
                impactTypes: ["FINANCIAL_LOSS"]
            })

        });

        expect(

            screen.getByLabelText("Amount Lost")

        ).toBeInTheDocument();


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
   FORM VALIDATION
========================================= */

describe("ReportForm validation", () => {

    it("prevents submission when the report title is missing", async () => {

        const { user, onSave } = renderReportForm({

            initialValues: createValidReport({
                title: ""
            })

        });

        await user.click(

            screen.getByRole("button", {
                name: "Submit Report"
            })

        );

        expect(

            await screen.findByText(
                "Report title must contain at least 5 characters."
            )

        ).toBeInTheDocument();

        expect(onSave).not.toHaveBeenCalled();

    });


    it("prevents submission when incident impacts conflict", async () => {

        const { user, onSave } = renderReportForm();

        await user.click(

            screen.getByRole("checkbox", {
                name: "Financial loss"
            })

        );

        await user.click(

            screen.getByRole("button", {
                name: "Submit Report"
            })

        );

        expect(

            await screen.findByText(
                "No confirmed harm and unknown impact must be selected individually."
            )

        ).toBeInTheDocument();

        expect(onSave).not.toHaveBeenCalled();

    });

});


/* =========================================
   REPORT SUBMISSION
========================================= */

describe("ReportForm submission", () => {

    it("submits a valid report using the Spring Boot payload format", async () => {

        const { user, onSave } = renderReportForm();

        await user.click(

            screen.getByRole("button", {
                name: "Submit Report"
            })

        );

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

        const titleInput = screen.getByLabelText(
            "Report Title"
        );

        await user.clear(titleInput);

        await user.type(
            titleInput,
            "Updated suspicious message"
        );

        await user.click(

            screen.getByRole("button", {
                name: "Submit Report"
            })

        );

        await waitFor(() => {

            expect(onSave).toHaveBeenCalledTimes(1);

            expect(

                screen.getByRole("button", {
                    name: "Submit Report"
                })

            ).toBeEnabled();

        });

        expect(titleInput).toHaveValue(
            "Updated suspicious message"
        );

    });

});


/* =========================================
   REPORT EDITING
========================================= */

describe("ReportForm editing", () => {

    it("loads existing report information and submits updated financial details", async () => {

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


        const amountInput = screen.getByLabelText(
            "Amount Lost"
        );

        expect(amountInput).toHaveValue("5000");

        expect(

            screen.getByLabelText("Currency")

        ).toHaveValue("RWF");


        await user.clear(amountInput);

        await user.type(amountInput, "7500");


        await user.click(

            screen.getByRole("button", {
                name: "Save Changes"
            })

        );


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

        expect(amountInput).toHaveValue("7500");

    });

});