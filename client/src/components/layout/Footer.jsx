import { Link } from "react-router-dom";

import { ArrowUpRight } from "lucide-react";

import Brand from "./Brand.jsx";


const footerGroups = [

    {
        title: "Platform",
        links: [
            { label: "Home", to: "/" },
            { label: "About Ngao", to: "/about" },
            { label: "Report a scam", to: "/report" }
        ]
    },

    {
        title: "Account",
        links: [
            { label: "Reporter Portal", to: "/login" },
            { label: "Create an account", to: "/register" },
            { label: "Analyst Portal", to: "/analyst/login" }
        ]
    },

    {
        title: "Resources",
        links: [
            { label: "Help Centre", to: "/contact" }
        ]
    }

];


function Footer() {

    return (

        <footer className="bg-panel">

            <div className="mx-auto max-w-app px-6 pb-8 pt-16 lg:px-10">


                {/* MAIN FOOTER */}

                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">


                    {/* BRAND INFORMATION */}

                    <div className="flex flex-col items-start gap-5">

                        <Brand />

                        <p className="max-w-xs text-sm leading-relaxed text-ink-muted">

                            Helping people document suspected
                            scams, understand digital threats
                            and participate more safely in
                            the digital world.

                        </p>

                        <p className="text-xs text-ink-muted">

                            Academic digital safety platform.

                        </p>

                    </div>


                    {/* FOOTER LINKS */}

                    {footerGroups.map(group => (

                        <nav
                            key={group.title}
                            aria-label={`Footer ${group.title}`}
                            className="flex flex-col items-start gap-4"
                        >

                            <h3 className="m-0! text-sm font-semibold text-ink-strong">

                                {group.title}

                            </h3>


                            {group.links.map(link => (

                                <Link
                                    key={link.to}
                                    to={link.to}
                                    className="
                                        inline-flex items-center gap-1
                                        text-sm text-ink-muted!
                                        no-underline
                                        transition-colors
                                        hover:text-brand!
                                    "
                                >

                                    {link.label}

                                    {group.title === "Resources" && (

                                        <ArrowUpRight
                                            size={13}
                                            aria-hidden="true"
                                        />

                                    )}

                                </Link>

                            ))}

                        </nav>

                    ))}

                </div>


                {/* FOOTER BOTTOM — NO BORDER */}

                <div className="mt-14 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <p className="text-xs text-ink-muted">

                        &copy; {new Date().getFullYear()} Ngao.
                        All rights reserved.

                    </p>

                    <p className="text-xs text-ink-muted">

                        Built for safer digital participation.

                    </p>

                </div>

            </div>

        </footer>

    );

}


export default Footer;