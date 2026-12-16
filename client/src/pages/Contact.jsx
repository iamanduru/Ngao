import { useState } from "react";

import { Link } from "react-router-dom";

import {
    Search,
    X,
    Plus,
    ArrowUpRight,
    ArrowRight,
    FileText,
    LayoutDashboard,
    CircleHelp,
    CreditCard,
    LockKeyhole,
    AlertTriangle,
    SearchX,
    Info
} from "lucide-react";


/* =========================================
   HELP CATEGORIES
========================================= */

const categories = [
    "All topics",
    "Getting started",
    "Reporting",
    "My reports",
    "Account access",
    "Digital safety"
];


/* =========================================
   KNOWLEDGE BASE
========================================= */

const helpTopics = [
    {
        category: "Getting started",
        question: "What is Ngao?",
        answer:
            "Ngao is an academic digital safety platform that allows people to document suspected scams, phishing attempts and suspicious digital activity for preliminary assessment."
    },
    {
        category: "Getting started",
        question: "Is Ngao an official cybercrime reporting service?",
        answer:
            "No. Ngao is an academic software engineering prototype. It does not replace official cybercrime reporting, law enforcement or emergency response services."
    },
    {
        category: "Reporting",
        question: "What types of incidents can I report?",
        answer:
            "You can report phishing, fake job offers, impersonation, payment scams, investment scams, fake online stores, account takeover attempts and other suspicious digital interactions."
    },
    {
        category: "Reporting",
        question: "Do I need to lose money before submitting a report?",
        answer:
            "No. You can report suspicious digital activity even when no financial loss or confirmed harm has occurred."
    },
    {
        category: "Reporting",
        question: "What information should I include in a report?",
        answer:
            "Provide a clear description of what happened, the communication platform, relevant dates, the suspected sender and any warning signs you observed. Include only information that is relevant and safe to share."
    },
    {
        category: "My reports",
        question: "Can I edit or delete my report?",
        answer:
            "Yes. Reports can be edited or deleted while their status is Submitted. Once an analyst begins reviewing a report, editing and deletion are no longer available."
    },
    {
        category: "My reports",
        question: "How do I track my report?",
        answer:
            "Sign in to your reporter account and open My Dashboard. You can view your submitted reports, investigation statuses and assessment outcomes."
    },
    {
        category: "My reports",
        question: "What do the investigation statuses mean?",
        answer:
            "Submitted means the report is awaiting review. Under Review means the assessment process has started. Resolved means an analyst has completed the assessment."
    },
    {
        category: "My reports",
        question: "Does a suspicious assessment confirm criminal activity?",
        answer:
            "No. Ngao provides preliminary assessments based on available information. These assessments do not constitute official findings of fraud or criminal activity."
    },
    {
        category: "Account access",
        question: "Can I register as an analyst?",
        answer:
            "No. Analyst accounts are restricted and provisioned by an authorised system administrator."
    },
    {
        category: "Account access",
        question: "Can I recover a forgotten password?",
        answer:
            "Automated password recovery is not currently available in this academic prototype."
    },
    {
        category: "Digital safety",
        question: "What information should I avoid sharing?",
        answer:
            "Never submit passwords, PINs, one-time passwords, private keys, security codes, complete payment card details or unnecessary personal information."
    },
    {
        category: "Digital safety",
        question: "Should I open a suspicious link to gather evidence?",
        answer:
            "No. Avoid opening suspicious links or attachments. Do not interact further with a suspected scammer simply to collect information for your report."
    },
    {
        category: "Digital safety",
        question: "What should I do if I have already lost money?",
        answer:
            "Contact your bank or payment service provider through its official support channels as soon as possible. Where appropriate, report the incident to your local law enforcement or official cybercrime reporting authority."
    }
];


/* =========================================
   QUICK ACCESS
========================================= */

const quickActions = [
    {
        title: "Report an incident",
        description:
            "Document suspicious digital activity through our guided reporting process.",
        to: "/report",
        action: "Start a report",
        icon: FileText
    },
    {
        title: "Track your reports",
        description:
            "View submitted incidents, review statuses and assessment outcomes.",
        to: "/dashboard",
        action: "Open My Dashboard",
        icon: LayoutDashboard
    },
    {
        title: "Understand Ngao",
        description:
            "Learn about the platform, its purpose and its current capabilities.",
        to: "/about",
        action: "About Ngao",
        icon: CircleHelp
    }
];


