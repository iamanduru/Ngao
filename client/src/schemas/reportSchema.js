import { z } from "zod";


/* =========================================
   SCAM CATEGORIES
========================================= */

export const scamCategories = {

    PHISHING: "Phishing",

    FAKE_JOB_OFFER: "Fake Job Offer",

    IMPERSONATION: "Impersonation",

    PAYMENT_SCAM: "Payment Scam",

    PRIZE_GIVEAWAY_SCAM: "Prize / Giveaway Scam",

    INVESTMENT_SCAM: "Investment Scam",

    FAKE_ONLINE_STORE: "Fake Online Store",

    ACCOUNT_TAKEOVER_ATTEMPT: "Account Takeover Attempt",

    OTHER: "Other"

};


/* =========================================
   COMMUNICATION PLATFORMS
========================================= */

export const platforms = {

    WHATSAPP: "WhatsApp",

    EMAIL: "Email",

    SMS: "SMS",

    FACEBOOK: "Facebook",

    INSTAGRAM: "Instagram",

    TELEGRAM: "Telegram",

    WEBSITE: "Website",

    PHONE_CALL: "Phone Call",

    OTHER: "Other"

};


/* =========================================
   INCIDENT IMPACT TYPES
========================================= */

export const impactTypes = {

    NO_CONFIRMED_HARM: "No confirmed harm",

    FINANCIAL_LOSS: "Financial loss",

    CREDENTIAL_EXPOSURE: "Credential exposure",

    ACCOUNT_COMPROMISE: "Account compromise",

    IDENTITY_DATA_EXPOSURE: "Identity or personal data exposure",

    MALWARE_OR_DEVICE_COMPROMISE: "Malware or device compromise",

    BUSINESS_DISRUPTION: "Business disruption",

    REPUTATIONAL_HARM: "Reputational harm",

    UNKNOWN: "Impact is currently unknown",

    OTHER: "Other impact"

};


/* =========================================
   PAYMENT METHODS
========================================= */

export const paymentMethods = {

    MOBILE_MONEY: "Mobile Money",

    BANK_TRANSFER: "Bank Transfer",

    CARD: "Debit or Credit Card",

    DIGITAL_WALLET: "Digital Wallet",

    CRYPTOCURRENCY: "Cryptocurrency",

    CASH: "Cash",

    OTHER: "Other"

};


/* =========================================
   WARNING SIGNS
========================================= */

export const warningSigns = {

    REQUESTED_CREDENTIALS:
        "Asked for passwords, PINs or login credentials",

    REQUESTED_PAYMENT:
        "Requested money or payment",

    URGENT_LANGUAGE:
        "Used urgent or threatening language",

    SUSPICIOUS_LINK:
        "Included a suspicious or unfamiliar link",

    IMPERSONATION:
        "Impersonated a trusted person or organisation",

    TOO_GOOD_TO_BE_TRUE:
        "Made an unusually attractive offer",

    OFF_PLATFORM_PAYMENT:
        "Requested payment outside a trusted platform",

    PRESSURE_TO_ACT:
        "Pressured me to act immediately",

    OTHER:
        "Other suspicious behaviour"

};


/* =========================================
   DEFAULT FORM VALUES
========================================= */

export const reportDefaultValues = {

    title: "",

    category: "",

    platform: "",

    incidentDate: "",

    senderOrSource: "",

    suspiciousUrl: "",

    description: "",

    impactTypes: [],

    amountLost: "",

    currency: "",

    paymentMethod: "",

    warningSigns: []

};


/* =========================================
   LOCAL DATE
========================================= */

