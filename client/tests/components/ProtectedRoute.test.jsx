import {
    describe,
    it,
    expect,
    vi
} from "vitest";

import {
    render,
    screen
} from "@testing-library/react";

import {
    MemoryRouter,
    Routes,
    Route,
    useLocation
} from "react-router-dom";

import ProtectedRoute from
    "../../src/components/auth/ProtectedRoute.jsx";

import { useAuth } from
    "../../src/hooks/useAuth.js";


/* =========================================
   MOCK AUTHENTICATION CONTEXT
========================================= */

vi.mock("../../src/hooks/useAuth.js", () => ({
    useAuth: vi.fn()
}));


/* =========================================
   ROUTE INSPECTION
========================================= */

function LocationProbe() {

    const location = useLocation();

    return (
        <>
            <span data-testid="current-path">
                {location.pathname}
            </span>

            <span data-testid="previous-path">
                {location.state?.from?.pathname ?? ""}
            </span>
        </>
    );

}


/* =========================================
   TEST RENDERING HELPER
========================================= */

function renderProtectedRoute({

    user = null,

    loading = false,

    allowedRoles = ["REPORTER"],

    redirectTo = "/login"

} = {}) {

    vi.mocked(useAuth).mockReturnValue({
        user,
        loading
    });

    return render(

        <MemoryRouter initialEntries={["/protected"]}>

            <LocationProbe />

            <Routes>

                <Route
                    path="/"
                    element={<h1>Home page</h1>}
                />

                <Route
                    path="/login"
                    element={<h1>Reporter login</h1>}
                />

                <Route
                    path="/analyst/login"
                    element={<h1>Analyst login</h1>}
                />

                <Route
                    path="/protected"
                    element={

                        <ProtectedRoute
                            allowedRoles={allowedRoles}
                            redirectTo={redirectTo}
                        >

                            <h1>Protected content</h1>

                        </ProtectedRoute>

                    }
                />

            </Routes>

        </MemoryRouter>

    );

}


/* =========================================
   PROTECTED ROUTE TESTS
========================================= */

describe("ProtectedRoute authorization", () => {


    it("does not expose protected content while checking the session", () => {

        renderProtectedRoute({
            loading: true
        });

        expect(
            screen.queryByText("Protected content")
        ).not.toBeInTheDocument();

        expect(
            screen.getByTestId("current-path")
        ).toHaveTextContent("/protected");

    });


    it("redirects unauthenticated users to reporter login", async () => {

        renderProtectedRoute();

        expect(
            await screen.findByText("Reporter login")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("Protected content")
        ).not.toBeInTheDocument();

        expect(
            screen.getByTestId("previous-path")
        ).toHaveTextContent("/protected");

    });


    it("redirects unauthenticated analysts to analyst login", async () => {

        renderProtectedRoute({

            allowedRoles: ["ANALYST"],

            redirectTo: "/analyst/login"

        });

        expect(
            await screen.findByText("Analyst login")
        ).toBeInTheDocument();

    });


    it("allows an authenticated reporter to access reporter routes", () => {

        renderProtectedRoute({

            user: {
                id: "reporter-test-id",
                name: "Test Reporter",
                role: "REPORTER"
            }

        });

        expect(
            screen.getByText("Protected content")
        ).toBeInTheDocument();

    });


    it("allows an authenticated analyst to access analyst routes", () => {

        renderProtectedRoute({

            user: {
                id: "analyst-test-id",
                name: "Test Analyst",
                role: "ANALYST"
            },

            allowedRoles: ["ANALYST"]

        });

        expect(
            screen.getByText("Protected content")
        ).toBeInTheDocument();

    });


    it("prevents reporters from accessing analyst routes", async () => {

        renderProtectedRoute({

            user: {
                id: "reporter-test-id",
                role: "REPORTER"
            },

            allowedRoles: ["ANALYST"]

        });

        expect(
            await screen.findByText("Home page")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("Protected content")
        ).not.toBeInTheDocument();

    });


    it("prevents analysts from accessing reporter routes", async () => {

        renderProtectedRoute({

            user: {
                id: "analyst-test-id",
                role: "ANALYST"
            },

            allowedRoles: ["REPORTER"]

        });

        expect(
            await screen.findByText("Home page")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("Protected content")
        ).not.toBeInTheDocument();

    });

});