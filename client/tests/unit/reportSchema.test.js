import {
    describe,
    it,
    expect
} from "vitest";

import {
    reportSchema,
    reportDefaultValues,
    toReportPayload
} from "../../src/schemas/reportSchema.js";


/* =========================================
   TEST DATA FACTORY
========================================= */

function createValidReport(overrides = {}) {

    return {
        ...reportDefaultValues,

        title: "Suspicious bank verification message",

        category: "PHISHING",

        platform: "EMAIL",

        senderOrSource: "Unknown sender",

        suspiciousUrl: "https://example.com",

        description:
            "I received a suspicious email requesting account verification.",

        impactTypes: ["NO_CONFIRMED_HARM"],

        warningSigns: ["SUSPICIOUS_LINK"],

        ...overrides
    };

}


/* =========================================
   REPORT VALIDATION
   14 TESTS
========================================= */

describe("Report validation schema", () => {

    it("accepts a valid scam report", () => {

        const result = reportSchema.safeParse(
            createValidReport()
        );

        expect(result.success).toBe(true);

    });


    it("rejects a short report title", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                title: "Test"
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects a short description", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                description: "Scam"
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects an invalid scam category", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                category: "INVALID_CATEGORY"
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects an invalid platform", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                platform: "INVALID_PLATFORM"
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects JavaScript URLs", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                suspiciousUrl: "javascript:alert(1)"
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects URLs containing embedded credentials", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                suspiciousUrl:
                    "https://username:password@example.com"
            })
        );

        expect(result.success).toBe(false);

    });


    it("accepts a report without a suspicious URL", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                suspiciousUrl: ""
            })
        );

        expect(result.success).toBe(true);

    });


    it("rejects future incident dates", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                incidentDate: "2099-12-31"
            })
        );

        expect(result.success).toBe(false);

    });


    it("requires at least one incident impact", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                impactTypes: []
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects conflicting incident impacts", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                impactTypes: [
                    "NO_CONFIRMED_HARM",
                    "FINANCIAL_LOSS"
                ]
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects unknown impact combined with confirmed harm", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                impactTypes: [
                    "UNKNOWN",
                    "ACCOUNT_COMPROMISE"
                ]
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects descriptions containing an apparent OTP", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                description:
                    "The suspicious message requested my OTP: 123456."
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects descriptions containing an apparent password", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                description:
                    "The message contained password: ExamplePassword123"
            })
        );

        expect(result.success).toBe(false);

    });

});


/* =========================================
   FINANCIAL LOSS VALIDATION
   7 TESTS
========================================= */

describe("Financial loss validation", () => {

    it("accepts valid financial loss information", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                impactTypes: ["FINANCIAL_LOSS"],
                amountLost: "50000.50",
                currency: "RWF",
                paymentMethod: "MOBILE_MONEY"
            })
        );

        expect(result.success).toBe(true);

    });


    it.each([
        "-500",
        "0",
        "500.123"
    ])("rejects invalid financial amount: %s", (amountLost) => {

        const result = reportSchema.safeParse(
            createValidReport({
                impactTypes: ["FINANCIAL_LOSS"],
                amountLost,
                currency: "RWF"
            })
        );

        expect(result.success).toBe(false);

    });


    it("requires currency when an amount is provided", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                impactTypes: ["FINANCIAL_LOSS"],
                amountLost: "500",
                currency: ""
            })
        );

        expect(result.success).toBe(false);

    });


    it("allows financial loss with an unknown amount", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                impactTypes: ["FINANCIAL_LOSS"],
                amountLost: "",
                currency: ""
            })
        );

        expect(result.success).toBe(true);

    });


    it("rejects incorrectly formatted currency codes", () => {

        const result = reportSchema.safeParse(
            createValidReport({
                impactTypes: ["FINANCIAL_LOSS"],
                amountLost: "500",
                currency: "INVALID"
            })
        );

        expect(result.success).toBe(false);

    });

});


/* =========================================
   API PAYLOAD PREPARATION
   4 TESTS
========================================= */

describe("Report API payload", () => {

    it("converts financial amounts into numbers", () => {

        const report = reportSchema.parse(
            createValidReport({
                impactTypes: ["FINANCIAL_LOSS"],
                amountLost: "50000.50",
                currency: "rwf",
                paymentMethod: "MOBILE_MONEY"
            })
        );

        const payload = toReportPayload(report);

        expect(payload.amountLost).toBe(50000.50);

        expect(payload.currency).toBe("RWF");

    });


    it("converts empty optional fields into null", () => {

        const report = reportSchema.parse(
            createValidReport({
                senderOrSource: "",
                suspiciousUrl: "",
                incidentDate: ""
            })
        );

        const payload = toReportPayload(report);

        expect(payload.senderOrSource).toBeNull();

        expect(payload.suspiciousUrl).toBeNull();

        expect(payload.incidentDate).toBeNull();

    });


    it("removes irrelevant financial information", () => {

        const report = reportSchema.parse(
            createValidReport({
                impactTypes: ["NO_CONFIRMED_HARM"],
                amountLost: "5000",
                currency: "RWF",
                paymentMethod: "MOBILE_MONEY"
            })
        );

        const payload = toReportPayload(report);

        expect(payload.amountLost).toBeNull();

        expect(payload.currency).toBeNull();

        expect(payload.paymentMethod).toBeNull();

    });


    it("excludes server-controlled fields", () => {

        const report = createValidReport({
            reporterId: "untrusted-reporter-id",
            status: "RESOLVED",
            assessmentOutcome: "NOT_SUSPICIOUS",
            financialLossOccurred: true
        });

        const payload = toReportPayload(report);

        expect(payload).not.toHaveProperty("reporterId");

        expect(payload).not.toHaveProperty("status");

        expect(payload).not.toHaveProperty("assessmentOutcome");

        expect(payload).not.toHaveProperty("financialLossOccurred");

    });

});