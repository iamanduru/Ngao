import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    ArrowDown,
    Compass,
    Globe2,
    FileText,
    ScanSearch,
    Activity,
    UsersRound,
    LockKeyhole,
    Eye,
    Info
} from "lucide-react";


/* =========================================
   PLATFORM CAPABILITIES
========================================= */

const capabilities = [
    {
        number: "01",
        title: "Document suspicious activity",
        description:
            "Create structured reports about suspicious messages, emails, links and other digital interactions.",
        icon: FileText
    },
    {
        number: "02",
        title: "Support incident assessment",
        description:
            "Provide authorised safety analysts with relevant incident information for preliminary assessment.",
        icon: ScanSearch
    },
    {
        number: "03",
        title: "Follow what happens next",
        description:
            "Track submitted reports, review assessment outcomes and understand common digital safety risks.",
        icon: Activity
    }
];


const principles = [
    {
        title: "People first",
        description:
            "Digital safety tools should be understandable and accessible, regardless of a person's technical knowledge.",
        icon: UsersRound
    },
    {
        title: "Responsible data handling",
        description:
            "We encourage reporters to provide relevant incident information without exposing passwords, security codes or unnecessary personal details.",
        icon: LockKeyhole
    },
    {
        title: "Clarity over assumptions",
        description:
            "An assessment should reflect the information available. Suspicion alone does not establish that a crime has occurred.",
        icon: Eye
    }
];


const textLink = `
    inline-flex min-h-11 items-center gap-3
    text-sm font-semibold text-brand!
    no-underline transition-colors hover:underline
`;


const primaryAction = `
    inline-flex min-h-12 items-center justify-center
    gap-3 rounded-control bg-brand px-6 py-3
    text-sm font-semibold text-white!
    no-underline transition-colors hover:bg-brand-dark
`;


/* =========================================
   SIGNATURE WAVE PATTERN
========================================= */

function WavePattern() {

    return (

        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
        >

            <div className="absolute inset-0 bg-[linear-gradient(to_right,#a8c7ff0a_1px,transparent_1px),linear-gradient(to_bottom,#a8c7ff0a_1px,transparent_1px)] bg-size-[36px_36px]" />

            <svg
                viewBox="0 0 1000 600"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full max-w-none! opacity-50"
            >

                {Array.from({ length: 30 }, (_, index) => (

                    <path
                        key={index}
                        d={`
                            M -100 ${180 + index * 11}
                            C 200 ${-160 + index * 14},
                              370 ${720 - index * 8},
                              640 ${250 + index * 4}
                            S 980 ${-80 + index * 9},
                              1150 ${290 + index * 10}
                        `}
                        stroke="#A8C7FF"
                        strokeWidth="0.9"
                        opacity={0.18 + index * 0.016}
                    />

                ))}

            </svg>

            <div className="absolute inset-0 bg-[linear-gradient(90deg,#101b2b_0%,#101b2bd9_35%,transparent_100%)]" />

        </div>

    );

}


/* =========================================
   ABOUT HERO
========================================= */

function AboutHero() {

    return (

        <section className="relative isolate overflow-hidden bg-[#101B2B]">

            <WavePattern />

            <div className="relative z-10 mx-auto flex min-h-[460px] max-w-app flex-col items-start justify-center gap-7 px-6 py-20 sm:px-10 lg:min-h-[540px] lg:px-12">

                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A8C7FF]">
                    About Ngao
                </p>

                <h1 className="m-0! max-w-4xl text-[clamp(2.7rem,5.8vw,5.3rem)] font-medium leading-[1.08]! tracking-[-0.045em] text-white!">

                    A more informed digital world begins with{" "}

                    <span className="text-[#A8C7FF]">
                        understanding.
                    </span>

                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">

                    Ngao is a digital scam reporting and
                    incident assessment platform that helps
                    people document suspicious digital activity,
                    understand potential threats and make
                    more informed decisions.

                </p>

                <a
                    href="#our-story"
                    className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold text-white! no-underline hover:underline"
                >

                    Discover our purpose

                    <ArrowDown
                        size={18}
                        aria-hidden="true"
                    />

                </a>

            </div>

        </section>

    );

}


/* =========================================
   THE PROBLEM
========================================= */

