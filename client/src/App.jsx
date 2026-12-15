import { Route, Routes } from "react-router-dom";

import Navbar from "./components/layout/Navbar.jsx";
import Footer from "./components/layout/Footer.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";

import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import ReportScam from "./pages/ReportScam.jsx";
import UserLogin from "./pages/UserLogin.jsx";
import UserRegister from "./pages/UserRegister.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import AnalystLogin from "./pages/AnalystLogin.jsx";
import AnalystDashboard from "./pages/AnalystDashboard.jsx";
import NotFound from "./pages/NotFound.jsx";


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


            {/* NAVIGATION */}

            <Navbar />


            {/* APPLICATION ROUTES */}

            <div
                id="main-content"
                tabIndex="-1"
            >

                <Routes>

                    {/* PUBLIC ROUTES */}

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


                    {/* REPORTER PROTECTED ROUTES */}

                    <Route
                        path="/report"
                        element={

                            <ProtectedRoute
                                allowedRoles={["REPORTER"]}
                                redirectTo="/login"
                            >

                                <ReportScam />

                            </ProtectedRoute>

                        }
                    />

                    <Route
                        path="/dashboard"
                        element={

                            <ProtectedRoute
                                allowedRoles={["REPORTER"]}
                                redirectTo="/login"
                            >

                                <UserDashboard />

                            </ProtectedRoute>

                        }
                    />


                    {/* ANALYST AUTHENTICATION */}

                    <Route
                        path="/analyst/login"
                        element={<AnalystLogin />}
                    />


                    {/* ANALYST PROTECTED ROUTES */}

                    <Route
                        path="/analyst/dashboard"
                        element={

                            <ProtectedRoute
                                allowedRoles={["ANALYST"]}
                                redirectTo="/analyst/login"
                            >

                                <AnalystDashboard />

                            </ProtectedRoute>

                        }
                    />


                    {/* PAGE NOT FOUND */}

                    <Route
                        path="*"
                        element={<NotFound />}
                    />

                </Routes>

            </div>


            {/* FOOTER */}

            <Footer />

        </>

    );

}


export default App;