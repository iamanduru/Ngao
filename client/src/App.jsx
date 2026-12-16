import {
    Route,
    Routes
} from "react-router-dom";

import PublicLayout from
    "./components/layout/PublicLayout.jsx";

import WorkspaceLayout from
    "./components/layout/WorkspaceLayout.jsx";

import ProtectedRoute from
    "./components/auth/ProtectedRoute.jsx";


/* =========================================
   PUBLIC PAGES
========================================= */

import Home from "./pages/Home.jsx";

import About from "./pages/About.jsx";

import Contact from "./pages/Contact.jsx";

import NotFound from "./pages/NotFound.jsx";


/* =========================================
   AUTHENTICATION PAGES
========================================= */

import UserLogin from "./pages/UserLogin.jsx";

import UserRegister from "./pages/UserRegister.jsx";

import AnalystLogin from "./pages/AnalystLogin.jsx";


/* =========================================
   WORKSPACE PAGES
========================================= */

import ReportScam from "./pages/ReportScam.jsx";

import UserDashboard from "./pages/UserDashboard.jsx";

import AnalystDashboard from "./pages/AnalystDashboard.jsx";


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
                        element={<About />}
                    />

                    <Route
                        path="/contact"
                        element={<Contact />}
                    />


                    {/* REPORTER AUTHENTICATION */}

                    <Route
                        path="/login"
                        element={<UserLogin />}
                    />

                    <Route
                        path="/register"
                        element={<UserRegister />}
                    />


                    {/* ANALYST AUTHENTICATION */}

                    <Route
                        path="/analyst/login"
                        element={<AnalystLogin />}
                    />


                    {/* NOT FOUND */}

                    <Route
                        path="*"
                        element={<NotFound />}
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
                        element={<UserDashboard />}
                    />

                    <Route
                        path="/report"
                        element={<ReportScam />}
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
                        element={<AnalystDashboard />}
                    />

                </Route>

            </Routes>

        </>

    );

}


export default App;