function OurStory() {

    return (

        <section
            id="our-story"
            className="scroll-mt-24 bg-panel py-20 sm:py-28"
        >

            <div className="mx-auto grid max-w-app gap-10 px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-24 lg:px-10">

                <div className="flex flex-col items-start gap-5">

                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                        Why we exist
                    </p>

                    <h2 className="m-0! text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.15]! tracking-tight">

                        Uncertainty shouldn't stop you from
                        taking action.

                    </h2>

                    <span
                        aria-hidden="true"
                        className="font-mono text-7xl font-light tracking-tighter text-slate-200"
                    >
                        01.
                    </span>

                </div>

                <div className="flex flex-col gap-6 text-base leading-relaxed text-ink-muted sm:text-lg">

                    <p>

                        Digital scams are not always easy to recognise.
                        A suspicious interaction may look like an ordinary
                        message from a bank, an employer, a government
                        institution or someone you know.

                    </p>

                    <p>

                        These interactions take place across email,
                        WhatsApp, SMS, social media, websites and
                        other digital communication channels.

                        People may recognise that something feels
                        wrong without knowing what action to take.

                    </p>

                    <p>

                        Ngao addresses this uncertainty by providing
                        a structured way to document suspicious
                        activity, submit it for preliminary assessment
                        and follow the status of a report.

                    </p>

                    <p className="text-xl font-semibold leading-relaxed text-ink-strong">

                        Digital safety should not require everyone
                        to be a cybersecurity expert.

                    </p>

                </div>

            </div>

        </section>

    );

}


/* =========================================
   MISSION AND VISION
========================================= */

function OurPurpose() {

    return (

        <section className="bg-canvas py-20 sm:py-24">

            <div className="mx-auto max-w-app px-6 lg:px-10">

                <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">

                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                        Our purpose
                    </p>

                    <h2 className="m-0! text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.15]! tracking-tight">

                        What we are working towards.

                    </h2>

                    <p className="max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">

                        A digital environment where people are better
                        equipped to recognise uncertainty, seek
                        information and respond responsibly.

                    </p>

                </div>

                <div className="mt-12 grid gap-6 md:grid-cols-2">

                    {/* MISSION */}

                    <article className="flex min-h-80 flex-col items-start gap-6 rounded-section bg-[#101B2B] p-8 sm:p-10">

                        <Compass
                            size={36}
                            strokeWidth={1.3}
                            className="text-[#A8C7FF]"
                            aria-hidden="true"
                        />

                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A8C7FF]">
                            Our mission
                        </p>

                        <h3 className="m-0! text-3xl font-medium leading-tight! tracking-tight text-white!">

                            Make digital safety easier
                            to understand.

                        </h3>

                        <p className="mt-auto text-base leading-relaxed text-slate-300">

                            Provide an approachable platform for
                            reporting suspicious digital activity
                            while improving awareness of scam and
                            phishing warning signs.

                        </p>

                    </article>


                    {/* VISION */}

                    <article className="flex min-h-80 flex-col items-start gap-6 rounded-section bg-panel p-8 shadow-control sm:p-10">

                        <Globe2
                            size={36}
                            strokeWidth={1.3}
                            className="text-brand"
                            aria-hidden="true"
                        />

                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                            Our vision
                        </p>

                        <h3 className="m-0! text-3xl font-semibold leading-tight! tracking-tight">

                            More informed and safer
                            digital communities.

                        </h3>

                        <p className="mt-auto text-base leading-relaxed text-ink-muted">

                            Contribute towards digital spaces
                            where people can recognise suspicious
                            activity, make informed decisions and
                            practise safer online behaviour.

                        </p>

                    </article>

                </div>

            </div>

        </section>

    );

}


/* =========================================
   WHAT NGAO DOES
========================================= */