const safetyGuidance = [
    {
        title: "Experienced financial loss?",
        description:
            "Contact your bank or payment provider immediately through its official support channels. Where appropriate, report the incident to the relevant authorities.",
        icon: CreditCard
    },
    {
        title: "Protect your account information.",
        description:
            "Never share passwords, PINs, OTPs or security codes. If credentials may have been exposed, secure the affected accounts through official channels.",
        icon: LockKeyhole
    },
    {
        title: "Avoid interacting further.",
        description:
            "Do not open suspicious links, download unfamiliar attachments or continue communicating with a suspected scammer to collect evidence.",
        icon: AlertTriangle
    }
];


const textLink = `
    inline-flex min-h-11 items-center gap-2
    text-sm font-semibold text-brand!
    no-underline transition-colors hover:underline
`;


/* =========================================
   HELP CENTRE HERO
========================================= */

function HelpHero({ query, onQueryChange }) {

    return (

        <section className="relative isolate overflow-hidden bg-[#101B2B]">

            {/* MATHEMATICAL BACKGROUND */}

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#a8c7ff0d_1px,transparent_1px),linear-gradient(to_bottom,#a8c7ff0d_1px,transparent_1px)] bg-size-[36px_36px]"
            />

            <svg
                aria-hidden="true"
                viewBox="0 0 1000 500"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full max-w-none! opacity-25"
                preserveAspectRatio="xMidYMid slice"
            >

                {Array.from({ length: 22 }, (_, index) => (

                    <ellipse
                        key={index}
                        cx="900"
                        cy="250"
                        rx={80 + index * 17}
                        ry={40 + index * 12}
                        transform={`rotate(${index * 3 - 35} 900 250)`}
                        stroke="#A8C7FF"
                        strokeWidth="1"
                    />

                ))}

            </svg>

            <div className="relative z-10 mx-auto flex max-w-app flex-col items-center gap-6 px-6 py-20 text-center sm:py-24 lg:px-10">

                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A8C7FF]">

                    Help &amp; Safety Centre

                </p>

                <h1 className="m-0! text-[clamp(2.7rem,6vw,5rem)] font-medium leading-[1.1]! tracking-[-0.045em] text-white!">

                    How can we help you?

                </h1>

                <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">

                    Find answers, understand your reports and
                    make more informed decisions about your
                    digital safety.

                </p>


                {/* WORKING SEARCH */}

                <div
                    role="search"
                    aria-label="Help centre search"
                    className="mt-3 flex w-full max-w-2xl items-center gap-3 rounded-xl bg-white px-5 py-2 shadow-floating"
                >

                    <Search
                        size={22}
                        strokeWidth={1.7}
                        className="shrink-0 text-brand"
                        aria-hidden="true"
                    />

                    <label
                        htmlFor="help-search"
                        className="sr-only"
                    >

                        Search help topics

                    </label>

                    <input
                        id="help-search"
                        type="search"
                        value={query}
                        onChange={event =>
                            onQueryChange(event.target.value)
                        }
                        placeholder="Search reports, accounts, safety..."
                        autoComplete="off"
                        className="
                            min-w-0 flex-1
                            border-0! bg-transparent!
                            px-1! py-3!
                            text-base text-ink-strong
                            shadow-none!
                            focus-visible:outline-2!
                            [&::-webkit-search-cancel-button]:hidden
                        "
                    />

                    {query && (

                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => onQueryChange("")}
                            className="flex size-9 shrink-0 items-center justify-center rounded-control border-0 bg-panel-muted text-ink-muted hover:bg-slate-200"
                        >

                            <X
                                size={18}
                                aria-hidden="true"
                            />

                        </button>

                    )}

                </div>

                <p className="text-xs text-slate-300">

                    Search our frequently asked questions
                    and platform guidance.

                </p>

            </div>

        </section>

    );

}


/* =========================================
   QUICK ACTION CARDS
========================================= */

function QuickAccess() {

    return (

        <section
            aria-label="Quick access"
            className="bg-panel py-14 sm:py-20"
        >

            <div className="mx-auto grid max-w-app gap-5 px-6 md:grid-cols-3 lg:px-10">

                {quickActions.map(item => {

                    const Icon = item.icon;

                    return (

                        <article
                            key={item.title}
                            className="flex flex-col items-start gap-5 rounded-section bg-canvas p-7"
                        >

                            <div className="flex size-12 items-center justify-center rounded-xl bg-brand-light text-brand">

                                <Icon
                                    size={24}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />

                            </div>

                            <h2 className="m-0! text-xl font-semibold">

                                {item.title}

                            </h2>

                            <p className="text-sm leading-relaxed text-ink-muted">

                                {item.description}

                            </p>

                            <Link
                                to={item.to}
                                className={`mt-auto ${textLink}`}
                            >

                                {item.action}

                                <ArrowUpRight
                                    size={16}
                                    aria-hidden="true"
                                />

                            </Link>

                        </article>

                    );

                })}

            </div>

        </section>

    );

}


/* =========================================
   REUSABLE FAQ ITEM
========================================= */

