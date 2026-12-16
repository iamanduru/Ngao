import {
    LogIn,
    UserPlus
} from "lucide-react";


/* =========================================
   MINIMAL AUTHENTICATION BACKGROUND
========================================= */

function AuthPattern() {

    return (

        <div
            aria-hidden="true"
            className="
                pointer-events-none
                absolute inset-0
                overflow-hidden
            "
        >

            {/* Subtle mathematical grid */}

            <div
                className="
                    absolute inset-0
                    bg-[linear-gradient(to_right,#a8c7ff08_1px,transparent_1px),linear-gradient(to_bottom,#a8c7ff08_1px,transparent_1px)]
                    bg-size-[40px_40px]
                "
            />


            {/* Minimal concentric contours */}

            <svg
                viewBox="0 0 1440 1000"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                className="
                    absolute inset-0
                    h-full w-full
                    max-w-none!
                "
            >

                {Array.from(
                    { length: 12 },
                    (_, index) => (

                        <ellipse
                            key={index}
                            cx="360"
                            cy="500"
                            rx={180 + index * 45}
                            ry={160 + index * 40}
                            stroke="#A8C7FF"
                            strokeWidth="0.8"
                            strokeOpacity="0.09"
                        />

                    )
                )}

            </svg>

        </div>

    );

}


/* =========================================
   AUTHENTICATION SYMBOL
========================================= */

function AccessSymbol({ variant }) {

    const Icon =
        variant === "register"
            ? UserPlus
            : LogIn;


    return (

        <div
            aria-hidden="true"
            className="
                flex w-full
                items-center justify-center
            "
        >

            <Icon
                strokeWidth={0.95}
                className="
                    h-auto
                    w-[190px]
                    text-[#A8C7FF]

                    xl:w-[240px]
                    2xl:w-[270px]
                "
            />

        </div>

    );

}


/* =========================================
   SHARED AUTHENTICATION LAYOUT
========================================= */

function AuthLayout({

    variant = "login",

    eyebrow,

    title,

    description,

    children

}) {

    return (

        <main
            className="
                relative isolate
                min-h-[calc(100svh-80px)]
                overflow-hidden
                bg-[#101B2B]
                bg-[linear-gradient(120deg,#101b2b_0%,#192f48_100%)]
            "
        >

            <AuthPattern />


            {/* MAIN AUTHENTICATION CONTENT */}

            <div
                className="
                    relative z-10
                    mx-auto grid
                    min-h-[calc(100svh-80px)]
                    max-w-app
                    items-center
                    gap-12
                    px-5 py-12

                    sm:px-8 sm:py-16

                    lg:grid-cols-[1fr_1fr]
                    lg:gap-16
                    lg:px-12 lg:py-16
                "
            >


                {/* MINIMAL ACCESS ICON */}

                <div
                    className="
                        hidden
                        items-center
                        justify-center
                        lg:flex
                    "
                >

                    <AccessSymbol
                        variant={variant}
                    />

                </div>


                {/* AUTHENTICATION FORM */}

                <section
                    aria-labelledby="auth-heading"
                    className="
                        mx-auto flex
                        w-full max-w-[510px]
                        min-w-0
                        flex-col gap-7
                        rounded-[20px]
                        bg-panel
                        p-6
                        shadow-floating

                        sm:p-9
                        lg:p-11
                    "
                >


                    {/* FORM INTRODUCTION */}

                    <div className="flex flex-col gap-4">

                        <p
                            className="
                                text-xs font-semibold
                                uppercase
                                tracking-[0.18em]
                                text-brand
                            "
                        >

                            {eyebrow}

                        </p>


                        <h1
                            id="auth-heading"
                            className="
                                m-0!
                                text-[clamp(2rem,3.5vw,2.8rem)]
                                font-semibold
                                leading-[1.15]!
                                tracking-tight
                                text-ink-strong
                            "
                        >

                            {title}

                        </h1>


                        <p
                            className="
                                text-sm
                                leading-relaxed
                                text-ink-muted

                                sm:text-base
                            "
                        >

                            {description}

                        </p>

                    </div>


                    {/* FORM CONTENT */}

                    {children}

                </section>

            </div>

        </main>

    );

}


export default AuthLayout;