function PlatformCapabilities() {

    return (

        <section className="bg-panel py-20 sm:py-28">

            <div className="mx-auto max-w-app px-6 lg:px-10">

                <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">

                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                        Our approach
                    </p>

                    <h2 className="m-0! text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.15]! tracking-tight">

                        Turning information into understanding.

                    </h2>

                    <p className="max-w-xl text-base leading-relaxed text-ink-muted">

                        A connected reporting experience designed
                        around clarity, accessibility and informed
                        decision-making.

                    </p>

                </div>

                <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">

                    {capabilities.map(item => {

                        const Icon = item.icon;

                        return (

                            <article
                                key={item.number}
                                className="flex flex-col items-start gap-5"
                            >

                                <div className="flex w-full items-center justify-between">

                                    <div className="flex size-14 items-center justify-center rounded-xl bg-brand-light text-brand">

                                        <Icon
                                            size={27}
                                            strokeWidth={1.5}
                                            aria-hidden="true"
                                        />

                                    </div>

                                    <span className="font-mono text-sm text-ink-muted">
                                        {item.number}
                                    </span>

                                </div>

                                <h3 className="m-0! text-2xl font-semibold tracking-tight">

                                    {item.title}

                                </h3>

                                <p className="text-base leading-relaxed text-ink-muted">

                                    {item.description}

                                </p>

                            </article>

                        );

                    })}

                </div>

                <div className="mt-12 flex justify-center">

                    <Link
                        to="/report"
                        className={textLink}
                    >

                        Explore the reporting experience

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
   DESIGN AND SAFETY PRINCIPLES
========================================= */

function OurPrinciples() {

    return (

        <section className="bg-canvas py-20 sm:py-24">

            <div className="mx-auto grid max-w-app gap-12 px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-20 lg:px-10">

                <div className="flex flex-col items-start gap-6">

                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                        What guides us
                    </p>

                    <h2 className="m-0! text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.15]! tracking-tight">

                        Built around responsible reporting.

                    </h2>

                    <p className="max-w-lg text-base leading-relaxed text-ink-muted">

                        Ngao's approach recognises the importance
                        of protecting people, respecting sensitive
                        information and communicating assessments
                        responsibly.

                    </p>

                </div>

                <div className="flex flex-col gap-4">

                    {principles.map(principle => {

                        const Icon = principle.icon;

                        return (

                            <article
                                key={principle.title}
                                className="flex items-start gap-5 rounded-section bg-panel p-6"
                            >

                                <Icon
                                    size={27}
                                    strokeWidth={1.5}
                                    className="mt-1 shrink-0 text-brand"
                                    aria-hidden="true"
                                />

                                <div className="flex flex-col gap-3">

                                    <h3 className="m-0! text-xl font-semibold">

                                        {principle.title}

                                    </h3>

                                    <p className="text-sm leading-relaxed text-ink-muted">

                                        {principle.description}

                                    </p>

                                </div>

                            </article>

                        );

                    })}

                </div>

            </div>

        </section>

    );

}


/* =========================================
   PROJECT SCOPE
========================================= */

function ProjectScope() {

    return (

        <section className="bg-panel py-20 sm:py-24">

            <div className="mx-auto max-w-app px-6 lg:px-10">

                <div className="grid gap-8 rounded-section bg-brand-light p-7 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">

                    <div className="flex flex-col items-start gap-5">

                        <Info
                            size={28}
                            strokeWidth={1.5}
                            className="text-brand"
                            aria-hidden="true"
                        />

                        <h2 className="m-0! text-3xl font-semibold leading-tight! tracking-tight">

                            Understanding Ngao's scope.

                        </h2>

                    </div>

                    <div className="flex flex-col gap-4 text-base leading-relaxed text-ink">

                        <p>

                            Ngao is currently an academic software
                            engineering prototype designed to
                            demonstrate secure reporting and
                            incident assessment workflows.

                        </p>

                        <p>

                            Assessments are preliminary and based
                            on the submitted information. They do
                            not constitute official findings of fraud
                            or criminal activity.

                        </p>

                        <p>

                            Use fictional information when testing
                            the platform. Ngao does not replace
                            official cybercrime reporting, law
                            enforcement or emergency response services.

                        </p>

                    </div>

                </div>

                <div className="mt-14 flex flex-col items-center gap-6 text-center">

                    <h2 className="m-0! text-3xl font-semibold tracking-tight sm:text-4xl">

                        Take a more informed approach to digital safety.

                    </h2>

                    <div className="flex flex-wrap justify-center gap-4">

                        <Link
                            to="/report"
                            className={primaryAction}
                        >

                            Report an incident

                            <ArrowUpRight
                                size={18}
                                aria-hidden="true"
                            />

                        </Link>

                        <Link
                            to="/contact"
                            className={textLink}
                        >

                            Visit the Help Centre

                            <ArrowRight
                                size={18}
                                aria-hidden="true"
                            />

                        </Link>

                    </div>

                </div>

            </div>

        </section>

    );

}


/* =========================================
   ABOUT PAGE
========================================= */

function About() {

    return (

        <main>

            <AboutHero />

            <OurStory />

            <OurPurpose />

            <PlatformCapabilities />

            <OurPrinciples />

            <ProjectScope />

        </main>

    );

}


export default About;