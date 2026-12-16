import {
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import {
    Search,
    RefreshCw,
    ArrowLeft,
    ArrowRight,
    ClipboardList,
    CircleAlert,
    CircleCheck,
    LoaderCircle,
    FileText,
    Info,
    X,
    Check
} from "lucide-react";

import { apiRequest } from "../services/api.js";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { formatDate } from "../utils/formatDate.js";

import {
    scamCategories,
    platforms,
    impactTypes,
    paymentMethods,
    warningSigns
} from "../schemas/reportSchema.js";


/* =========================================
   INVESTIGATION CONFIGURATION
========================================= */

const reportStatuses = {
    SUBMITTED: "Submitted",
    UNDER_REVIEW: "Under Review",
    RESOLVED: "Resolved",
    WITHDRAWN: "Withdrawn"
};

const assessmentLabels = {
    NOT_ASSESSED: "Not yet assessed",
    SUSPICIOUS: "Suspicious",
    NOT_SUSPICIOUS: "Not suspicious",
    INCONCLUSIVE: "Inconclusive"
};

const finalOutcomes = {
    SUSPICIOUS: "Suspicious",
    NOT_SUSPICIOUS: "Not suspicious",
    INCONCLUSIVE: "Inconclusive"
};

const assessmentStyles = {
    NOT_ASSESSED: "text-ink-muted",
    SUSPICIOUS: "text-danger",
    NOT_SUSPICIOUS: "text-success",
    INCONCLUSIVE: "text-warning"
};

const outcomeDescriptions = {
    SUSPICIOUS:
        "The reported information indicates suspicious activity.",

    NOT_SUSPICIOUS:
        "The available information does not indicate suspicious activity.",

    INCONCLUSIVE:
        "There is insufficient information to reach a reliable assessment."
};


/* =========================================
   SHARED TAILWIND STYLES
========================================= */

const primaryAction = `
    inline-flex min-h-11 items-center justify-center
    gap-2 rounded-control border-0 bg-brand
    px-5 py-3 text-sm font-semibold text-white!
    no-underline transition-colors
    hover:bg-brand-dark
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const secondaryAction = `
    inline-flex min-h-11 items-center justify-center
    gap-2 rounded-control border-0 bg-panel-muted
    px-4 py-2.5 text-sm font-medium text-ink!
    transition-colors hover:bg-line
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const textAction = `
    inline-flex min-h-10 items-center justify-center
    gap-2 rounded-control border-0 bg-transparent
    px-3 py-2 text-sm font-medium text-brand!
    hover:bg-brand-light
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const filterClass = `
    min-h-12! w-full! rounded-control!
    border-0! bg-canvas! px-4! text-sm
`;


/* =========================================
   API FUNCTIONS
========================================= */

async function fetchAllReports() {

    const data = await apiRequest("/reports");

    if (!Array.isArray(data)) {
        throw new Error(
            "The server returned an unexpected report response."
        );
    }

    return data;
}


function getErrorMessage(error, fallback) {

    if (error.status === 401) {
        return "Your session has expired. Please sign in again.";
    }

    if (error.status === 403) {
        return "Access denied. Verify your analyst session.";
    }

    return error.message || fallback;
}


/* =========================================
   ASSESSMENT LABEL
========================================= */

function AssessmentLabel({ outcome }) {

    return (
        <span
            className={`
                text-sm font-medium
                ${assessmentStyles[outcome] ?? "text-ink-muted"}
            `}
        >
            {assessmentLabels[outcome] ?? "Not available"}
        </span>
    );
}


/* =========================================
   INVESTIGATION STATISTICS
========================================= */

function InvestigationStatistics({ reports }) {

    const statistics = [
        {
            label: "Total incidents",
            value: reports?.length,
            description: "All recorded reports",
            style: "text-ink-strong"
        },
        {
            label: "Awaiting review",
            value: reports?.filter(
                report => report.status === "SUBMITTED"
            ).length,
            description: "Newly submitted reports",
            style: "text-brand"
        },
        {
            label: "Under review",
            value: reports?.filter(
                report => report.status === "UNDER_REVIEW"
            ).length,
            description: "Review in progress",
            style: "text-warning"
        },
        {
            label: "Resolved",
            value: reports?.filter(
                report => report.status === "RESOLVED"
            ).length,
            description: "Completed assessments",
            style: "text-success"
        }
    ];

    return (
        <section
            aria-label="Investigation statistics"
            className="grid grid-cols-2 gap-4 xl:grid-cols-4"
        >
            {statistics.map(item => (
                <article
                    key={item.label}
                    className="flex min-w-0 flex-col gap-4 rounded-section bg-panel p-5 sm:p-6"
                >
                    <span className="text-sm font-medium text-ink-muted">
                        {item.label}
                    </span>

                    <strong
                        className={`
                            text-4xl font-semibold leading-none
                            tracking-tight tabular-nums sm:text-5xl
                            ${item.style}
                        `}
                    >
                        {item.value ?? "—"}
                    </strong>

                    <span className="text-xs leading-relaxed text-ink-muted">
                        {item.description}
                    </span>
                </article>
            ))}
        </section>
    );
}


/* =========================================
   FEEDBACK MESSAGE
========================================= */

function FeedbackMessage({
    message,
    type = "error",
    onDismiss
}) {

    if (!message) return null;

    const isError = type === "error";
    const Icon = isError ? CircleAlert : CircleCheck;

    return (
        <div
            role={isError ? "alert" : "status"}
            className={`
                flex items-start gap-3 rounded-card
                p-4 text-sm
                ${isError
                    ? "bg-danger-soft text-danger"
                    : "bg-success-soft text-success"}
            `}
        >
            <Icon
                size={20}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 flex-1 leading-relaxed">
                {message}
            </span>

            {onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss message"
                    className="flex size-8 shrink-0 items-center justify-center rounded-control border-0 bg-transparent text-current hover:bg-black/5"
                >
                    <X size={17} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}


/* =========================================
   REUSABLE FILTER
========================================= */

function FilterSelect({
    label,
    allLabel,
    value,
    options,
    onChange
}) {

    return (
        <select
            aria-label={label}
            value={value}
            onChange={event => onChange(event.target.value)}
            className={filterClass}
        >
            <option value="ALL">
                {allLabel}
            </option>

            {Object.entries(options).map(([key, name]) => (
                <option key={key} value={key}>
                    {name}
                </option>
            ))}
        </select>
    );
}


/* =========================================
   REUSABLE DETAIL FIELD
========================================= */

function DetailField({ label, value, mono = false }) {

    return (
        <div className="flex min-w-0 flex-col gap-2">

            <dt className="text-xs font-semibold text-ink-muted">
                {label}
            </dt>

            <dd
                className={`
                    m-0! whitespace-pre-wrap
                    [overflow-wrap:anywhere]
                    text-sm leading-relaxed text-ink-strong
                    ${mono ? "font-mono" : ""}
                `}
            >
                {value == null || value === ""
                    ? "Not provided"
                    : value}
            </dd>

        </div>
    );
}


/* =========================================
   DETAIL SECTION
========================================= */

function DetailSection({ title, children }) {

    return (
        <section className="flex min-w-0 flex-col gap-5 rounded-section bg-panel p-5 sm:p-7">

            <h2 className="m-0! text-lg font-semibold tracking-tight sm:text-xl">
                {title}
            </h2>

            {children}

        </section>
    );
}


/* =========================================
   IMPACT AND WARNING SIGN TAGS
========================================= */

function DetailTags({
    values,
    labels,
    emptyMessage = "None recorded"
}) {

    if (!values?.length) {
        return (
            <p className="m-0! text-sm text-ink-muted">
                {emptyMessage}
            </p>
        );
    }

    return (
        <div className="flex flex-wrap gap-2">

            {values.map(value => (
                <span
                    key={value}
                    className="rounded-full bg-panel-muted px-3 py-2 text-xs font-medium text-ink"
                >
                    {labels[value] ?? value}
                </span>
            ))}

        </div>
    );
}


/* =========================================
   INVESTIGATION PROGRESS
========================================= */

function InvestigationProgress({ status }) {

    const stages = [
        ["SUBMITTED", "Submitted"],
        ["UNDER_REVIEW", "Under Review"],
        ["RESOLVED", "Resolved"]
    ];

    const activeIndex = stages.findIndex(
        ([value]) => value === status
    );

    if (activeIndex === -1) {
        return (
            <div className="rounded-section bg-panel p-5">
                <StatusBadge status={status} />
            </div>
        );
    }

    return (
        <ol
            aria-label="Investigation progress"
            className="m-0! grid list-none grid-cols-3 gap-3 rounded-section bg-panel p-5! sm:p-7!"
        >
            {stages.map(([value, label], index) => {

                const completed =
                    index < activeIndex || status === "RESOLVED";

                const active = index === activeIndex;

                return (
                    <li
                        key={value}
                        aria-current={active ? "step" : undefined}
                        className="flex min-w-0 flex-col gap-3"
                    >
                        <div className="flex flex-col items-center gap-2 sm:flex-row">

                            <span
                                className={`
                                    flex size-9 shrink-0 items-center
                                    justify-center rounded-full
                                    text-sm font-semibold
                                    ${completed
                                        ? "bg-success-soft text-success"
                                        : active
                                            ? "bg-brand text-white"
                                            : "bg-panel-muted text-ink-muted"}
                                `}
                            >
                                {completed
                                    ? <Check size={17} aria-hidden="true" />
                                    : index + 1}
                            </span>

                            <span
                                className={`
                                    text-center text-xs font-medium
                                    sm:text-left sm:text-sm
                                    ${active
                                        ? "text-ink-strong"
                                        : "text-ink-muted"}
                                `}
                            >
                                {label}
                            </span>

                        </div>

                        <div
                            className={`
                                h-1 rounded-full
                                ${completed
                                    ? "bg-success"
                                    : active
                                        ? "bg-brand"
                                        : "bg-panel-muted"}
                            `}
                        />

                    </li>
                );
            })}
        </ol>
    );
}


/* =========================================
   INVESTIGATION ACTION PANEL
========================================= */

function InvestigationActions({
    report,
    busy,
    updating,
    requiresRefresh,
    onReview
}) {

    const [selectedOutcome, setSelectedOutcome] =
        useState("");

    const canStartReview =
        report.status === "SUBMITTED";

    const canResolve =
        report.status === "UNDER_REVIEW";

    const validOutcome =
        Object.hasOwn(finalOutcomes, selectedOutcome);

    const actionsDisabled =
        busy || requiresRefresh;


    async function startReview() {

        if (actionsDisabled || !canStartReview) {
            return;
        }

        await onReview(
            report.id,
            "UNDER_REVIEW",
            "NOT_ASSESSED"
        );
    }


    async function resolveReview() {

        if (
            actionsDisabled ||
            !canResolve ||
            !validOutcome
        ) {
            return;
        }

        const confirmed = window.confirm(
            `Resolve this investigation as "${finalOutcomes[selectedOutcome]}"?\n\n` +
            "The assessment cannot be changed through the current workflow."
        );

        if (!confirmed) return;

        await onReview(
            report.id,
            "RESOLVED",
            selectedOutcome
        );
    }


    return (
        <section className="flex min-w-0 flex-col gap-5 rounded-section bg-panel p-5 sm:p-6">

            <h2 className="m-0! text-lg font-semibold">
                Investigation actions
            </h2>


            {requiresRefresh && (
                <div
                    role="alert"
                    className="rounded-card bg-warning-soft p-4 text-sm leading-relaxed text-warning"
                >
                    This report may have changed.
                    Refresh its information before continuing.
                </div>
            )}


            {/* SUBMITTED REPORT */}

            {canStartReview && (
                <>
                    <p className="m-0! text-sm leading-relaxed text-ink-muted">
                        Start reviewing the reported incident.
                        Once the review begins, the reporter
                        will no longer be able to edit or
                        delete this report.
                    </p>

                    <button
                        type="button"
                        disabled={actionsDisabled}
                        onClick={startReview}
                        className={primaryAction}
                    >
                        {updating ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin motion-reduce:animate-none"
                                aria-hidden="true"
                            />
                        ) : (
                            <ArrowRight size={17} aria-hidden="true" />
                        )}

                        {updating
                            ? "Starting investigation..."
                            : "Start investigation"}
                    </button>
                </>
            )}


            {/* UNDER REVIEW */}

            {canResolve && (
                <>
                    <p className="m-0! text-sm leading-relaxed text-ink-muted">
                        Select the preliminary assessment
                        that best reflects the available
                        reported information.
                    </p>

                    <fieldset className="m-0! flex min-w-0 flex-col gap-3 border-0! p-0!">

                        <legend className="mb-3 text-sm font-semibold text-ink-strong">
                            Final assessment outcome
                        </legend>

                        {Object.entries(finalOutcomes).map(
                            ([value, label]) => {

                                const selected =
                                    selectedOutcome === value;

                                return (
                                    <label
                                        key={value}
                                        className={`
                                            flex cursor-pointer items-start
                                            gap-3 rounded-card p-4
                                            transition-colors
                                            ${selected
                                                ? "bg-brand-light"
                                                : "bg-canvas hover:bg-panel-muted"}
                                            ${actionsDisabled
                                                ? "cursor-not-allowed opacity-60"
                                                : ""}
                                        `}
                                    >
                                        <input
                                            type="radio"
                                            name={`assessment-${report.id}`}
                                            value={value}
                                            checked={selected}
                                            disabled={actionsDisabled}
                                            onChange={() =>
                                                setSelectedOutcome(value)
                                            }
                                            className="mt-1 h-4! min-h-0! w-4! shrink-0 p-0!"
                                        />

                                        <span className="flex min-w-0 flex-col gap-2">

                                            <strong className="text-sm font-semibold text-ink-strong">
                                                {label}
                                            </strong>

                                            <span className="text-xs leading-relaxed text-ink-muted">
                                                {outcomeDescriptions[value]}
                                            </span>

                                        </span>
                                    </label>
                                );
                            }
                        )}

                    </fieldset>

                    <button
                        type="button"
                        disabled={
                            actionsDisabled || !validOutcome
                        }
                        onClick={resolveReview}
                        className={primaryAction}
                    >
                        {updating ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin motion-reduce:animate-none"
                                aria-hidden="true"
                            />
                        ) : (
                            <Check size={17} aria-hidden="true" />
                        )}

                        {updating
                            ? "Resolving investigation..."
                            : "Resolve investigation"}
                    </button>

                    <p className="m-0! text-xs leading-relaxed text-ink-muted">
                        The selected outcome will be recorded
                        when the investigation is resolved.
                        This action cannot be reversed through
                        the current workflow.
                    </p>
                </>
            )}


            {/* COMPLETED INVESTIGATION */}

            {report.status === "RESOLVED" && (
                <div className="flex flex-col gap-3 rounded-card bg-success-soft p-4">

                    <div className="flex items-center gap-2 text-success">

                        <CircleCheck size={20} aria-hidden="true" />

                        <strong className="text-sm font-semibold">
                            Investigation completed
                        </strong>

                    </div>

                    <p className="m-0! text-xs leading-relaxed text-ink-muted">
                        The assessment has been recorded.
                        No further investigation actions
                        are available.
                    </p>

                </div>
            )}


            {/* OTHER TERMINAL STATUS */}

            {!canStartReview &&
                !canResolve &&
                report.status !== "RESOLVED" && (

                <p className="m-0! text-sm leading-relaxed text-ink-muted">
                    No further investigation actions
                    are available for this report.
                </p>

            )}


            {/* ASSESSMENT LIMITATION */}

            <div className="flex items-start gap-3 pt-2">

                <Info
                    size={17}
                    className="mt-0.5 shrink-0 text-ink-muted"
                    aria-hidden="true"
                />

                <p className="m-0! text-xs leading-relaxed text-ink-muted">
                    Ngao assessments are preliminary.
                    They do not constitute official findings
                    of fraud or criminal activity.
                </p>

            </div>

        </section>
    );
}


/* =========================================
   DEDICATED INCIDENT DETAIL VIEW
========================================= */

function InvestigationDetail({
    report,
    busy,
    updating,
    refreshing,
    requiresRefresh,
    pageError,
    actionMessage,
    onBack,
    onRefresh,
    onReview,
    onDismissError,
    onDismissMessage
}) {

    const headingRef = useRef(null);

    useEffect(() => {
        headingRef.current?.focus();
    }, []);

    const hasFinancialLoss =
        report.financialLossOccurred ||
        report.impactTypes?.includes("FINANCIAL_LOSS");

    return (
        <main className="mx-auto flex max-w-app flex-col gap-7 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">

            {/* NAVIGATION */}

            <div className="flex flex-wrap items-center justify-between gap-3">

                <button
                    type="button"
                    disabled={busy}
                    onClick={onBack}
                    className={textAction}
                >
                    <ArrowLeft size={17} aria-hidden="true" />
                    Back to investigations
                </button>

                <button
                    type="button"
                    disabled={busy}
                    onClick={onRefresh}
                    className={secondaryAction}
                >
                    <RefreshCw
                        size={16}
                        className={
                            refreshing
                                ? "animate-spin motion-reduce:animate-none"
                                : ""
                        }
                        aria-hidden="true"
                    />

                    {refreshing ? "Refreshing..." : "Refresh report"}
                </button>

            </div>


            {/* INCIDENT HEADER */}

            <header className="flex flex-col gap-4">

                <div className="flex flex-wrap items-center gap-3">

                    <StatusBadge status={report.status} />

                    <span className="text-xs font-medium text-ink-muted">
                        {scamCategories[report.category]
                            ?? report.category}
                    </span>

                </div>

                <h1
                    ref={headingRef}
                    tabIndex={-1}
                    className="m-0! text-[clamp(1.8rem,4vw,2.8rem)] font-semibold leading-tight! tracking-tight [overflow-wrap:anywhere]"
                >
                    {report.title}
                </h1>

                <p className="m-0! break-all font-mono text-xs text-ink-muted">
                    Reference: {report.id}
                </p>

            </header>


            {/* SERVER FEEDBACK */}

            <FeedbackMessage
                message={pageError}
                onDismiss={onDismissError}
            />

            <FeedbackMessage
                message={actionMessage}
                type="success"
                onDismiss={onDismissMessage}
            />


            {/* INVESTIGATION LIFECYCLE */}

            <InvestigationProgress status={report.status} />


            {/* CASE REVIEW WORKSPACE */}

            <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">


                {/* INCIDENT INFORMATION */}

                <div className="flex min-w-0 flex-col gap-5">

                    <DetailSection title="Incident description">

                        <p className="m-0! whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-ink sm:text-base">
                            {report.description}
                        </p>

                    </DetailSection>


                    <DetailSection title="Reported information">

                        <dl className="m-0! grid gap-6 sm:grid-cols-2">

                            <DetailField
                                label="Scam category"
                                value={
                                    scamCategories[report.category]
                                    ?? report.category
                                }
                            />

                            <DetailField
                                label="Communication platform"
                                value={
                                    platforms[report.platform]
                                    ?? report.platform
                                }
                            />

                            <DetailField
                                label="Sender or source"
                                value={report.senderOrSource}
                            />

                            <DetailField
                                label="Incident date"
                                value={report.incidentDate}
                            />

                            <DetailField
                                label="Submitted on"
                                value={formatDate(report.createdAt)}
                            />

                            <DetailField
                                label="Last updated"
                                value={formatDate(report.updatedAt)}
                            />

                        </dl>

                    </DetailSection>


                    {/* SUSPICIOUS URL */}

                    {report.suspiciousUrl && (
                        <DetailSection title="Reported suspicious URL">

                            <div className="flex min-w-0 flex-col gap-3 rounded-card bg-canvas p-4">

                                <code className="break-all font-mono text-xs leading-relaxed text-ink sm:text-sm">
                                    {report.suspiciousUrl}
                                </code>

                                <p className="m-0! text-xs leading-relaxed text-ink-muted">
                                    Displayed as plain text for safety.
                                    Do not open unfamiliar links
                                    while reviewing reports.
                                </p>

                            </div>

                        </DetailSection>
                    )}


                    {/* INCIDENT IMPACT */}

                    <DetailSection title="Reported incident impact">

                        <DetailTags
                            values={report.impactTypes}
                            labels={impactTypes}
                            emptyMessage="No impact information provided."
                        />

                    </DetailSection>


                    {/* FINANCIAL INFORMATION */}

                    {hasFinancialLoss && (
                        <DetailSection title="Reported financial loss">

                            <dl className="m-0! grid gap-6 sm:grid-cols-2">

                                <DetailField
                                    label="Amount lost"
                                    value={
                                        report.amountLost != null
                                            ? report.amountLost
                                            : "Amount unknown"
                                    }
                                />

                                <DetailField
                                    label="Currency"
                                    value={report.currency}
                                />

                                <DetailField
                                    label="Payment method"
                                    value={
                                        paymentMethods[report.paymentMethod]
                                        ?? report.paymentMethod
                                    }
                                />

                            </dl>

                        </DetailSection>
                    )}


                    {/* WARNING SIGNS */}

                    <DetailSection title="Reported warning signs">

                        <DetailTags
                            values={report.warningSigns}
                            labels={warningSigns}
                            emptyMessage="No warning signs selected."
                        />

                    </DetailSection>


                    {/* REPORTER INFORMATION */}

                    <DetailSection title="Reporter information">

                        <dl className="m-0! grid gap-5 sm:grid-cols-2">

                            <DetailField
                                label="Reporter"
                                value={report.reporterName}
                            />

                            <DetailField
                                label="Reporter reference"
                                value={report.reporterId}
                                mono
                            />

                        </dl>

                        <p className="m-0! text-xs leading-relaxed text-ink-muted">
                            Access reporter information only
                            for authorised review purposes.
                        </p>

                    </DetailSection>

                </div>


                {/* INVESTIGATION MANAGEMENT */}

                <aside className="flex min-w-0 flex-col gap-5 xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto">


                    {/* CURRENT ASSESSMENT */}

                    <section className="flex flex-col gap-5 rounded-section bg-[#101B2B] p-6">

                        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8C7FF]">
                            Current assessment
                        </span>

                        <h2 className="m-0! text-2xl font-semibold tracking-tight text-white!">
                            {assessmentLabels[report.assessmentOutcome]
                                ?? "Not available"}
                        </h2>

                        {report.reviewedAt ? (
                            <div className="flex flex-col gap-4">

                                <div className="flex flex-col gap-1">

                                    <span className="text-xs text-slate-400">
                                        Reviewed by
                                    </span>

                                    <p className="m-0! [overflow-wrap:anywhere] text-sm text-white!">
                                        {report.reviewedBy ?? "Not available"}
                                    </p>

                                </div>

                                <div className="flex flex-col gap-1">

                                    <span className="text-xs text-slate-400">
                                        Completed on
                                    </span>

                                    <p className="m-0! text-sm text-white!">
                                        {formatDate(report.reviewedAt)}
                                    </p>

                                </div>

                            </div>
                        ) : (
                            <p className="m-0! text-sm leading-relaxed text-slate-300">
                                No completed assessment has
                                been recorded.
                            </p>
                        )}

                    </section>


                    <InvestigationActions
                        key={report.id}
                        report={report}
                        busy={busy}
                        updating={updating}
                        requiresRefresh={requiresRefresh}
                        onReview={onReview}
                    />

                </aside>

            </div>

        </main>
    );
}


/* =========================================
   INVESTIGATION QUEUE TABLE
========================================= */

function InvestigationTable({
    reports,
    onOpen,
    disabled
}) {

    const headingClass = `
        whitespace-nowrap px-5 py-4
        text-left text-xs font-semibold
        text-ink-muted
    `;

    return (
        <div
            role="region"
            aria-label="Investigation queue table"
            tabIndex={0}
            className="w-full overflow-x-auto"
        >
            <table className="w-full min-w-[900px] border-collapse text-sm">

                <caption className="sr-only">
                    Reported incidents and investigation outcomes
                </caption>

                <thead className="bg-canvas">

                    <tr>
                        <th scope="col" className={headingClass}>
                            Incident
                        </th>

                        <th scope="col" className={headingClass}>
                            Reporter
                        </th>

                        <th scope="col" className={headingClass}>
                            Submitted
                        </th>

                        <th scope="col" className={headingClass}>
                            Status
                        </th>

                        <th scope="col" className={headingClass}>
                            Assessment
                        </th>

                        <th scope="col" className={headingClass}>
                            Action
                        </th>
                    </tr>

                </thead>

                <tbody>

                    {reports.map(report => (
                        <tr
                            key={report.id}
                            className="border-0 border-b border-solid border-line transition-colors hover:bg-canvas"
                        >

                            <td className="max-w-[280px] px-5 py-5 align-middle">

                                <div className="flex flex-col gap-2">

                                    <button
                                        type="button"
                                        disabled={disabled}
                                        onClick={() => onOpen(report.id)}
                                        className="border-0 bg-transparent p-0! text-left text-sm font-semibold text-ink-strong [overflow-wrap:anywhere] hover:text-brand disabled:opacity-50"
                                    >
                                        {report.title}
                                    </button>

                                    <span className="text-xs text-ink-muted">
                                        {scamCategories[report.category]
                                            ?? report.category}
                                        {" · "}
                                        {platforms[report.platform]
                                            ?? report.platform}
                                    </span>

                                </div>

                            </td>


                            <td className="max-w-[170px] px-5 py-5 text-sm text-ink [overflow-wrap:anywhere]">

                                {report.reporterName
                                    ?? "Unknown reporter"}

                            </td>


                            <td className="whitespace-nowrap px-5 py-5 text-xs text-ink-muted">

                                {formatDate(report.createdAt)}

                            </td>


                            <td className="px-5 py-5">

                                <StatusBadge status={report.status} />

                            </td>


                            <td className="whitespace-nowrap px-5 py-5">

                                <AssessmentLabel
                                    outcome={report.assessmentOutcome}
                                />

                            </td>


                            <td className="px-5 py-5">

                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => onOpen(report.id)}
                                    aria-label={`Open investigation for ${report.title}`}
                                    className={textAction}
                                >
                                    Open

                                    <ArrowRight
                                        size={16}
                                        aria-hidden="true"
                                    />
                                </button>

                            </td>

                        </tr>
                    ))}

                </tbody>

            </table>
        </div>
    );
}


/* =========================================
   EMPTY QUEUE STATE
========================================= */

function EmptyState({ hasReports, onClear }) {

    return (
        <div className="flex flex-col items-center gap-5 px-6 py-16 text-center">

            <ClipboardList
                size={43}
                strokeWidth={1.3}
                className="text-ink-muted"
                aria-hidden="true"
            />

            <h3 className="m-0! text-xl font-semibold">

                {hasReports
                    ? "No matching incidents"
                    : "No incidents reported yet"}

            </h3>

            <p className="m-0! max-w-sm text-sm leading-relaxed text-ink-muted">

                {hasReports
                    ? "Try another search term or clear the selected filters."
                    : "Newly submitted reports will appear here for review."}

            </p>

            {hasReports && (
                <button
                    type="button"
                    onClick={onClear}
                    className={secondaryAction}
                >
                    Clear filters
                </button>
            )}

        </div>
    );
}


/* =========================================
   ANALYST DASHBOARD
========================================= */

function AnalystDashboard() {

    const [reports, setReports] = useState(null);

    const [search, setSearch] = useState("");

    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const [categoryFilter, setCategoryFilter] =
        useState("ALL");

    const [assessmentFilter, setAssessmentFilter] =
        useState("ALL");

    const [selectedReportId, setSelectedReportId] =
        useState(null);

    const [loadingReports, setLoadingReports] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [updatingReportId, setUpdatingReportId] =
        useState(null);

    const [conflictReportId, setConflictReportId] =
        useState(null);

    const [pageError, setPageError] =
        useState("");

    const [actionMessage, setActionMessage] =
        useState("");

    const requestLock = useRef(false);


    /* =====================================
       INITIAL LOAD
    ===================================== */

    useEffect(() => {

        let active = true;

        async function loadReports() {

            try {

                const data = await fetchAllReports();

                if (active) {
                    setReports(data);
                }

            } catch (error) {

                if (active) {
                    setPageError(
                        getErrorMessage(
                            error,
                            "Unable to load reported incidents."
                        )
                    );
                }

            } finally {

                if (active) {
                    setLoadingReports(false);
                }

            }
        }

        loadReports();

        return () => {
            active = false;
        };

    }, []);


    /* =====================================
       MANUAL REFRESH
    ===================================== */

    async function refreshReports() {

        if (requestLock.current || loadingReports) {
            return;
        }

        requestLock.current = true;

        setRefreshing(true);
        setPageError("");
        setActionMessage("");

        try {

            const data = await fetchAllReports();

            setReports(data);

            setConflictReportId(null);

            if (
                selectedReportId &&
                !data.some(
                    report => report.id === selectedReportId
                )
            ) {
                setSelectedReportId(null);

                setPageError(
                    "The selected report is no longer available."
                );
            }

        } catch (error) {

            setPageError(
                getErrorMessage(
                    error,
                    "Unable to refresh the investigation queue."
                )
            );

        } finally {

            requestLock.current = false;

            setRefreshing(false);

        }
    }


    /* =====================================
       SEARCH AND FILTER
    ===================================== */

    const visibleReports = useMemo(() => {

        const query = search.trim().toLowerCase();

        return (reports ?? [])
            .filter(report => {

                const matchesStatus =
                    statusFilter === "ALL" ||
                    report.status === statusFilter;

                const matchesCategory =
                    categoryFilter === "ALL" ||
                    report.category === categoryFilter;

                const matchesAssessment =
                    assessmentFilter === "ALL" ||
                    report.assessmentOutcome === assessmentFilter;

                const searchableContent = [
                    report.id,
                    report.title,
                    report.reporterName,
                    report.reporterId,
                    report.category,
                    scamCategories[report.category],
                    report.platform,
                    platforms[report.platform],
                    reportStatuses[report.status],
                    assessmentLabels[report.assessmentOutcome]
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                return (
                    matchesStatus &&
                    matchesCategory &&
                    matchesAssessment &&
                    (!query || searchableContent.includes(query))
                );

            })
            .sort((first, second) =>
                (Date.parse(second.createdAt) || 0) -
                (Date.parse(first.createdAt) || 0)
            );

    }, [
        reports,
        search,
        statusFilter,
        categoryFilter,
        assessmentFilter
    ]);


    const selectedReport =
        reports?.find(
            report => report.id === selectedReportId
        ) ?? null;


    function clearFilters() {

        setSearch("");
        setStatusFilter("ALL");
        setCategoryFilter("ALL");
        setAssessmentFilter("ALL");

    }


    function openInvestigation(reportId) {

        if (requestLock.current) return;

        setPageError("");
        setActionMessage("");
        setSelectedReportId(reportId);

    }


    function closeInvestigation() {

        if (requestLock.current) return;

        setSelectedReportId(null);
        setPageError("");
        setActionMessage("");

    }


    /* =====================================
       INVESTIGATION API
    ===================================== */

    async function handleReview(
        reportId,
        status,
        assessmentOutcome
    ) {

        if (
            requestLock.current ||
            conflictReportId === reportId
        ) {
            return false;
        }

        const currentReport = reports?.find(
            report => report.id === reportId
        );

        if (!currentReport) {
            return false;
        }

        const startingReview =
            currentReport.status === "SUBMITTED" &&
            status === "UNDER_REVIEW" &&
            assessmentOutcome === "NOT_ASSESSED";

        const resolvingReview =
            currentReport.status === "UNDER_REVIEW" &&
            status === "RESOLVED" &&
            Object.hasOwn(
                finalOutcomes,
                assessmentOutcome
            );

        if (!startingReview && !resolvingReview) {

            setPageError(
                "The requested investigation transition is not permitted."
            );

            return false;
        }

        requestLock.current = true;

        setPageError("");
        setActionMessage("");
        setUpdatingReportId(reportId);

        try {

            const updatedReport = await apiRequest(
                `/reports/${encodeURIComponent(reportId)}/review`,
                {
                    method: "PATCH",
                    body: {
                        status,
                        assessmentOutcome
                    }
                }
            );

            setReports(current =>
                (current ?? []).map(report =>
                    report.id === updatedReport.id
                        ? updatedReport
                        : report
                )
            );

            setActionMessage(
                startingReview
                    ? "Investigation started successfully."
                    : "Investigation resolved successfully."
            );

            return true;

        } catch (error) {

            if (
                error.status === 409 ||
                error.status === 404
            ) {

                setConflictReportId(reportId);

                setPageError(
                    "This report may have changed or become unavailable. Refresh the reports before continuing."
                );

            } else {

                setPageError(
                    getErrorMessage(
                        error,
                        "Unable to update the investigation."
                    )
                );

            }

            return false;

        } finally {

            requestLock.current = false;

            setUpdatingReportId(null);

        }
    }


    /* =====================================
       INTERACTION STATE
    ===================================== */

    const busy =
        loadingReports ||
        refreshing ||
        updatingReportId !== null;

    const hasFilters =
        Boolean(search) ||
        statusFilter !== "ALL" ||
        categoryFilter !== "ALL" ||
        assessmentFilter !== "ALL";


    /* =====================================
       DEDICATED INVESTIGATION VIEW
    ===================================== */

    if (selectedReport) {

        return (
            <InvestigationDetail
                key={selectedReport.id}
                report={selectedReport}
                busy={busy}
                refreshing={refreshing}
                updating={
                    updatingReportId === selectedReport.id
                }
                requiresRefresh={
                    conflictReportId === selectedReport.id
                }
                pageError={pageError}
                actionMessage={actionMessage}
                onBack={closeInvestigation}
                onRefresh={refreshReports}
                onReview={handleReview}
                onDismissError={() => setPageError("")}
                onDismissMessage={() => setActionMessage("")}
            />
        );

    }


    /* =====================================
       INVESTIGATION QUEUE
    ===================================== */

    return (
        <main className="mx-auto flex max-w-app flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">


            {/* DASHBOARD HEADER */}

            <header className="flex flex-col gap-3">

                <p className="m-0! text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                    Analyst workspace
                </p>

                <h1 className="m-0! text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight! tracking-tight">
                    Investigations.
                </h1>

                <p className="m-0! max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                    Review reported digital incidents,
                    examine their reported impacts and
                    record preliminary assessment outcomes.
                </p>

            </header>


            {/* STATISTICS */}

            <InvestigationStatistics reports={reports} />


            {/* SERVER FEEDBACK */}

            <FeedbackMessage
                message={pageError}
                onDismiss={() => setPageError("")}
            />

            <FeedbackMessage
                message={actionMessage}
                type="success"
                onDismiss={() => setActionMessage("")}
            />


            {/* INVESTIGATION QUEUE */}

            <section
                aria-labelledby="investigation-queue-heading"
                aria-busy={busy}
                className="flex min-w-0 flex-col gap-6 rounded-section bg-panel p-5 sm:p-7"
            >

                <div className="flex flex-wrap items-start justify-between gap-4">

                    <div className="flex flex-col gap-2">

                        <h2
                            id="investigation-queue-heading"
                            className="m-0! text-xl font-semibold tracking-tight sm:text-2xl"
                        >
                            Investigation queue
                        </h2>

                        <p className="m-0! text-sm leading-relaxed text-ink-muted">
                            Access and manage reported incidents.
                        </p>

                    </div>

                    <button
                        type="button"
                        disabled={busy}
                        onClick={refreshReports}
                        className={secondaryAction}
                    >
                        <RefreshCw
                            size={16}
                            className={
                                refreshing
                                    ? "animate-spin motion-reduce:animate-none"
                                    : ""
                            }
                            aria-hidden="true"
                        />

                        {refreshing ? "Refreshing..." : "Refresh"}

                    </button>

                </div>


                {/* SEARCH */}

                <div className="relative min-w-0">

                    <Search
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted"
                        aria-hidden="true"
                    />

                    <input
                        type="search"
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                        aria-label="Search reported incidents"
                        placeholder="Search incidents, reporters or references..."
                        className="
                            min-h-12! w-full!
                            rounded-control! border-0!
                            bg-canvas! pl-12! pr-4!
                            text-sm
                        "
                    />

                </div>


                {/* FILTERS */}

                <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-3">

                    <FilterSelect
                        label="Filter by investigation status"
                        allLabel="All statuses"
                        value={statusFilter}
                        options={reportStatuses}
                        onChange={setStatusFilter}
                    />

                    <FilterSelect
                        label="Filter by scam category"
                        allLabel="All categories"
                        value={categoryFilter}
                        options={scamCategories}
                        onChange={setCategoryFilter}
                    />

                    <FilterSelect
                        label="Filter by assessment outcome"
                        allLabel="All assessments"
                        value={assessmentFilter}
                        options={assessmentLabels}
                        onChange={setAssessmentFilter}
                    />

                </div>

                {hasFilters && (
                    <div className="flex justify-end">

                        <button
                            type="button"
                            onClick={clearFilters}
                            className={textAction}
                        >
                            <X size={16} aria-hidden="true" />
                            Clear filters
                        </button>

                    </div>
                )}


                {/* LOADING STATE */}

                {loadingReports && (
                    <div
                        role="status"
                        className="flex items-center justify-center gap-3 py-16 text-sm text-ink-muted"
                    >
                        <LoaderCircle
                            size={24}
                            className="animate-spin motion-reduce:animate-none"
                            aria-hidden="true"
                        />

                        Loading reported incidents...

                    </div>
                )}


                {/* FAILED LOAD */}

                {!loadingReports && reports === null && (
                    <div className="flex flex-col items-center gap-4 py-12 text-center">

                        <CircleAlert
                            size={34}
                            strokeWidth={1.5}
                            className="text-ink-muted"
                            aria-hidden="true"
                        />

                        <h3 className="m-0! text-lg font-semibold">
                            Incidents are unavailable.
                        </h3>

                        <p className="m-0! text-sm text-ink-muted">
                            Unable to retrieve the investigation queue.
                        </p>

                        <button
                            type="button"
                            disabled={busy}
                            onClick={refreshReports}
                            className={secondaryAction}
                        >
                            <RefreshCw size={16} aria-hidden="true" />
                            Try again
                        </button>

                    </div>
                )}


                {/* EMPTY RESULTS */}

                {!loadingReports &&
                    reports !== null &&
                    visibleReports.length === 0 && (

                    <EmptyState
                        hasReports={reports.length > 0}
                        onClear={clearFilters}
                    />

                )}


                {/* INVESTIGATION TABLE */}

                {!loadingReports &&
                    visibleReports.length > 0 && (

                    <InvestigationTable
                        reports={visibleReports}
                        onOpen={openInvestigation}
                        disabled={busy}
                    />

                )}


                {/* RESULT COUNT */}

                {!loadingReports && reports !== null && (

                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <p
                            aria-live="polite"
                            className="m-0! text-xs tabular-nums text-ink-muted"
                        >
                            Showing {visibleReports.length} of{" "}
                            {reports.length} incidents
                        </p>

                        <span className="text-xs text-ink-muted">
                            Newest first
                        </span>

                    </div>

                )}

            </section>


            {/* ANALYST GUIDANCE */}

            <section className="flex items-start gap-4 rounded-section bg-[#101B2B] p-6 sm:p-8">

                <FileText
                    size={24}
                    strokeWidth={1.5}
                    className="mt-1 shrink-0 text-[#A8C7FF]"
                    aria-hidden="true"
                />

                <div className="flex flex-col gap-3">

                    <h2 className="m-0! text-lg font-semibold text-white!">
                        Responsible incident assessment.
                    </h2>

                    <p className="m-0! max-w-3xl text-sm leading-relaxed text-slate-300">
                        Base assessments on the information available.
                        Protect reporter confidentiality, avoid
                        interacting with suspicious links and
                        distinguish reported claims from verified
                        findings. Ngao is an academic prototype.
                    </p>

                </div>

            </section>

        </main>
    );
}

export default AnalystDashboard;