import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach
} from "vitest";

import {
    apiRequest,
    ApiError
} from "../../src/services/api.js";


/* =========================================
   HTTP RESPONSE HELPERS
========================================= */

function jsonResponse(data, status = 200) {

    return new Response(
        JSON.stringify(data),
        {
            status,
            headers: {
                "Content-Type": "application/json"
            }
        }
    );

}


function csrfResponse(token = "test-csrf-token") {

    return jsonResponse({

        token,

        headerName: "X-CSRF-TOKEN",

        parameterName: "_csrf"

    });

}


/* =========================================
   MOCK FETCH
========================================= */

let fetchMock;

beforeEach(() => {

    fetchMock = vi.fn();

    vi.stubGlobal("fetch", fetchMock);

});


afterEach(() => {

    vi.unstubAllGlobals();

});


/* =========================================
   API SERVICE TESTS
========================================= */

describe("Ngao API service", () => {


    it("retrieves reports using GET and includes session cookies", async () => {

        const reports = [

            {
                id: "report-001",
                title: "Suspicious recruitment message",
                status: "SUBMITTED"
            }

        ];

        fetchMock.mockResolvedValueOnce(
            jsonResponse(reports)
        );

        const result = await apiRequest("/reports/mine");

        expect(result).toEqual(reports);

        expect(fetchMock).toHaveBeenCalledTimes(1);

        const [url, options] =
            fetchMock.mock.calls[0];

        expect(url).toMatch(/\/reports\/mine$/);

        expect(options.method).toBe("GET");

        expect(options.credentials).toBe("include");

    });


    it("obtains a CSRF token before submitting a report", async () => {

        const payload = {

            title: "Suspicious recruitment message",

            category: "FAKE_JOB_OFFER"

        };

        fetchMock

            .mockResolvedValueOnce(
                csrfResponse()
            )

            .mockResolvedValueOnce(
                jsonResponse(
                    {
                        id: "report-001",
                        ...payload,
                        status: "SUBMITTED"
                    },
                    201
                )
            );

        const result = await apiRequest("/reports", {

            method: "POST",

            body: payload

        });

        expect(result.id).toBe("report-001");

        expect(fetchMock).toHaveBeenCalledTimes(2);


        const [csrfUrl, csrfOptions] =
            fetchMock.mock.calls[0];

        expect(csrfUrl).toMatch(/\/auth\/csrf$/);

        expect(csrfOptions.method).toBe("GET");

        expect(csrfOptions.credentials).toBe("include");


        const [reportUrl, reportOptions] =
            fetchMock.mock.calls[1];

        expect(reportUrl).toMatch(/\/reports$/);

        expect(reportOptions.method).toBe("POST");

        expect(reportOptions.credentials).toBe("include");

        expect(
            reportOptions.headers.get("X-CSRF-TOKEN")
        ).toBe("test-csrf-token");

        expect(
            reportOptions.headers.get("Content-Type")
        ).toBe("application/json");

        expect(
            JSON.parse(reportOptions.body)
        ).toEqual(payload);

    });


    it("formats login credentials as URL-encoded form data", async () => {

        fetchMock

            .mockResolvedValueOnce(
                csrfResponse()
            )

            .mockResolvedValueOnce(
                jsonResponse({
                    success: true,
                    message: "Login successful."
                })
            );

        const result = await apiRequest("/auth/login", {

            method: "POST",

            body: {
                email: "reporter@example.com",
                password: "FictionalTestPassword123!"
            }

        });

        expect(result.success).toBe(true);

        const [url, options] =
            fetchMock.mock.calls[1];

        expect(url).toMatch(/\/auth\/login$/);

        expect(
            options.headers.get("Content-Type")
        ).toBe("application/x-www-form-urlencoded");

        expect(
            options.headers.get("X-CSRF-TOKEN")
        ).toBe("test-csrf-token");

        expect(
            options.body.get("email")
        ).toBe("reporter@example.com");

        expect(
            options.body.get("password")
        ).toBe("FictionalTestPassword123!");

        expect(options.credentials).toBe("include");

    });


    it("handles a successful DELETE response without a response body", async () => {

        fetchMock

            .mockResolvedValueOnce(
                csrfResponse()
            )

            .mockResolvedValueOnce(
                new Response(null, {
                    status: 204
                })
            );

        const result = await apiRequest(
            "/reports/report-001",
            {
                method: "DELETE"
            }
        );

        expect(result).toBeNull();

        const [url, options] =
            fetchMock.mock.calls[1];

        expect(url).toMatch(/\/reports\/report-001$/);

        expect(options.method).toBe("DELETE");

        expect(
            options.headers.get("X-CSRF-TOKEN")
        ).toBe("test-csrf-token");

    });


    it("preserves authentication errors returned by the server", async () => {

        fetchMock.mockResolvedValueOnce(

            jsonResponse(
                {
                    success: false,
                    message: "Authentication required."
                },
                401
            )

        );

        await expect(

            apiRequest("/auth/me")

        ).rejects.toMatchObject({

            name: "ApiError",

            status: 401,

            message: "Authentication required."

        });

    });


    it("converts network failures into an ApiError", async () => {

        fetchMock.mockRejectedValueOnce(
            new TypeError("Failed to fetch")
        );

        await expect(

            apiRequest("/reports/mine")

        ).rejects.toBeInstanceOf(ApiError);

    });


    it("does not submit a mutation when the CSRF response is invalid", async () => {

        fetchMock.mockResolvedValueOnce(

            jsonResponse({
                token: ""
            })

        );

        await expect(

            apiRequest("/reports", {
                method: "POST",
                body: {
                    title: "Test report"
                }
            })

        ).rejects.toMatchObject({

            name: "ApiError",

            status: 0

        });

        expect(fetchMock).toHaveBeenCalledTimes(1);

    });


    it("obtains a fresh CSRF token for each mutation", async () => {

        fetchMock

            .mockResolvedValueOnce(
                csrfResponse("first-token")
            )

            .mockResolvedValueOnce(
                jsonResponse({
                    id: "report-001"
                }, 201)
            )

            .mockResolvedValueOnce(
                csrfResponse("second-token")
            )

            .mockResolvedValueOnce(
                jsonResponse({
                    id: "report-001",
                    title: "Updated report"
                })
            );


        await apiRequest("/reports", {

            method: "POST",

            body: {
                title: "Original report"
            }

        });


        await apiRequest("/reports/report-001", {

            method: "PUT",

            body: {
                title: "Updated report"
            }

        });


        expect(fetchMock).toHaveBeenCalledTimes(4);

        expect(

            fetchMock.mock.calls[1][1]
                .headers.get("X-CSRF-TOKEN")

        ).toBe("first-token");

        expect(

            fetchMock.mock.calls[3][1]
                .headers.get("X-CSRF-TOKEN")

        ).toBe("second-token");

    });

});