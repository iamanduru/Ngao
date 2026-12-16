import {
    lazy,
    Suspense
} from "react";

import {
    Route,
    Routes
} from "react-router-dom";

import PublicLayout from "./components/layout/PublicLayout.jsx";

import WorkspaceLayout from "./components/layout/WorkspaceLayout.jsx";

import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";

import PageLoader from "./components/ui/PageLoader.jsx";


/* =========================================
   EAGERLY LOADED HOMEPAGE
========================================= */

import Home from "./pages/Home.jsx";


/* =========================================
   LAZY-LOADED PUBLIC PAGES
========================================= */

const About = lazy(() =>
    import("./pages/About.jsx")
);

const Contact = lazy(() =>
    import("./pages/Contact.jsx")
);

const NotFound = lazy(() =>
    import("./pages/NotFound.jsx")
);


/* =========================================
   LAZY-LOADED AUTHENTICATION PAGES
========================================= */

const UserLogin = lazy(() =>
    import("./pages/UserLogin.jsx")
);

const UserRegister = lazy(() =>
    import("./pages/UserRegister.jsx")
);

const AnalystLogin = lazy(() =>
    import("./pages/AnalystLogin.jsx")
);


/* =========================================
   LAZY-LOADED WORKSPACE PAGES
========================================= */

const ReportScam = lazy(() =>
    import("./pages/ReportScam.jsx")
);

const UserDashboard = lazy(() =>
    import("./pages/UserDashboard.jsx")
);

const AnalystDashboard = lazy(() =>
    import("./pages/AnalystDashboard.jsx")
);


/* =========================================
   ROUTE LOADING BOUNDARY
========================================= */

function LazyPage({
    children,
    message = "Loading page..."
}) {

    return (
        <Suspense
            fallback={<PageLoader message={message} />}
        >
            {children}
        </Suspense>
    );

}


/* =========================================
   APPLICATION ROUTES
========================================= */

function App() {

    return (
        <>

            {/* ACCESSIBILITY */}

            <a
                href="#main-content"
                className="skip-link"
            >
                Skip to main content
            </a>


            <Routes>


                {/* =================================
                    PUBLIC WEBSITE
                ================================= */}

                <Route element={<PublicLayout />}>

                    <Route
                        path="/"
                        element={<Home />}
                    />

                    <Route
                        path="/about"
                        element={
                            <LazyPage message="Loading About Ngao...">
                                <About />
                            </LazyPage>
                        }
                    />

                    <Route
                        path="/contact"
                        element={
                            <LazyPage message="Loading the Help Centre...">
                                <Contact />
                            </LazyPage>
                        }
                    />


                    {/* REPORTER AUTHENTICATION */}

                    <Route
                        path="/login"
                        element={
                            <LazyPage message="Loading sign in...">
                                <UserLogin />
                            </LazyPage>
                        }
                    />

                    <Route
                        path="/register"
                        element={
                            <LazyPage message="Loading registration...">
                                <UserRegister />
                            </LazyPage>
                        }
                    />


                    {/* ANALYST AUTHENTICATION */}

                    <Route
                        path="/analyst/login"
                        element={
                            <LazyPage message="Loading analyst access...">
                                <AnalystLogin />
                            </LazyPage>
                        }
                    />


                    {/* PAGE NOT FOUND */}

                    <Route
                        path="*"
                        element={
                            <LazyPage>
                                <NotFound />
                            </LazyPage>
                        }
                    />

                </Route>


                {/* =================================
                    REPORTER WORKSPACE
                ================================= */}

                <Route
                    element={
                        <ProtectedRoute
                            allowedRoles={["REPORTER"]}
                            redirectTo="/login"
                        >
                            <WorkspaceLayout />
                        </ProtectedRoute>
                    }
                >

                    <Route
                        path="/dashboard"
                        element={
                            <LazyPage message="Loading your workspace...">
                                <UserDashboard />
                            </LazyPage>
                        }
                    />

                    <Route
                        path="/report"
                        element={
                            <LazyPage message="Loading the reporting form...">
                                <ReportScam />
                            </LazyPage>
                        }
                    />

                </Route>


                {/* =================================
                    ANALYST WORKSPACE
                ================================= */}

                <Route
                    element={
                        <ProtectedRoute
                            allowedRoles={["ANALYST"]}
                            redirectTo="/analyst/login"
                        >
                            <WorkspaceLayout />
                        </ProtectedRoute>
                    }
                >

                    <Route
                        path="/analyst/dashboard"
                        element={
                            <LazyPage message="Loading the investigation workspace...">
                                <AnalystDashboard />
                            </LazyPage>
                        }
                    />

                </Route>

            </Routes>

        </>
    );

}

export default App;