export function getTodayDate() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(
        now.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        now.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


/* =========================================
   URL VALIDATION
========================================= */

function isSafeReportedUrl(value) {

    if (!value) {

        return true;

    }

    try {

        if (
            !/^https?:\/\//i.test(value) ||
            /[\s\\]/.test(value)
        ) {

            return false;

        }

        const parsedUrl = new URL(value);

        const authority =
            value.split("://")[1].split(/[/?#]/)[0];

        return (

            ["http:", "https:"].includes(
                parsedUrl.protocol
            ) &&

            Boolean(parsedUrl.hostname) &&

            !authority.includes("@") &&

            !parsedUrl.username &&

            !parsedUrl.password

        );

    } catch {

        return false;

    }

}


/* =========================================
   REPORT VALIDATION SCHEMA
========================================= */

export const reportSchema = z

    .object({

        title: z
            .string()
            .trim()
            .min(
                5,
                "Report title must contain at least 5 characters."
            )
            .max(
                100,
                "Report title cannot exceed 100 characters."
            ),

        category: z
            .string()
            .refine(
                (value) =>
                    Object.hasOwn(scamCategories, value),
                {
                    message:
                        "Please select a valid scam category."
                }
            ),

        platform: z
            .string()
            .refine(
                (value) =>
                    Object.hasOwn(platforms, value),
                {
                    message:
                        "Please select a valid communication platform."
                }
            ),

        incidentDate: z
            .string()
            .refine(
                (value) => {

                    if (!value) {

                        return true;

                    }

                    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {

                        return false;

                    }

                    const date = new Date(
                        `${value}T00:00:00Z`
                    );

                    return (

                        !Number.isNaN(date.getTime()) &&

                        date.toISOString().slice(0, 10) === value &&

                        value <= getTodayDate()

                    );

                },
                {
                    message:
                        "Enter a valid incident date that is not in the future."
                }
            ),

        senderOrSource: z
            .string()
            .trim()
            .max(
                150,
                "Sender information cannot exceed 150 characters."
            ),

        suspiciousUrl: z
            .string()
            .trim()
            .max(
                500,
                "URL cannot exceed 500 characters."
            )
            .refine(
                isSafeReportedUrl,
                {
                    message:
                        "Enter a valid HTTP or HTTPS URL without embedded credentials."
                }
            ),

        description: z
            .string()
            .trim()
            .min(
                20,
                "Please provide at least 20 characters."
            )
            .max(
                2000,
                "Description cannot exceed 2000 characters."
            ),

        impactTypes: z
            .array(z.string())
            .min(
                1,
                "Select at least one incident impact."
            )
            .max(10)
            .refine(
                (values) =>
                    values.every(
                        (value) =>
                            Object.hasOwn(impactTypes, value)
                    ),
                {
                    message:
                        "Invalid incident impact selected."
                }
            ),

        amountLost: z
            .string()
            .trim(),

        currency: z
            .string()
            .trim()
            .toUpperCase(),

        paymentMethod: z.string(),

        warningSigns: z
            .array(z.string())
            .max(9)
            .refine(
                (values) =>
                    values.every(
                        (value) =>
                            Object.hasOwn(warningSigns, value)
                    ),
                {
                    message:
                        "Invalid warning sign selected."
                }
            )

    })


    /* =====================================
       CROSS-FIELD VALIDATION
    ===================================== */

    .superRefine((data, ctx) => {

        const selectedImpacts = data.impactTypes;

        const hasFinancialLoss =
            selectedImpacts.includes("FINANCIAL_LOSS");


        // Exclusive impact classifications

        const hasExclusiveImpact =

            selectedImpacts.includes("NO_CONFIRMED_HARM") ||

            selectedImpacts.includes("UNKNOWN");


        if (
            hasExclusiveImpact &&
            selectedImpacts.length > 1
        ) {

            ctx.addIssue({

                code: "custom",

                path: ["impactTypes"],

                message:
                    "No confirmed harm and unknown impact must be selected individually."

            });

        }


        // Validate financial information

        if (hasFinancialLoss) {

            if (data.amountLost !== "") {

                const validAmount =

                    /^\d{1,12}(\.\d{1,2})?$/
                        .test(data.amountLost) &&

                    Number(data.amountLost) > 0;


                if (!validAmount) {

                    ctx.addIssue({

                        code: "custom",

                        path: ["amountLost"],

                        message:
                            "Enter a positive amount with no more than two decimal places."

                    });

                }


                if (!data.currency) {

                    ctx.addIssue({

                        code: "custom",

                        path: ["currency"],

                        message:
                            "Currency is required when an amount is provided."

                    });

                }

            }


            if (
                data.currency &&
                !/^[A-Z]{3}$/.test(data.currency)
            ) {

                ctx.addIssue({

                    code: "custom",

                    path: ["currency"],

                    message:
                        "Enter a three-letter currency code, such as RWF, KES or USD."

                });

            }


            if (
                data.paymentMethod &&
                !Object.hasOwn(
                    paymentMethods,
                    data.paymentMethod
                )
            ) {

                ctx.addIssue({

                    code: "custom",

                    path: ["paymentMethod"],

                    message:
                        "Select a valid payment method."

                });

            }

        }


        /* =================================
           SENSITIVE CREDENTIAL WARNING
        ================================= */

        const sensitivePatterns = [

            /\b(?:otp|pin|security code)\s*(?:is|was|:|-)?\s*\d{4,8}\b/i,

            /\bpassword\s*(?:is|was|:|-)\s*\S+/i

        ];


        const sensitiveFields = [

            "title",

            "description",

            "senderOrSource"

        ];


        for (const field of sensitiveFields) {

            const containsSensitiveInformation =
                sensitivePatterns.some(
                    (pattern) =>
                        pattern.test(data[field] || "")
                );


            if (containsSensitiveInformation) {

                ctx.addIssue({

                    code: "custom",

                    path: [field],

                    message:
                        "Remove passwords, PINs, OTPs or security codes before submitting."

                });

            }

        }

    });


/* =========================================
   PREPARE SPRING BOOT API PAYLOAD
========================================= */

export function toReportPayload(data) {

    const hasFinancialLoss =
        data.impactTypes.includes("FINANCIAL_LOSS");


    return {

        title: data.title,

        description: data.description,

        category: data.category,

        platform: data.platform,

        incidentDate:
            data.incidentDate || null,

        senderOrSource:
            data.senderOrSource || null,

        suspiciousUrl:
            data.suspiciousUrl || null,

        impactTypes:
            data.impactTypes,

        amountLost:

            hasFinancialLoss &&
            data.amountLost !== ""

                ? Number(data.amountLost)

                : null,

        currency:

            hasFinancialLoss

                ? data.currency || null

                : null,

        paymentMethod:

            hasFinancialLoss

                ? data.paymentMethod || null

                : null,

        warningSigns:
            data.warningSigns

    };

}