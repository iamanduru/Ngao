import { useState } from "react";

import { Link } from "react-router-dom";

import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    FileText,
    LockKeyhole,
    Link2Off,
    Info,
    CircleCheck,
    Plus,
    CircleHelp
} from "lucide-react";

import ReportForm from "../components/reports/ReportForm.jsx";

import { apiRequest } from "../services/api.js";


/* =========================================
   CONTEXTUAL SAFETY GUIDANCE
========================================= */

const safetyTips = [
    {
        title: "Keep credentials private.",
        description:
            "Never include passwords, PINs, OTPs or security codes in your report.",
        icon: LockKeyhole
    },
    {
        title: "Avoid further interaction.",
        description:
            "Do not open suspicious links or attachments simply to collect more information.",
        icon: Link2Off
    },
    {
        title: "Provide accurate details.",
        description:
            "Describe what happened without guessing financial losses or assuming an account was compromised.",
        icon: FileText
    }
];


function SafetyPanel() {

    return (

        <aside className="flex min-w-0 flex-col gap-5 xl:sticky xl:top-6 xl:self-start">


            {/* MAIN GUIDANCE */}

            <section className="relative isolate overflow-hidden rounded-section bg-[#101B2B] p-6">

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#a8c7ff08_1px,transparent_1px),linear-gradient(to_bottom,#a8c7ff08_1px,transparent_1px)] bg-size-[32px_32px]"
                />

                <div className="relative z-10 flex flex-col gap-6">

                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8C7FF]">

                        Before you submit

                    </p>

                    <h2 className="m-0! text-2xl font-medium leading-tight! tracking-tight text-white!">

                        Protect your information.

                    </h2>

                    {safetyTips.map(tip => {

                        const Icon = tip.icon;

                        return (

                            <div
                                key={tip.title}
                                className="flex items-start gap-3"
                            >

                                <Icon
                                    size={19}
                                    strokeWidth={1.6}
                                    className="mt-0.5 shrink-0 text-[#A8C7FF]"
                                    aria-hidden="true"
                                />

                                <div className="flex flex-col gap-2">

                                    <h3 className="m-0! text-sm font-semibold text-white!">

                                        {tip.title}

                                    </h3>

                                    <p className="text-xs leading-relaxed text-slate-300">

                                        {tip.description}

                                    </p>

                                </div>

                            </div>

                        );

                    })}

                </div>

            </section>


            {/* HELP */}

            <section className="flex flex-col gap-4 rounded-section bg-panel p-6">

                <CircleHelp
                    size={23}
                    strokeWidth={1.6}
                    className="text-brand"
                    aria-hidden="true"
                />

                <h2 className="m-0! text-lg font-semibold">

                    Not sure what to report?

                </h2>

                <p className="text-sm leading-relaxed text-ink-muted">

                    Find guidance on reporting incidents,
                    recognising warning signs and understanding
                    assessment outcomes.

                </p>

                <Link
                    to="/contact"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand! no-underline hover:underline"
                >

                    Visit the Help Centre

                    <ArrowUpRight size={15} aria-hidden="true" />

                </Link>

            </section>


            {/* PROJECT LIMITATION */}

            <div className="flex items-start gap-3 px-2">

                <Info
                    size={17}
                    className="mt-0.5 shrink-0 text-ink-muted"
                    aria-hidden="true"
                />

                <p className="text-xs leading-relaxed text-ink-muted">

                    Ngao is an academic prototype. Use fictional
                    information for testing. The platform does
                    not replace official cybercrime reporting
                    or emergency response services.

                </p>

            </div>

        </aside>

    );

}


/* =========================================
   REPORT SUBMISSION SUCCESS
========================================= */

function SubmissionSuccess({
    reportId,
    onStartAnother
}) {

    return (

        <section
            role="status"
            className="flex flex-col items-center gap-6 rounded-section bg-panel px-6 py-14 text-center shadow-control sm:px-10 sm:py-20"
        >

            <div className="flex size-20 items-center justify-center rounded-full bg-success-soft text-success">

                <CircleCheck
                    size={40}
                    strokeWidth={1.5}
                    aria-hidden="true"
                />

            </div>

            <h2 className="m-0! text-3xl font-semibold tracking-tight">

                Report submitted successfully.

            </h2>

            <p className="max-w-md text-sm leading-relaxed text-ink-muted">

                Your report has been recorded. You can follow
                its status and view any subsequent assessment
                through your dashboard.

            </p>

            <div className="flex w-full max-w-md flex-col gap-2 rounded-card bg-canvas p-5">

                <span className="text-xs font-semibold text-ink-muted">

                    Report reference

                </span>

                <code className="break-all text-sm text-ink-strong">

                    {reportId}

                </code>

            </div>

            <div className="flex flex-wrap justify-center gap-3">

                <Link
                    to="/dashboard"
                    className="inline-flex min-h-12 items-center justify-center gap-3 rounded-control bg-brand px-6 py-3 text-sm font-semibold text-white! no-underline hover:bg-brand-dark"
                >

                    View my reports

                    <ArrowRight size={18} aria-hidden="true" />

                </Link>

                <button
                    type="button"
                    onClick={onStartAnother}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control border border-solid border-line-strong bg-panel px-5 py-3 text-sm font-semibold text-ink hover:bg-panel-muted"
                >

                    <Plus size={17} aria-hidden="true" />

                    Report another incident

                </button>

            </div>

        </section>

    );

}


/* =========================================
   REPORT SCAM PAGE
========================================= */

function ReportScam() {

    const [submitError, setSubmitError] = useState("");

    const [submittedReportId, setSubmittedReportId] =
        useState("");


    async function handleSave(payload) {

        setSubmitError("");

        try {

            const createdReport = await apiRequest(
                "/reports",
                {
                    method: "POST",
                    body: payload
                }
            );

            setSubmittedReportId(createdReport.id);

            return true;

        } catch (error) {

            if (error.status === 401) {

                setSubmitError(
                    "Your session has expired. Please sign in again."
                );

            } else if (error.status === 403) {

                setSubmitError(
                    "Unable to submit this report. Verify your account session and try again."
                );

            } else {

                setSubmitError(
                    error.message ||
                    "Unable to submit the report. Please try again."
                );

            }

            return false;

        }

    }


    function startAnotherReport() {

        setSubmitError("");

        setSubmittedReportId("");

    }


    return (

        <main className="mx-auto max-w-app px-5 py-8 sm:px-8 sm:py-10 lg:px-10">


            {/* BACK NAVIGATION */}

            <Link
                to="/dashboard"
                className="mb-7 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-ink-muted! no-underline hover:text-brand!"
            >

                <ArrowLeft size={17} aria-hidden="true" />

                Back to dashboard

            </Link>


            {/* PAGE HEADING */}

            <header className="mb-9 flex flex-col gap-4">

                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">

                    Report an incident

                </p>

                <h1 className="m-0! text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight! tracking-tight">

                    Tell us what happened.

                </h1>

                <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">

                    Document the suspicious digital activity
                    you encountered. Provide the information
                    you have, even if no financial loss or
                    confirmed harm has occurred.

                </p>

            </header>


            {/* REPORTING WORKSPACE */}

            <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_280px]">

                {submittedReportId ? (

                    <SubmissionSuccess
                        reportId={submittedReportId}
                        onStartAnother={startAnotherReport}
                    />

                ) : (

                    <ReportForm
                        onSave={handleSave}
                        submitError={submitError}
                    />

                )}

                <SafetyPanel />

            </div>

        </main>

    );

}


export default ReportScam;
