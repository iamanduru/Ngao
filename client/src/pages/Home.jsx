import { useId } from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    ArrowDown,
    FileText,
    Search,
    Activity,
    Mail,
    BriefcaseBusiness,
    UserRound,
    Wallet,
    Eye,
    CirclePause,
    CheckCircle2
} from "lucide-react";


/* =========================================
   REPORTING PROCESS
========================================= */

const steps = [

    {
        number: "01",
        title: "Report an incident",
        description:
            "Document suspicious messages, emails, links or digital interactions through a guided reporting process.",
        icon: FileText
    },

    {
        number: "02",
        title: "Get an assessment",
        description:
            "An authorised safety analyst can review your submitted information and record a preliminary assessment.",
        icon: Search
    },

    {
        number: "03",
        title: "Track your report",
        description:
            "Follow your report's progress, view assessment outcomes and better understand potential digital threats.",
        icon: Activity
    }

];


/* =========================================
   COMMON DIGITAL THREATS
========================================= */

const threats = [

    {
        number: "01",
        title: "Phishing",
        category: "Suspicious communication",
        description:
            "Deceptive messages designed to obtain passwords, account information or sensitive personal details.",
        icon: Mail
    },

    {
        number: "02",
        title: "Fake job offers",
        category: "Recruitment fraud",
        description:
            "Fraudulent employment opportunities requesting advance payments or unnecessary personal information.",
        icon: BriefcaseBusiness
    },

    {
        number: "03",
        title: "Impersonation",
        category: "Identity deception",
        description:
            "Scammers pretending to represent trusted organisations, institutions or people.",
        icon: UserRound
    },

    {
        number: "04",
        title: "Payment scams",
        category: "Financial deception",
        description:
            "Misleading payment requests, fraudulent transactions and attempts to convince you to transfer money.",
        icon: Wallet
    }

];


/* =========================================
   PRACTICAL SAFETY GUIDANCE
========================================= */

const safetyTips = [

    {
        title: "Question the unexpected.",
        description:
            "Be cautious when a message creates urgency, requests payment or asks for sensitive account information.",
        icon: Eye
    },

    {
        title: "Avoid interacting further.",
        description:
            "Do not open suspicious attachments, follow unfamiliar links or respond simply to gather more information.",
        icon: CirclePause
    },

    {
        title: "Verify independently.",
        description:
            "Use official contact details to confirm requests before sharing information or making payments.",
        icon: CheckCircle2
    }

];


/* =========================================
   SHARED LINK STYLES
========================================= */

const lightButton = `
    inline-flex min-h-13
    items-center justify-center gap-3
    rounded-control bg-white
    px-6 py-4 text-sm font-semibold
    text-midnight! no-underline
    transition-colors hover:bg-blue-100
`;


const darkOutlineButton = `
    inline-flex min-h-13
    items-center justify-center gap-3
    rounded-control
    border border-solid border-white/30
    bg-white/5 px-6 py-4
    text-sm font-semibold
    text-white! no-underline
    transition-colors hover:bg-white/15
`;


const textLink = `
    inline-flex min-h-11
    items-center justify-center gap-3
    text-sm font-semibold
    text-brand! no-underline
    hover:underline
`;


/* =========================================
   NGAO SIGNATURE SIGNAL GRAPHIC
========================================= */