function HelpQuestion({ topic }) {

    return (

        <details className="group rounded-card bg-panel shadow-control">

            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 px-5 py-5 sm:px-7 [&::-webkit-details-marker]:hidden">

                <div className="flex min-w-0 flex-col gap-2">

                    <span className="text-xs font-medium text-brand">

                        {topic.category}

                    </span>

                    <span className="text-base font-semibold leading-relaxed text-ink-strong">

                        {topic.question}

                    </span>

                </div>

                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-canvas text-brand transition-colors group-open:bg-brand-light">

                    <Plus
                        size={19}
                        strokeWidth={1.7}
                        className="transition-transform group-open:rotate-45 motion-reduce:transition-none"
                        aria-hidden="true"
                    />

                </div>

            </summary>

            <div className="px-5 pb-6 sm:px-7">

                <p className="max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">

                    {topic.answer}

                </p>

            </div>

        </details>

    );

}


/* =========================================
   SEARCHABLE KNOWLEDGE BASE
========================================= */

function KnowledgeBase({
    query,
    category,
    onCategoryChange,
    onReset
}) {

    const searchTerm = query.trim().toLowerCase();

    const matchingTopics = helpTopics.filter(topic => {

        const matchesCategory =
            category === "All topics" ||
            topic.category === category;

        const searchableContent = [
            topic.category,
            topic.question,
            topic.answer
        ].join(" ").toLowerCase();

        return (
            matchesCategory &&
            searchableContent.includes(searchTerm)
        );

    });


    return (

        <section
            id="help-questions"
            className="scroll-mt-24 bg-canvas py-16 sm:py-24"
        >

            <div className="mx-auto max-w-app px-6 lg:px-10">

                {/* SECTION INTRO */}

                <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">

                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">

                        Knowledge base

                    </p>

                    <h2 className="m-0! text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-tight! tracking-tight">

                        Find the answers you need.

                    </h2>

                    <p className="max-w-xl text-base leading-relaxed text-ink-muted">

                        Browse help topics or use the search
                        function to find information relevant
                        to your situation.

                    </p>

                </div>


                <div className="mt-12 grid gap-8 lg:grid-cols-[225px_minmax(0,1fr)] lg:gap-12">

                    {/* CATEGORY NAVIGATION */}

                    <aside className="lg:sticky lg:top-28 lg:self-start">

                        <h3 className="mb-4 text-sm font-semibold">

                            Browse by topic

                        </h3>

                        <div
                            role="group"
                            aria-label="Filter help topics"
                            className="flex flex-wrap gap-2 lg:flex-col"
                        >

                            {categories.map(item => {

                                const selected =
                                    category === item;

                                const count =
                                    item === "All topics"
                                        ? helpTopics.length
                                        : helpTopics.filter(
                                            topic => topic.category === item
                                        ).length;

                                return (

                                    <button
                                        key={item}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() =>
                                            onCategoryChange(item)
                                        }
                                        className={`
                                            flex min-h-11 items-center
                                            justify-between gap-3
                                            rounded-control
                                            border-0 px-4 py-3
                                            text-left text-sm font-medium
                                            transition-colors

                                            ${selected
                                                ? "bg-[#101B2B] text-white"
                                                : "bg-panel text-ink hover:bg-brand-light"
                                            }
                                        `}
                                    >

                                        {item}

                                        <span className={`
                                            text-xs tabular-nums
                                            ${selected
                                                ? "text-slate-300"
                                                : "text-ink-muted"
                                            }
                                        `}>

                                            {count}

                                        </span>

                                    </button>

                                );

                            })}

                        </div>

                    </aside>


                    {/* FAQ RESULTS */}

                    <div className="min-w-0">

                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                            <h3 className="m-0! text-xl font-semibold">

                                {category === "All topics"
                                    ? "Frequently asked questions"
                                    : category}

                            </h3>

                            <span
                                role="status"
                                className="text-sm text-ink-muted"
                            >

                                {matchingTopics.length}{" "}

                                {matchingTopics.length === 1
                                    ? "result"
                                    : "results"}

                            </span>

                        </div>


                        {matchingTopics.length > 0 ? (

                            <div
                                key={`${category}-${searchTerm}`}
                                className="flex flex-col gap-3"
                            >

                                {matchingTopics.map(topic => (

                                    <HelpQuestion
                                        key={topic.question}
                                        topic={topic}
                                    />

                                ))}

                            </div>

                        ) : (

                            <div className="flex min-h-64 flex-col items-center justify-center gap-5 rounded-section bg-panel p-8 text-center">

                                <SearchX
                                    size={40}
                                    strokeWidth={1.3}
                                    className="text-ink-muted"
                                    aria-hidden="true"
                                />

                                <h3 className="m-0! text-2xl font-semibold">

                                    No matching questions

                                </h3>

                                <p className="max-w-sm text-sm leading-relaxed text-ink-muted">

                                    Try another search term or
                                    select a different topic.

                                </p>

                                <button
                                    type="button"
                                    onClick={onReset}
                                    className="min-h-11 rounded-control border-0 bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
                                >

                                    Clear search and filters

                                </button>

                            </div>

                        )}

                    </div>

                </div>

            </div>

        </section>

    );

}


