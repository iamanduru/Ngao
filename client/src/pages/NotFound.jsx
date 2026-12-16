import { Link } from "react-router-dom";

import {
    ArrowLeft,
    ArrowUpRight
} from "lucide-react";


/* =========================================
   BACKGROUND PATTERN
========================================= */

function ErrorPattern() {

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
        >
            <div
                className="
                    absolute inset-0
                    bg-[linear-gradient(to_right,#a8c7ff08_1px,transparent_1px),linear-gradient(to_bottom,#a8c7ff08_1px,transparent_1px)]
                    bg-size-[40px_40px]
                "
            />

            <svg
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                className="absolute inset-0 h-full w-full max-w-none!"
            >
                {Array.from({ length: 10 }, (_, index) => (
                    <ellipse
                        key={index}
                        cx="720"
                        cy="450"
                        rx={260 + index * 65}
                        ry={180 + index * 45}
                        stroke="#A8C7FF"
                        strokeWidth="0.8"
                        strokeOpacity="0.07"
                    />
                ))}
            </svg>
        </div>
    );

}


/* =========================================
   NOT FOUND PAGE
========================================= */

function NotFound() {

    return (
        <main
            className="
                relative isolate flex
                min-h-[calc(100svh-80px)]
                items-center justify-center
                overflow-hidden bg-[#101B2B]
                bg-[linear-gradient(120deg,#101b2b_0%,#192f48_100%)]
                px-6 py-16
            "
        >
            <ErrorPattern />

            <section
                aria-labelledby="not-found-heading"
                className="
                    relative z-10 mx-auto
                    flex w-full max-w-3xl flex-col
                    items-center gap-6 text-center
                "
            >

                {/* ERROR CODE */}

                <p
                    aria-label="Error 404"
                    className="
                        m-0! select-none
                        text-[clamp(7rem,20vw,14rem)]
                        font-light leading-none!
                        tracking-[-0.07em]
                        text-[#A8C7FF]
                    "
                >
                    404
                </p>


                {/* ERROR DESCRIPTION */}

                <p className="m-0! text-xs font-semibold uppercase tracking-[0.25em] text-[#A8C7FF]">
                    Page not found
                </p>

                <h1
                    id="not-found-heading"
                    className="
                        m-0! max-w-2xl
                        text-[clamp(1.8rem,4vw,3rem)]
                        font-medium leading-tight!
                        tracking-tight text-white!
                    "
                >
                    You've taken a different path.
                </h1>

                <p className="m-0! max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                    The page you're looking for may have moved,
                    the address may be incorrect, or the resource
                    may no longer be available.
                </p>


                {/* NAVIGATION ACTIONS */}

                <div className="mt-4 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">

                    <Link
                        to="/"
                        className="
                            inline-flex min-h-13 items-center
                            justify-center gap-3 rounded-control
                            bg-white px-6 py-3
                            text-sm font-semibold text-midnight!
                            no-underline transition-colors
                            hover:bg-slate-200
                        "
                    >
                        <ArrowLeft
                            size={18}
                            aria-hidden="true"
                        />

                        Back to home
                    </Link>

                    <Link
                        to="/contact"
                        className="
                            inline-flex min-h-13 items-center
                            justify-center gap-3 rounded-control
                            bg-white/10 px-6 py-3
                            text-sm font-medium text-white!
                            no-underline transition-colors
                            hover:bg-white/20
                        "
                    >
                        Help Centre

                        <ArrowUpRight
                            size={17}
                            aria-hidden="true"
                        />
                    </Link>

                </div>

            </section>
        </main>
    );

}

export default NotFound;