function SignalPattern({ compact = false }) {

    const uniqueId = useId();

    const contourId = `${uniqueId}-contour`;

    const gradientId = `${uniqueId}-gradient`;

    const contours = Array.from(
        { length: 28 },
        (_, index) => index
    );


    return (

        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
        >

            {/* MATHEMATICAL GRID */}

            <div
                className="
                    absolute inset-0
                    bg-[linear-gradient(to_right,#a8c7ff0d_1px,transparent_1px),linear-gradient(to_bottom,#a8c7ff0d_1px,transparent_1px)]
                    bg-size-[36px_36px]
                "
            />


            {/* SIGNAL CONTOURS */}

            <svg
                viewBox="0 0 900 850"
                fill="none"
                className={`
                    absolute top-1/2
                    max-w-none!
                    -translate-y-1/2

                    ${compact

                        ? "right-[-200px] h-[650px] w-[700px] opacity-40"

                        : "right-[-280px] h-[720px] w-[760px] opacity-40 sm:right-[-220px] sm:opacity-60 lg:right-[-100px] lg:h-[900px] lg:w-[1000px] lg:opacity-90 xl:right-[-20px]"
                    }
                `}
            >

                <defs>

                    <path
                        id={contourId}
                        d="
                            M -170 -30
                            C -180 -155 -45 -200 55 -142
                            C 155 -90 212 -100 224 8
                            C 238 123 122 181 23 147
                            C -79 110 -161 109 -170 -30
                            Z
                        "
                    />

                    <linearGradient
                        id={gradientId}
                        x1="-250"
                        y1="-250"
                        x2="250"
                        y2="250"
                        gradientUnits="userSpaceOnUse"
                    >

                        <stop
                            offset="0"
                            stopColor="#466A9C"
                        />

                        <stop
                            offset="0.5"
                            stopColor="#C3D9FF"
                        />

                        <stop
                            offset="1"
                            stopColor="#4274BF"
                        />

                    </linearGradient>

                </defs>


                <g
                    transform="translate(470 425)"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="0.9"
                >

                    {contours.map(index => (

                        <use
                            key={index}
                            href={`#${contourId}`}
                            transform={`
                                rotate(${index * 3 - 38})
                                scale(${0.16 + index * 0.075})
                            `}
                            opacity={
                                0.95 - index * 0.027
                            }
                        />

                    ))}

                </g>


                {/* SIGNAL TRAJECTORIES */}

                <g
                    stroke="#A8C7FF"
                    strokeWidth="1"
                    strokeOpacity="0.3"
                    strokeDasharray="3 10"
                >

                    <path d="M0 760 Q260 630 470 425 T900 100" />

                    <path d="M100 0 Q260 230 470 425 T900 800" />

                    <path d="M0 420 Q240 360 470 425 T900 530" />

                </g>


                {/* REGISTRATION MARKS */}

                <g
                    stroke="#A8C7FF"
                    strokeOpacity="0.25"
                >

                    <path d="M140 140h20 M150 130v20" />

                    <path d="M730 120h20 M740 110v20" />

                    <path d="M790 680h20 M800 670v20" />

                    <path d="M210 720h20 M220 710v20" />

                </g>

            </svg>


            {/* TEXT CONTRAST OVERLAY */}

            <div
                className="
                    absolute inset-0
                    bg-[linear-gradient(90deg,#101b2b_0%,#101b2bf2_25%,#101b2b99_52%,transparent_100%)]
                "
            />

        </div>

    );

}


/* =========================================
   REUSABLE SECTION INTRODUCTION
========================================= */

function SectionIntro({
    eyebrow,
    title,
    description
}) {

    return (

        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">

                {eyebrow}

            </p>

            <h2 className="m-0! text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.15]! tracking-tight text-ink-strong">

                {title}

            </h2>

            <p className="max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">

                {description}

            </p>

        </div>

    );

}


/* =========================================
   HERO
========================================= */

function Hero() {

    return (

        <section
            aria-labelledby="hero-heading"
            className="
                relative isolate overflow-hidden
                bg-[#101B2B]
                bg-[radial-gradient(ellipse_at_85%_45%,#203e65_0%,transparent_65%)]
            "
        >

            <SignalPattern />


            <div
                className="
                    relative z-10
                    mx-auto flex
                    min-h-[min(760px,100svh)]
                    max-w-app flex-col
                    justify-center
                    px-6 pb-16 pt-32

                    sm:px-10
                    lg:px-12 lg:pb-20 lg:pt-36
                "
            >

                <div className="flex max-w-[780px] flex-col items-start gap-7">

                    <h1
                        id="hero-heading"
                        className="
                            m-0!
                            text-[clamp(2.65rem,5.8vw,5.6rem)]
                            font-medium
                            leading-[1.06]!
                            tracking-[-0.045em]
                            text-white!
                        "
                    >

                        <span className="block">
                            Not everything
                        </span>

                        <span className="block">
                            online is what
                        </span>

                        <span className="block text-[#A8C7FF]">
                            it seems.
                        </span>

                    </h1>


                    <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">

                        Recognise suspicious digital activity,
                        report potential scams and make more
                        informed decisions in your digital world.

                    </p>


                    <div className="mt-2 flex flex-wrap items-center gap-4">

                        <Link
                            to="/report"
                            className={lightButton}
                        >

                            Report an incident

                            <ArrowUpRight
                                size={19}
                                aria-hidden="true"
                            />

                        </Link>

                        <a
                            href="#how-it-works"
                            className={darkOutlineButton}
                        >

                            Discover Ngao

                            <ArrowDown
                                size={17}
                                aria-hidden="true"
                            />

                        </a>

                    </div>

                </div>

            </div>

        </section>

    );

}


/* =========================================
   HOW NGAO WORKS
========================================= */

function HowItWorks() {

    return (

        <section
            id="how-it-works"
            className="scroll-mt-20 bg-panel py-20 sm:py-24"
        >

            <div className="mx-auto max-w-app px-6 lg:px-10">

                <SectionIntro
                    eyebrow="The process"
                    title="From suspicion to understanding."
                    description="A straightforward way to document suspicious digital activity, submit it for assessment and follow what happens next."
                />


                {/* PROCESS STEPS */}

                <div className="mt-12 grid gap-6 md:grid-cols-3">

                    {steps.map(step => {

                        const Icon = step.icon;

                        return (

                            <article
                                key={step.number}
                                className="
                                    group flex min-h-64
                                    flex-col rounded-section
                                    border border-solid border-line
                                    bg-canvas p-7
                                    transition-colors
                                    hover:border-brand
                                "
                            >

                                <div className="flex items-center justify-between">

                                    <span className="font-mono text-sm tracking-wider text-ink-muted">

                                        {step.number} / 03

                                    </span>

                                    <Icon
                                        size={29}
                                        strokeWidth={1.5}
                                        className="text-brand"
                                        aria-hidden="true"
                                    />

                                </div>


                                <div className="mt-auto flex flex-col gap-3 pt-10">

                                    <h3 className="m-0! text-2xl font-semibold tracking-tight">

                                        {step.title}

                                    </h3>

                                    <p className="text-sm leading-relaxed text-ink-muted">

                                        {step.description}

                                    </p>

                                </div>

                            </article>

                        );

                    })}

                </div>


                <div className="mt-8 flex justify-center">

                    <Link
                        to="/report"
                        className={textLink}
                    >

                        Start your report

                        <ArrowRight
                            size={18}
                            aria-hidden="true"
                        />

                    </Link>

                </div>

            </div>

        </section>

    );

}


/* =========================================
   DIGITAL THREATS
========================================= */

function DigitalThreats() {

    return (

        <section className="bg-canvas py-20 sm:py-24">

            <div className="mx-auto max-w-app px-6 lg:px-10">

                <SectionIntro
                    eyebrow="Digital awareness"
                    title="Know what to look out for."
                    description="Digital scams take many forms. Understanding common warning signs can help you make safer decisions online."
                />


                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    {threats.map(threat => {

                        const Icon = threat.icon;

                        return (

                            <article
                                key={threat.number}
                                className="
                                    group flex min-h-72
                                    flex-col rounded-section
                                    border border-solid border-line
                                    bg-panel p-6
                                    transition-colors
                                    hover:border-brand
                                "
                            >

                                <div className="flex items-center justify-between">

                                    <div className="flex size-12 items-center justify-center rounded-xl bg-brand-light text-brand">

                                        <Icon
                                            size={23}
                                            strokeWidth={1.6}
                                            aria-hidden="true"
                                        />

                                    </div>

                                    <span className="font-mono text-xs text-ink-muted">

                                        {threat.number}

                                    </span>

                                </div>


                                <div className="mt-auto flex flex-col gap-3 pt-8">

                                    <p className="text-xs font-semibold uppercase tracking-wider text-brand">

                                        {threat.category}

                                    </p>

                                    <h3 className="m-0! text-xl font-semibold tracking-tight">

                                        {threat.title}

                                    </h3>

                                    <p className="text-sm leading-relaxed text-ink-muted">

                                        {threat.description}

                                    </p>

                                </div>

                            </article>

                        );

                    })}

                </div>


                <div className="mt-8 flex justify-center">

                    <Link
                        to="/contact"
                        className={textLink}
                    >

                        Explore the Help &amp; Safety Centre

                        <ArrowUpRight
                            size={17}
                            aria-hidden="true"
                        />

                    </Link>

                </div>

            </div>

        </section>

    );

}


/* =========================================
   PRACTICAL SAFETY GUIDANCE
========================================= */

function SafetyGuidance() {

    return (

        <section className="bg-panel py-20 sm:py-24">

            <div className="mx-auto max-w-app px-6 lg:px-10">

                <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">


                    {/* EDITORIAL INTRODUCTION */}

                    <div className="flex flex-col items-start gap-6">

                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">

                            Think before you act

                        </p>

                        <h2 className="m-0! text-[clamp(2.2rem,4.3vw,3.8rem)] font-semibold leading-[1.15]! tracking-tight">

                            A moment of caution can make a difference.

                        </h2>

                        <p className="max-w-lg text-base leading-relaxed text-ink-muted">

                            You don't need to be a cybersecurity
                            expert to recognise suspicious activity.
                            Start with a few practical habits
                            that help you make informed decisions.

                        </p>

                        <Link
                            to="/contact"
                            className={textLink}
                        >

                            Find safety guidance

                            <ArrowRight
                                size={18}
                                aria-hidden="true"
                            />

                        </Link>

                    </div>


                    {/* GUIDANCE ITEMS */}

                    <div className="flex flex-col gap-3">

                        {safetyTips.map(tip => {

                            const Icon = tip.icon;

                            return (

                                <article
                                    key={tip.title}
                                    className="
                                        flex items-start gap-5
                                        rounded-section
                                        bg-canvas p-6
                                    "
                                >

                                    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand">

                                        <Icon
                                            size={23}
                                            strokeWidth={1.6}
                                            aria-hidden="true"
                                        />

                                    </div>


                                    <div className="flex flex-col gap-2">

                                        <h3 className="m-0! text-lg font-semibold">

                                            {tip.title}

                                        </h3>

                                        <p className="text-sm leading-relaxed text-ink-muted">

                                            {tip.description}

                                        </p>

                                    </div>

                                </article>

                            );

                        })}

                    </div>

                </div>

            </div>

        </section>

    );

}


/* =========================================
   FINAL CALL TO ACTION
========================================= */

function HomeCallToAction() {

    return (

        <section className="relative isolate overflow-hidden bg-[#101B2B]">

            <SignalPattern compact />


            <div className="relative z-10 mx-auto flex max-w-app flex-col items-center gap-7 px-6 py-20 text-center sm:py-28 lg:px-10">

                <h2 className="m-0! max-w-3xl text-[clamp(2.3rem,5vw,4rem)] font-medium leading-[1.12]! tracking-tight text-white!">

                    Something doesn't feel right?

                </h2>

                <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">

                    You don't need to experience financial
                    loss to report suspicious digital activity.
                    Document what happened and keep track
                    of your report.

                </p>


                <div className="flex flex-wrap justify-center gap-4">

                    <Link
                        to="/report"
                        className={lightButton}
                    >

                        Submit a report

                        <ArrowUpRight
                            size={18}
                            aria-hidden="true"
                        />

                    </Link>

                    <Link
                        to="/about"
                        className={darkOutlineButton}
                    >

                        Learn about Ngao

                        <ArrowRight
                            size={17}
                            aria-hidden="true"
                        />

                    </Link>

                </div>


                <p className="max-w-xl pt-5 text-xs leading-relaxed text-slate-400">

                    Ngao provides preliminary incident
                    assessments as an academic prototype.
                    It does not replace official cybercrime
                    reporting or emergency response services.

                </p>

            </div>

        </section>

    );

}


/* =========================================
   HOME PAGE
========================================= */

function Home() {

    return (

        <main>

            <Hero />

            <HowItWorks />

            <DigitalThreats />

            <SafetyGuidance />

            <HomeCallToAction />

        </main>

    );

}


export default Home;