/* =========================================
   IMMEDIATE SAFETY GUIDANCE
========================================= */

function SafetyGuidance() {

    return (

        <section className="bg-panel py-20 sm:py-24">

            <div className="mx-auto max-w-app px-6 lg:px-10">

                <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">

                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">

                        Take the right next step

                    </p>

                    <h2 className="m-0! text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-tight! tracking-tight">

                        Concerned about a digital incident?

                    </h2>

                    <p className="max-w-xl text-base leading-relaxed text-ink-muted">

                        Prioritise your safety and protect your
                        accounts before gathering additional
                        information for a report.

                    </p>

                </div>

                <div className="mt-12 grid gap-6 md:grid-cols-3">

                    {safetyGuidance.map(item => {

                        const Icon = item.icon;

                        return (

                            <article
                                key={item.title}
                                className="flex flex-col items-start gap-5 rounded-section bg-canvas p-7"
                            >

                                <div className="flex size-12 items-center justify-center rounded-xl bg-brand-light text-brand">

                                    <Icon
                                        size={24}
                                        strokeWidth={1.6}
                                        aria-hidden="true"
                                    />

                                </div>

                                <h3 className="m-0! text-xl font-semibold">

                                    {item.title}

                                </h3>

                                <p className="text-sm leading-relaxed text-ink-muted">

                                    {item.description}

                                </p>

                            </article>

                        );

                    })}

                </div>

            </div>

        </section>

    );

}


/* =========================================
   FINAL HELP CENTRE ACTION
========================================= */

function HelpCentreFooter() {

    return (

        <section className="bg-canvas py-16 sm:py-24">

            <div className="mx-auto max-w-app px-6 lg:px-10">

                <div className="relative isolate overflow-hidden rounded-section bg-[#101B2B] px-7 py-12 sm:px-12 sm:py-16">

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-size-[36px_36px]"
                    />

                    <div className="relative z-10 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">

                        <div className="flex flex-col gap-5">

                            <h2 className="m-0! text-3xl font-medium leading-tight! tracking-tight text-white! sm:text-4xl">

                                Received something suspicious?

                            </h2>

                            <p className="max-w-xl text-base leading-relaxed text-slate-300">

                                Use Ngao's reporting portal to
                                document the incident and keep
                                track of your report.

                            </p>

                        </div>

                        <div className="flex flex-wrap items-center gap-5 lg:justify-end">

                            <Link
                                to="/report"
                                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-control bg-white px-6 py-3 text-sm font-semibold text-midnight! no-underline hover:bg-blue-100"
                            >

                                Report an incident

                                <ArrowUpRight
                                    size={18}
                                    aria-hidden="true"
                                />

                            </Link>

                            <Link
                                to="/dashboard"
                                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white! no-underline hover:underline"
                            >

                                My Dashboard

                                <ArrowRight
                                    size={17}
                                    aria-hidden="true"
                                />

                            </Link>

                        </div>

                    </div>

                </div>


                {/* SERVICE LIMITATIONS */}

                <div className="mx-auto mt-8 flex max-w-3xl items-start justify-center gap-3">

                    <Info
                        size={18}
                        className="mt-0.5 shrink-0 text-ink-muted"
                        aria-hidden="true"
                    />

                    <p className="text-xs leading-relaxed text-ink-muted">

                        Ngao is an academic prototype. Live customer
                        support, automated account recovery and
                        emergency response services are not
                        currently available.

                    </p>

                </div>

            </div>

        </section>

    );

}


/* =========================================
   HELP AND SAFETY CENTRE
========================================= */

function Contact() {

    const [query, setQuery] = useState("");

    const [category, setCategory] =
        useState("All topics");


    function handleQueryChange(value) {

        setQuery(value);

        setCategory("All topics");

    }


    function resetFilters() {

        setQuery("");

        setCategory("All topics");

    }


    return (

        <main>

            <HelpHero
                query={query}
                onQueryChange={handleQueryChange}
            />

            <QuickAccess />

            <KnowledgeBase
                query={query}
                category={category}
                onCategoryChange={setCategory}
                onReset={resetFilters}
            />

            <SafetyGuidance />

            <HelpCentreFooter />

        </main>

    );

}


export default Contact;