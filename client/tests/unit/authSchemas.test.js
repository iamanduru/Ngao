import {
    describe,
    it,
    expect
} from "vitest";

import {
    registerSchema,
    loginSchema
} from "../../src/schemas/authSchemas.js";


/* =========================================
   REGISTRATION TEST DATA
========================================= */

function createValidRegistration(overrides = {}) {

    return {
        name: "Test Reporter",

        email: "reporter@example.com",

        password: "FictionalPassword123!",

        confirmPassword: "FictionalPassword123!",

        agreement: true,

        ...overrides
    };

}


/* =========================================
   REGISTRATION VALIDATION
========================================= */

describe("Reporter registration validation", () => {

    it("accepts valid registration information", () => {

        const result = registerSchema.safeParse(
            createValidRegistration()
        );

        expect(result.success).toBe(true);

    });


    it("normalizes the email address and trims the name", () => {

        const result = registerSchema.parse(
            createValidRegistration({

                name: "  Test Reporter  ",

                email: "  REPORTER@EXAMPLE.COM  "

            })
        );

        expect(result.name).toBe("Test Reporter");

        expect(result.email).toBe("reporter@example.com");

    });


    it("rejects an invalid email address", () => {

        const result = registerSchema.safeParse(
            createValidRegistration({
                email: "invalid-email"
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects a name shorter than two characters", () => {

        const result = registerSchema.safeParse(
            createValidRegistration({
                name: "A"
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects a name exceeding sixty characters", () => {

        const result = registerSchema.safeParse(
            createValidRegistration({
                name: "A".repeat(61)
            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects passwords shorter than fifteen characters", () => {

        const result = registerSchema.safeParse(
            createValidRegistration({

                password: "Short123!",

                confirmPassword: "Short123!"

            })
        );

        expect(result.success).toBe(false);

    });


    it("accepts a password containing exactly fifteen characters", () => {

        const password = "A".repeat(15);

        const result = registerSchema.safeParse(
            createValidRegistration({

                password,

                confirmPassword: password

            })
        );

        expect(result.success).toBe(true);

    });


    it("accepts a password containing exactly 72 ASCII bytes", () => {

        const password = "A".repeat(72);

        const result = registerSchema.safeParse(
            createValidRegistration({

                password,

                confirmPassword: password

            })
        );

        expect(result.success).toBe(true);

    });


    it("rejects passwords exceeding seventy-two characters", () => {

        const password = "A".repeat(73);

        const result = registerSchema.safeParse(
            createValidRegistration({

                password,

                confirmPassword: password

            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects passwords exceeding seventy-two UTF-8 bytes", () => {

        const password = "界".repeat(25);

        const result = registerSchema.safeParse(
            createValidRegistration({

                password,

                confirmPassword: password

            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects passwords consisting entirely of whitespace", () => {

        const password = " ".repeat(15);

        const result = registerSchema.safeParse(
            createValidRegistration({

                password,

                confirmPassword: password

            })
        );

        expect(result.success).toBe(false);

    });


    it("rejects mismatched passwords", () => {

        const result = registerSchema.safeParse(
            createValidRegistration({

                confirmPassword: "DifferentPassword123!"

            })
        );

        expect(result.success).toBe(false);

        if (!result.success) {

            expect(result.error.issues).toEqual(

                expect.arrayContaining([

                    expect.objectContaining({

                        path: ["confirmPassword"],

                        message: "Passwords do not match."

                    })

                ])

            );

        }

    });


    it("requires acknowledgement of the prototype status", () => {

        const result = registerSchema.safeParse(
            createValidRegistration({
                agreement: false
            })
        );

        expect(result.success).toBe(false);

    });

});


/* =========================================
   LOGIN VALIDATION
========================================= */

describe("Login validation", () => {

    it("accepts valid login information", () => {

        const result = loginSchema.safeParse({

            email: "reporter@example.com",

            password: "FictionalPassword123!"

        });

        expect(result.success).toBe(true);

    });


    it("normalizes the login email address", () => {

        const result = loginSchema.parse({

            email: "  REPORTER@EXAMPLE.COM  ",

            password: "FictionalPassword123!"

        });

        expect(result.email).toBe("reporter@example.com");

    });


    it("rejects an invalid login email", () => {

        const result = loginSchema.safeParse({

            email: "invalid-email",

            password: "FictionalPassword123!"

        });

        expect(result.success).toBe(false);

    });


    it("rejects an empty password", () => {

        const result = loginSchema.safeParse({

            email: "reporter@example.com",

            password: ""

        });

        expect(result.success).toBe(false);

    });


    it("does not impose registration password length on login", () => {

        const result = loginSchema.safeParse({

            email: "analyst@example.com",

            password: "Test123!"

        });

        expect(result.success).toBe(true);

    });


    it("preserves password whitespace during login", () => {

        const password = "  FictionalPassword123!  ";

        const result = loginSchema.parse({

            email: "reporter@example.com",

            password

        });

        expect(result.password).toBe(password);

    });

});