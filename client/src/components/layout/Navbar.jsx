import { useState } from "react";

import {
    NavLink,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../../hooks/useAuth.js";

import "./Navbar.css";


function Navbar() {

    const navigate = useNavigate();

    const {
        user,
        loading,
        logout
    } = useAuth();

    const [loggingOut, setLoggingOut] = useState(false);

    const [logoutError, setLogoutError] = useState("");


    /* =========================================
       ACTIVE NAVIGATION LINK
    ========================================= */

    function navLinkClass({ isActive }) {

        return isActive
            ? "nav-link active"
            : "nav-link";

    }


    /* =========================================
       LOGOUT
    ========================================= */

    async function handleLogout() {

        if (loggingOut) {

            return;

        }

        setLoggingOut(true);

        setLogoutError("");

        try {

            await logout();

            navigate("/", {
                replace: true
            });

        } catch (error) {

            setLogoutError(
                error.message ||
                "Unable to log out. Please try again."
            );

        } finally {

            setLoggingOut(false);

        }

    }


    /* =========================================
       USER ROLES
    ========================================= */

    const isReporter =
        user?.role === "REPORTER";

    const isAnalyst =
        user?.role === "ANALYST";


    return (

        <header className="site-header">

            <div className="navbar-container">

                {/* BRAND */}

                <NavLink
                    to="/"
                    className="brand"
                    aria-label="Ngao home"
                >

                    Ngao

                </NavLink>


                {/* MAIN NAVIGATION */}

                <nav
                    className="main-nav"
                    aria-label="Main navigation"
                >

                    {/* PUBLIC NAVIGATION */}

                    <NavLink
                        to="/"
                        end
                        className={navLinkClass}
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/about"
                        className={navLinkClass}
                    >
                        About
                    </NavLink>

                    <NavLink
                        to="/contact"
                        className={navLinkClass}
                    >
                        Contact
                    </NavLink>


                    {/* SESSION LOADING */}

                    {loading && (

                        <span
                            className="nav-session-loading"
                            role="status"
                        >

                            Checking account...

                        </span>

                    )}


                    {/* UNAUTHENTICATED VISITORS */}

                    {!loading && !user && (

                        <>

                            <NavLink
                                to="/report"
                                className={navLinkClass}
                            >
                                Report Scam
                            </NavLink>

                            <NavLink
                                to="/login"
                                className={navLinkClass}
                            >
                                Reporter Portal
                            </NavLink>

                            <NavLink
                                to="/analyst/login"
                                className={navLinkClass}
                            >
                                Analyst Portal
                            </NavLink>

                        </>

                    )}


                    {/* AUTHENTICATED REPORTER */}

                    {!loading && isReporter && (

                        <>

                            <NavLink
                                to="/report"
                                className={navLinkClass}
                            >
                                Report Scam
                            </NavLink>

                            <NavLink
                                to="/dashboard"
                                className={navLinkClass}
                            >
                                My Dashboard
                            </NavLink>

                        </>

                    )}


                    {/* AUTHENTICATED ANALYST */}

                    {!loading && isAnalyst && (

                        <NavLink
                            to="/analyst/dashboard"
                            className={navLinkClass}
                        >
                            Analyst Dashboard
                        </NavLink>

                    )}


                    {/* AUTHENTICATED USER LOGOUT */}

                    {!loading && user && (

                        <button
                            type="button"
                            className="nav-logout"
                            onClick={handleLogout}
                            disabled={loggingOut}
                        >

                            {
                                loggingOut
                                    ? "Signing out..."
                                    : "Logout"
                            }

                        </button>

                    )}

                </nav>

            </div>


            {/* LOGOUT ERROR */}

            {logoutError && (

                <div
                    className="container"
                    role="alert"
                >

                    {logoutError}

                </div>

            )}

        </header>

    );

}


export default Navbar;