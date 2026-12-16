import {
    useRef,
    useState
} from "react";

import {
    Link,
    NavLink,
    useLocation
} from "react-router-dom";

import {
    ArrowUpRight,
    LayoutDashboard,
    Menu,
    X
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth.js";

import Brand from "./Brand.jsx";

import LogoutButton from "./LogoutButton.jsx";


/* =========================================
   PUBLIC NAVIGATION
========================================= */

const publicLinks = [
    {
        label: "Home",
        to: "/",
        end: true
    },
    {
        label: "About",
        to: "/about"
    },
    {
        label: "Help Centre",
        to: "/contact"
    }
];


/* =========================================
   SHARED NAVIGATION STYLES
========================================= */

function navLinkClass({ isActive }) {

    return `
        inline-flex min-h-11 items-center
        rounded-control px-3 py-2
        text-sm font-medium no-underline
        transition-colors duration-200

        ${isActive
            ? "bg-white/10 text-white!"
            : "text-slate-300! hover:bg-white/10 hover:text-white!"
        }
    `;

}


const secondaryButton = `
    inline-flex min-h-11 items-center
    justify-center gap-2
    rounded-control
    border border-solid border-white/20
    px-4 py-2
    text-sm font-semibold
    text-white! no-underline
    transition-colors duration-200
    hover:bg-white/10
`;


const primaryButton = `
    inline-flex min-h-11 items-center
    justify-center gap-2
    rounded-control
    bg-white px-5 py-2
    text-sm font-semibold
    text-midnight! no-underline
    transition-colors duration-200
    hover:bg-blue-100
`;


/* =========================================
   NGAO PUBLIC NAVBAR
========================================= */

function Navbar() {

    const location = useLocation();

    const { user, loading } = useAuth();

    const [openMenuPath, setOpenMenuPath] =
        useState(null);

    const menuButtonRef = useRef(null);


    const menuOpen =
        openMenuPath === location.pathname;

    const isHome =
        location.pathname === "/";

    const isReporter =
        user?.role === "REPORTER";

    const isAnalyst =
        user?.role === "ANALYST";


    function closeMenu() {

        setOpenMenuPath(null);

    }


    function toggleMenu() {

        setOpenMenuPath(
            menuOpen
                ? null
                : location.pathname
        );

    }


    function handleKeyDown(event) {

        if (event.key === "Escape" && menuOpen) {

            closeMenu();

            menuButtonRef.current?.focus();

        }

    }


    return (

        <header
            className={`
                top-0 z-50 w-full
                bg-[#101B2B]/90
                backdrop-blur-xl
                shadow-[0_1px_0_rgba(255,255,255,0.06)]

                ${isHome
                    ? "fixed inset-x-0"
                    : "sticky"
                }
            `}
        >

            <div className="
                mx-auto flex min-h-20
                max-w-app flex-wrap
                items-center justify-between
                gap-4 px-5 py-3

                sm:px-6
                lg:flex-nowrap lg:px-8
            ">


                {/* =================================
                    BRAND WORDMARK
                ================================= */}

                <Brand inverse />


                {/* =================================
                    MOBILE NAVIGATION CONTROL
                ================================= */}

                <button
                    ref={menuButtonRef}
                    type="button"
                    aria-label={
                        menuOpen
                            ? "Close navigation"
                            : "Open navigation"
                    }
                    aria-expanded={menuOpen}
                    aria-controls="public-navigation"
                    onClick={toggleMenu}
                    className="
                        flex size-11 items-center
                        justify-center rounded-control
                        border-0 bg-white/10
                        text-white
                        transition-colors
                        hover:bg-white/15
                        lg:hidden
                    "
                >

                    {menuOpen ? (

                        <X
                            size={22}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                    ) : (

                        <Menu
                            size={22}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                    )}

                </button>


                {/* =================================
                    PUBLIC NAVIGATION
                ================================= */}

                <nav
                    id="public-navigation"
                    aria-label="Main navigation"
                    onKeyDown={handleKeyDown}
                    className={`
                        w-full flex-col gap-4
                        max-h-[calc(100dvh-5rem)]
                        overflow-y-auto pb-4

                        lg:flex lg:w-auto lg:flex-1
                        lg:flex-row lg:items-center
                        lg:justify-between
                        lg:max-h-none
                        lg:overflow-visible
                        lg:pb-0

                        ${menuOpen ? "flex" : "hidden"}
                    `}
                >


                    {/* PUBLIC LINKS */}

                    <div className="
                        flex flex-col gap-1
                        lg:ml-6 lg:flex-row
                        lg:items-center
                    ">

                        {publicLinks.map(link => (

                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                onClick={closeMenu}
                                className={navLinkClass}
                            >

                                {link.label}

                            </NavLink>

                        ))}

                    </div>


                    {/* =================================
                        ACCOUNT ACTIONS
                    ================================= */}

                    <div className="
                        flex flex-col gap-3
                        lg:flex-row lg:items-center
                    ">


                        {/* SESSION LOADING */}

                        {loading && (

                            <span
                                role="status"
                                className="text-sm text-slate-300"
                            >

                                Checking session...

                            </span>

                        )}


                        {/* =================================
                            PUBLIC VISITORS
                        ================================= */}

                        {!loading && !user && (

                            <>

                                <Link
                                    to="/analyst/login"
                                    onClick={closeMenu}
                                    className="
                                        inline-flex min-h-11
                                        items-center gap-1.5
                                        rounded-control px-3
                                        text-sm font-medium
                                        text-slate-300!
                                        no-underline
                                        transition-colors
                                        hover:bg-white/5
                                        hover:text-white!
                                    "
                                >

                                    Analyst Portal

                                    <ArrowUpRight
                                        size={14}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />

                                </Link>


                                <Link
                                    to="/login"
                                    onClick={closeMenu}
                                    className={secondaryButton}
                                >

                                    Sign in

                                </Link>


                                <Link
                                    to="/report"
                                    onClick={closeMenu}
                                    className={primaryButton}
                                >

                                    Report a scam

                                    <ArrowUpRight
                                        size={16}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />

                                </Link>

                            </>

                        )}


                        {/* =================================
                            AUTHENTICATED REPORTER
                        ================================= */}

                        {!loading && isReporter && (

                            <>

                                <Link
                                    to="/dashboard"
                                    onClick={closeMenu}
                                    className={secondaryButton}
                                >

                                    <LayoutDashboard
                                        size={16}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />

                                    My Dashboard

                                </Link>


                                <Link
                                    to="/report"
                                    onClick={closeMenu}
                                    className={primaryButton}
                                >

                                    Report a scam

                                    <ArrowUpRight
                                        size={16}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />

                                </Link>

                            </>

                        )}


                        {/* =================================
                            AUTHENTICATED ANALYST
                        ================================= */}

                        {!loading && isAnalyst && (

                            <Link
                                to="/analyst/dashboard"
                                onClick={closeMenu}
                                className={primaryButton}
                            >

                                <LayoutDashboard
                                    size={16}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />

                                Analyst Dashboard

                            </Link>

                        )}


                        {/* =================================
                            SESSION LOGOUT
                        ================================= */}

                        {!loading && user && (

                            <div className="[&_[role=alert]]:text-rose-200!">

                                <LogoutButton
                                    onSuccess={closeMenu}
                                    className="
                                        border-white/20!
                                        bg-white/5!
                                        text-white!
                                        hover:bg-white/15!
                                    "
                                />

                            </div>

                        )}

                    </div>

                </nav>

            </div>

        </header>

    );

}


export default Navbar;