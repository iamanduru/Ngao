const API_BASE_URL = (
    import.meta.env.VITE_API_URL ||
    "http://localhost:8080/api"
).replace(/\/+$/, "");


const CSRF_PROTECTED_METHODS = new Set([
    "POST",
    "PUT",
    "PATCH",
    "DELETE"
]);


export class ApiError extends Error {

    constructor(message, status, data = null) {

        super(message);

        this.name = "ApiError";
        this.status = status;
        this.data = data;

    }

}


// Handle API responses consistently

async function parseResponse(response) {

    if (response.status === 204) {

        return null;

    }

    const contentType =
        response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {

        return await response.json();

    }

    return null;

}


// Low-level HTTP request

async function sendRequest(path, options = {}) {

    let response;

    try {

        response = await fetch(
            `${API_BASE_URL}${path}`,
            {
                ...options,
                credentials: "include"
            }
        );

    } catch {

        throw new ApiError(
            "Unable to connect to Ngao. Please check your connection.",
            0
        );

    }

    const data = await parseResponse(response);

    if (!response.ok) {

        throw new ApiError(
            data?.message || "Request failed.",
            response.status,
            data
        );

    }

    return data;

}


// Retrieve the CSRF token associated with the session

export async function getCsrfToken() {

    const data = await sendRequest(
        "/auth/csrf",
        {
            method: "GET",
            headers: {
                Accept: "application/json"
            },
            cache: "no-store"
        }
    );

    if (!data?.token || !data?.headerName) {

        throw new ApiError(
            "Unable to obtain a security token.",
            0
        );

    }

    return data;

}


// Main API request function

export async function apiRequest(
    path,
    options = {}
) {

    const {
        method = "GET",
        body,
        headers = {}
    } = options;

    const httpMethod = method.toUpperCase();

    const requestHeaders = new Headers(headers);

    requestHeaders.set(
        "Accept",
        "application/json"
    );


    // Attach CSRF token to state-changing requests

    if (CSRF_PROTECTED_METHODS.has(httpMethod)) {

        const csrf = await getCsrfToken();

        requestHeaders.set(
            csrf.headerName,
            csrf.token
        );

    }


    // Prepare the request body

    let requestBody;

    if (body !== undefined && body !== null) {

        const isLoginRequest =
            path === "/auth/login" &&
            httpMethod === "POST";

        if (isLoginRequest) {

            requestHeaders.set(
                "Content-Type",
                "application/x-www-form-urlencoded"
            );

            requestBody = new URLSearchParams(body);

        } else {

            requestHeaders.set(
                "Content-Type",
                "application/json"
            );

            requestBody = JSON.stringify(body);

        }

    }


    return await sendRequest(
        path,
        {
            method: httpMethod,
            headers: requestHeaders,
            body: requestBody
        }
    );

}