import {
    Link,
    NavLink,
    Outlet
} from "react-router-dom";

import {
    LayoutDashboard,
    FilePlus,
    ClipboardList,
    CircleHelp,
    ArrowUpRight,
    ChevronRight
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth.js";

import Brand from "./Brand.jsx";

import LogoutButton from "./LogoutButton.jsx";


/* =========================================
   WORKSPACE NAVIGATION
========================================= */

const reporterLinks = [
    {
        label: "Overview",
        to: "/dashboard",
        icon: LayoutDashboard
    },
    {
        label: "Report an incident",
        to: "/report",
        icon: FilePlus
    }
];

const analystLinks = [
    {
        label: "Investigations",
        to: "/analyst/dashboard",
        icon: ClipboardList
    }
];


/* =========================================
   ACCOUNT INITIALS
========================================= */

function getInitials(name) {

    if (!name?.trim()) {
        return "N";
    }

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join("");

}


/* =========================================
   NAVIGATION STYLES
========================================= */

function workspaceLinkClass({ isActive }) {

    return `
        flex min-h-11 items-center gap-3
        rounded-control px-3 py-2.5
        text-sm font-medium no-underline
        transition-colors

        ${isActive
            ? "bg-brand-light text-brand!"
            : "text-ink! hover:bg-panel-muted"}
    `;

}


const resourceLink = `
    flex min-h-11 items-center gap-3
    rounded-control px-3 py-2.5
    text-sm font-medium text-ink!
    no-underline transition-colors
    hover:bg-panel-muted
`;


/* =========================================
   WORKSPACE LAYOUT
========================================= */

function WorkspaceLayout() {

    const { user } = useAuth();

    const isAnalyst =
        user?.role === "ANALYST";

    const workspaceName = isAnalyst
        ? "Analyst workspace"
        : "Reporter workspace";

    const dashboardPath = isAnalyst
        ? "/analyst/dashboard"
        : "/dashboard";

    const navigationLinks = isAnalyst
        ? analystLinks
        : reporterLinks;


    return (

        <div className="flex min-h-dvh flex-col bg-canvas lg:flex-row">


            {/* =================================
                WORKSPACE SIDEBAR
            ================================= */}

            <aside
                className="
                    flex shrink-0 flex-col gap-6
                    border-0 border-b border-solid
                    border-line bg-panel p-5

                    lg:sticky lg:top-0
                    lg:h-dvh
                    lg:w-[var(--sidebar-width)]
                    lg:overflow-y-auto
                    lg:border-b-0 lg:border-r
                "
            >


                {/* BRAND */}

                <div className="px-2 py-2">

                    <Brand to={dashboardPath} />

                </div>


                {/* WORKSPACE IDENTITY — NO SHIELD */}

                <div
                    className="
                        flex flex-col gap-1
                        rounded-card
                        bg-canvas px-4 py-3
                    "
                >

                    <p className="text-sm font-semibold text-ink-strong">

                        {workspaceName}

                    </p>

                    <p className="text-xs text-ink-muted">

                        {isAnalyst
                            ? "Restricted access"
                            : "Personal account"}

                    </p>

                </div>


                {/* =================================
                    PRIMARY NAVIGATION
                ================================= */}

                <nav
                    aria-label="Main navigation"
                    className="flex flex-wrap gap-2 lg:flex-col lg:gap-1"
                >

                    <p className="my-2 hidden px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted lg:block">

                        Workspace

                    </p>


                    {navigationLinks.map(link => {

                        const Icon = link.icon;

                        return (

                            <NavLink
                                key={link.to}
                                to={link.to}
                                end
                                className={workspaceLinkClass}
                            >

                                <Icon
                                    size={19}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />

                                {link.label}

                            </NavLink>

                        );

                    })}


                    {/* =================================
                        RESOURCES
                    ================================= */}

                    <p className="mb-2 mt-8 hidden px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted lg:block">

                        Resources

                    </p>


                    <Link
                        to="/contact"
                        className={resourceLink}
                    >

                        <CircleHelp
                            size={19}
                            strokeWidth={1.7}
                            aria-hidden="true"
                        />

                        Help Centre

                        <ArrowUpRight
                            size={13}
                            className="ml-auto text-ink-muted"
                            aria-hidden="true"
                        />

                    </Link>


                    <Link
                        to="/"
                        className={resourceLink}
                    >

                        <ArrowUpRight
                            size={19}
                            strokeWidth={1.7}
                            aria-hidden="true"
                        />

                        Public website

                    </Link>

                </nav>


                {/* =================================
                    ACCOUNT SECTION — NO BORDER
                ================================= */}

                <div className="flex flex-col gap-4 pt-5 lg:mt-auto">


                    {/* ACCOUNT DETAILS */}

                    <div className="flex items-center gap-3 px-2">

                        <div
                            className="
                                flex size-10 shrink-0
                                items-center justify-center
                                rounded-full bg-brand-light
                                text-sm font-semibold text-brand
                            "
                        >

                            {getInitials(user?.name)}

                        </div>


                        <div className="min-w-0 flex-1">

                            <p
                                title={user?.name}
                                className="truncate text-sm font-semibold text-ink-strong"
                            >

                                {user?.name}

                            </p>

                            <p
                                title={user?.email}
                                className="truncate text-xs text-ink-muted"
                            >

                                {user?.email}

                            </p>

                        </div>

                    </div>


                    {/* BORDERLESS LOGOUT */}

                    <LogoutButton
                        className="
                            w-full
                            justify-start!
                            border-0!
                            bg-transparent!
                            px-3!
                            font-medium!
                            text-ink!
                            shadow-none!
                            hover:bg-panel-muted!
                        "
                    />

                </div>

            </aside>


            {/* =================================
                WORKSPACE CONTENT
            ================================= */}

            <div className="flex min-w-0 flex-1 flex-col">


                {/* WORKSPACE TOPBAR */}

                <header
                    className="
                        flex min-h-[var(--header-height)]
                        items-center justify-between gap-3
                        border-0 border-b border-solid
                        border-line bg-panel
                        px-5 py-4 sm:px-8
                    "
                >

                    <div className="flex min-w-0 items-center gap-2">

                        <span className="text-sm font-medium text-ink-muted">

                            Ngao

                        </span>

                        <ChevronRight
                            size={15}
                            className="shrink-0 text-ink-muted"
                            aria-hidden="true"
                        />

                        <span className="text-sm font-semibold text-ink-strong">

                            {workspaceName}

                        </span>

                    </div>


                    <div className="flex shrink-0 items-center gap-3">

                        <span className="hidden text-xs font-medium text-ink-muted sm:block">

                            {isAnalyst
                                ? "Safety Analyst"
                                : "Reporter"}

                        </span>

                        <div
                            aria-hidden="true"
                            className="
                                flex size-9 shrink-0
                                items-center justify-center
                                rounded-full bg-brand-light
                                text-xs font-semibold text-brand
                            "
                        >

                            {getInitials(user?.name)}

                        </div>

                    </div>

                </header>


                {/* PAGE CONTENT */}

                <div
                    id="main-content"
                    tabIndex={-1}
                    className="min-w-0 flex-1"
                >

                    <Outlet />

                </div>


                {/* WORKSPACE FOOTER — NO BOXED BORDER */}

                <footer className="flex flex-wrap justify-between gap-2 px-5 py-5 text-xs text-ink-muted sm:px-8">

                    <span>

                        Ngao &copy; {new Date().getFullYear()}

                    </span>

                    <span>

                        Academic digital safety platform

                    </span>

                </footer>

            </div>

        </div>

    );

}


export default WorkspaceLayout;