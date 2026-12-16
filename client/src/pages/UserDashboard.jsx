import {
    Fragment,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import { Link } from "react-router-dom";

import {
    Plus,
    Search,
    RefreshCw,
    ChevronDown,
    ChevronUp,
    Pencil,
    Trash2,
    ArrowLeft,
    ArrowRight,
    FileText,
    Info,
    CircleAlert,
    CircleCheck,
    LoaderCircle,
    X
} from "lucide-react";

import { apiRequest } from "../services/api.js";

import StatusBadge from "../components/ui/StatusBadge.jsx";

import ReportForm from "../components/reports/ReportForm.jsx";

import { formatDate } from "../utils/formatDate.js";

import {
    reportDefaultValues,
    scamCategories,
    platforms,
    impactTypes,
    paymentMethods,
    warningSigns
} from "../schemas/reportSchema.js";


/* =========================================
   REPORT STATUS CONFIGURATION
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

const assessmentStyles = {
    NOT_ASSESSED: "text-ink-muted",
    SUSPICIOUS: "text-danger",
    NOT_SUSPICIOUS: "text-success",
    INCONCLUSIVE: "text-warning"
};


/* =========================================
   SHARED TAILWIND STYLES
========================================= */

const primaryAction = `
    inline-flex min-h-11 items-center
    justify-center gap-2 rounded-control
    border-0 bg-brand px-5 py-3
    text-sm font-semibold text-white!
    no-underline transition-colors
    hover:bg-brand-dark
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const secondaryAction = `
    inline-flex min-h-11 items-center
    justify-center gap-2 rounded-control
    border-0 bg-panel-muted px-4 py-2.5
    text-sm font-medium text-ink!
    no-underline transition-colors
    hover:bg-line
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const textAction = `
    inline-flex min-h-10 items-center
    justify-center gap-2 rounded-control
    border-0 bg-transparent px-3 py-2
    text-sm font-medium text-brand!
    hover:bg-brand-light
    disabled:cursor-not-allowed
    disabled:opacity-50
`;


/* =========================================
   STATUS EXPLANATIONS
========================================= */

function getStatusMessage(status) {

    switch (status) {

        case "SUBMITTED":
            return "Awaiting review by a safety analyst. You can still edit or delete this report.";

        case "UNDER_REVIEW":
            return "A safety analyst is reviewing your report. Editing and deletion are no longer available.";

        case "RESOLVED":
            return "The review has been completed. You can view the assessment outcome below.";

        case "WITHDRAWN":
            return "This report has been withdrawn.";

        default:
            return "Status information is unavailable.";
    }

}


/* =========================================
   API ERROR HANDLING
========================================= */

function getErrorMessage(error, fallback) {

    if (error.status === 401) {
        return "Your session has expired. Please sign in again.";
    }

    if (error.status === 403) {
        return "You are not authorised to perform this action. Check your account session.";
    }

    return error.message || fallback;

}


/* =========================================
   CONVERT API RESPONSE TO FORM VALUES
========================================= */

function toFormValues(report) {

    return {
        ...reportDefaultValues,

        title: report.title ?? "",
        category: report.category ?? "",
        platform: report.platform ?? "",
        description: report.description ?? "",

        incidentDate: report.incidentDate ?? "",
        senderOrSource: report.senderOrSource ?? "",
        suspiciousUrl: report.suspiciousUrl ?? "",

        impactTypes: report.impactTypes ?? [],

        amountLost: report.amountLost != null
            ? String(report.amountLost)
            : "",

        currency: report.currency ?? "",
        paymentMethod: report.paymentMethod ?? "",
        warningSigns: report.warningSigns ?? []
    };

}


/* =========================================
   REPORT RETRIEVAL
========================================= */

async function fetchMyReports() {

    const data = await apiRequest("/reports/mine");

    if (!Array.isArray(data)) {
        throw new Error(
            "The server returned an unexpected report response."
        );
    }

    return data;

}


/* =========================================
   DASHBOARD STATISTICS
========================================= */

function ReportStatistics({ reports }) {

    const statistics = [
        {
            label: "Total reports",
            value: reports?.length,
            description: "All recorded incidents",
            style: "text-ink-strong"
        },
        {
            label: "Submitted",
            value: reports?.filter(
                report => report.status === "SUBMITTED"
            ).length,
            description: "Awaiting assessment",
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
            description: "Review completed",
            style: "text-success"
        }
    ];

    return (
        <section
            aria-label="Your report statistics"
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
                            text-4xl font-semibold
                            leading-none tracking-tight
                            tabular-nums sm:text-5xl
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

    if (!message) {
        return null;
    }

    const isError = type === "error";

    const Icon = isError ? CircleAlert : CircleCheck;

    return (
        <div
            role={isError ? "alert" : "status"}
            className={`
                flex items-start gap-3
                rounded-card p-4 text-sm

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
   REPORT DETAIL FIELD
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
   IMPACT AND WARNING SIGN TAGS
========================================= */

function DetailTags({ title, values, labels }) {

    return (
        <section className="flex flex-col gap-3">

            <h4 className="m-0! text-xs font-semibold text-ink-muted">
                {title}
            </h4>

            {values?.length > 0 ? (
                <div className="flex flex-wrap gap-2">

                    {values.map(value => (
                        <span
                            key={value}
                            className="rounded-full bg-panel px-3 py-1.5 text-xs font-medium text-ink"
                        >
                            {labels[value] ?? value}
                        </span>
                    ))}

                </div>
            ) : (
                <p className="m-0! text-sm text-ink-muted">
                    None recorded
                </p>
            )}

        </section>
    );

}


/* =========================================
   EXPANDED REPORT DETAILS
========================================= */

function ReportDetails({
    report,
    onEdit,
    onDelete,
    disabled
}) {

    const editable = report.status === "SUBMITTED";

    const hasFinancialLoss =
        report.financialLossOccurred ||
        report.impactTypes?.includes("FINANCIAL_LOSS");

    return (
        <section
            id={`report-details-${report.id}`}
            aria-label={`Details for ${report.title}`}
            className="flex flex-col gap-7 rounded-card bg-canvas p-5 sm:p-7"
        >

            {/* INCIDENT DESCRIPTION */}

            <div className="flex flex-col gap-3">

                <h3 className="m-0! text-lg font-semibold">
                    Incident details
                </h3>

                <p className="m-0! whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-ink">
                    {report.description}
                </p>

            </div>


            {/* INCIDENT METADATA */}

            <dl className="m-0! grid gap-5 sm:grid-cols-2">

                <DetailField
                    label="Report reference"
                    value={report.id}
                    mono
                />

                <DetailField
                    label="Incident date"
                    value={report.incidentDate}
                />

                <DetailField
                    label="Sender or source"
                    value={report.senderOrSource}
                />

                <DetailField
                    label="Suspicious URL"
                    value={report.suspiciousUrl}
                    mono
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


            {/* INCIDENT IMPACT */}

            <DetailTags
                title="Incident impact"
                values={report.impactTypes}
                labels={impactTypes}
            />


            {/* CONDITIONAL FINANCIAL INFORMATION */}

            {hasFinancialLoss && (
                <div className="flex flex-col gap-4">

                    <h3 className="m-0! text-lg font-semibold">
                        Financial information
                    </h3>

                    <dl className="m-0! grid gap-5 sm:grid-cols-2">

                        <DetailField
                            label="Financial loss"
                            value={
                                report.amountLost != null
                                    ? `${report.currency ?? ""} ${report.amountLost}`.trim()
                                    : "Amount unknown"
                            }
                        />

                        <DetailField
                            label="Payment method"
                            value={
                                paymentMethods[report.paymentMethod]
                                ?? report.paymentMethod
                            }
                        />

                    </dl>

                </div>
            )}


            {/* WARNING SIGNS */}

            <DetailTags
                title="Observed warning signs"
                values={report.warningSigns}
                labels={warningSigns}
            />


            {/* INVESTIGATION INFORMATION */}

            <section className="flex flex-col gap-4 rounded-card bg-panel p-5">

                <div className="flex flex-wrap items-center justify-between gap-3">

                    <h3 className="m-0! text-lg font-semibold">
                        Investigation status
                    </h3>

                    <StatusBadge status={report.status} />

                </div>

                <p className="m-0! text-sm leading-relaxed text-ink-muted">
                    {getStatusMessage(report.status)}
                </p>

                <div className="flex flex-col gap-2">

                    <span className="text-xs font-semibold text-ink-muted">
                        Assessment outcome
                    </span>

                    <strong
                        className={`
                            text-base font-semibold
                            ${assessmentStyles[report.assessmentOutcome]
                                ?? "text-ink-muted"}
                        `}
                    >
                        {assessmentLabels[report.assessmentOutcome]
                            ?? "Not available"}
                    </strong>

                </div>

                {report.reviewedAt && (
                    <dl className="m-0! grid gap-4 sm:grid-cols-2">

                        <DetailField
                            label="Reviewed on"
                            value={formatDate(report.reviewedAt)}
                        />

                        <DetailField
                            label="Reviewed by"
                            value={report.reviewedBy}
                        />

                    </dl>
                )}

                <p className="m-0! text-xs leading-relaxed text-ink-muted">
                    Ngao assessments do not constitute an official
                    cybercrime investigation or legal determination.
                </p>

            </section>


            {/* REPORT MANAGEMENT ACTIONS */}

            {editable && (
                <div className="flex flex-wrap items-center gap-3">

                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onEdit(report.id)}
                        className={secondaryAction}
                    >
                        <Pencil size={16} aria-hidden="true" />
                        Edit report
                    </button>

                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onDelete(report)}
                        className="
                            inline-flex min-h-11 items-center
                            justify-center gap-2 rounded-control
                            border-0 bg-danger-soft px-4 py-2.5
                            text-sm font-medium text-danger
                            hover:bg-red-100
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >
                        <Trash2 size={16} aria-hidden="true" />
                        Delete report
                    </button>

                </div>
            )}

        </section>
    );

}


/* =========================================
   REPORT MANAGEMENT TABLE
========================================= */

function ReportsTable({
    reports,
    expandedId,
    onToggle,
    onEdit,
    onDelete,
    disabled
}) {

    const headingClass = `
        px-5 py-4 text-left
        text-xs font-semibold
        whitespace-nowrap text-ink-muted
    `;

    return (
        <div
            role="region"
            aria-label="Incident history table"
            tabIndex={0}
            className="w-full overflow-x-auto"
        >

            <table className="w-full min-w-[740px] border-collapse text-sm">

                <caption className="sr-only">
                    Your submitted incident reports and their investigation statuses
                </caption>

                <thead className="bg-canvas">

                    <tr>
                        <th scope="col" className={headingClass}>
                            Incident
                        </th>

                        <th scope="col" className={headingClass}>
                            Platform
                        </th>

                        <th scope="col" className={headingClass}>
                            Submitted on
                        </th>

                        <th scope="col" className={headingClass}>
                            Status
                        </th>

                        <th scope="col" className={headingClass}>
                            Details
                        </th>
                    </tr>

                </thead>

                <tbody>

                    {reports.map(report => {

                        const expanded = expandedId === report.id;

                        return (
                            <Fragment key={report.id}>

                                <tr
                                    className={`
                                        border-0 border-b border-solid
                                        border-line transition-colors

                                        ${expanded
                                            ? "bg-brand-light/40"
                                            : "hover:bg-canvas"}
                                    `}
                                >

                                    {/* INCIDENT TITLE AND CATEGORY */}

                                    <td className="max-w-[300px] px-5 py-5 align-middle">

                                        <div className="flex flex-col gap-2">

                                            <button
                                                type="button"
                                                onClick={() => onToggle(report.id)}
                                                disabled={disabled}
                                                aria-expanded={expanded}
                                                aria-controls={
                                                    expanded
                                                        ? `report-details-${report.id}`
                                                        : undefined
                                                }
                                                className="
                                                    border-0 bg-transparent
                                                    p-0! text-left text-sm
                                                    font-semibold text-ink-strong
                                                    [overflow-wrap:anywhere]
                                                    hover:text-brand
                                                    disabled:opacity-50
                                                "
                                            >
                                                {report.title}
                                            </button>

                                            <span className="text-xs text-ink-muted">
                                                {scamCategories[report.category]
                                                    ?? report.category}
                                            </span>

                                        </div>

                                    </td>


                                    {/* PLATFORM */}

                                    <td className="whitespace-nowrap px-5 py-5 text-ink">

                                        {platforms[report.platform]
                                            ?? report.platform}

                                    </td>


                                    {/* SUBMISSION DATE */}

                                    <td className="whitespace-nowrap px-5 py-5 text-xs text-ink-muted">

                                        {formatDate(report.createdAt)}

                                    </td>


                                    {/* STATUS */}

                                    <td className="px-5 py-5">

                                        <StatusBadge status={report.status} />

                                    </td>


                                    {/* EXPAND DETAILS */}

                                    <td className="px-5 py-5">

                                        <button
                                            type="button"
                                            disabled={disabled}
                                            onClick={() => onToggle(report.id)}
                                            aria-label={
                                                expanded
                                                    ? `Hide details for ${report.title}`
                                                    : `View details for ${report.title}`
                                            }
                                            aria-expanded={expanded}
                                            aria-controls={
                                                expanded
                                                    ? `report-details-${report.id}`
                                                    : undefined
                                            }
                                            className="
                                                inline-flex min-h-10
                                                items-center gap-2
                                                whitespace-nowrap
                                                rounded-control border-0
                                                bg-transparent px-3
                                                text-xs font-semibold text-brand
                                                hover:bg-brand-light
                                                disabled:opacity-50
                                            "
                                        >
                                            {expanded ? "Close" : "View"}

                                            {expanded ? (
                                                <ChevronUp
                                                    size={16}
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <ChevronDown
                                                    size={16}
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </button>

                                    </td>

                                </tr>


                                {/* EXPANDABLE REPORT INFORMATION */}

                                {expanded && (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-5">

                                            <ReportDetails
                                                report={report}
                                                onEdit={onEdit}
                                                onDelete={onDelete}
                                                disabled={disabled}
                                            />

                                        </td>
                                    </tr>
                                )}

                            </Fragment>
                        );

                    })}

                </tbody>

            </table>

        </div>
    );

}


/* =========================================
   EMPTY STATE
========================================= */

function EmptyState({ hasReports, onClearFilters }) {

    return (
        <div className="flex flex-col items-center gap-5 px-6 py-16 text-center">

            <FileText
                size={43}
                strokeWidth={1.3}
                className="text-ink-muted"
                aria-hidden="true"
            />

            <h3 className="m-0! text-xl font-semibold">

                {hasReports
                    ? "No matching reports"
                    : "No incidents reported yet"}

            </h3>

            <p className="m-0! max-w-sm text-sm leading-relaxed text-ink-muted">

                {hasReports
                    ? "Try a different search term or clear your filters."
                    : "Your submitted incidents will appear here, along with their investigation statuses."}

            </p>

            {hasReports ? (
                <button
                    type="button"
                    onClick={onClearFilters}
                    className={secondaryAction}
                >
                    Clear filters
                </button>
            ) : (
                <Link
                    to="/report"
                    className={primaryAction}
                >
                    <Plus size={18} aria-hidden="true" />
                    Submit your first report
                </Link>
            )}

        </div>
    );

}


/* =========================================
   DEDICATED REPORT EDITOR
========================================= */

function ReportEditor({
    report,
    onSave,
    onCancel,
    error,
    busy
}) {

    const headingRef = useRef(null);

    useEffect(() => {
        headingRef.current?.focus();
    }, []);

    return (
        <main className="mx-auto max-w-[900px] px-5 py-8 sm:px-8 lg:px-10">

            <button
                type="button"
                onClick={onCancel}
                disabled={busy}
                className={`${textAction} mb-7`}
            >
                <ArrowLeft size={17} aria-hidden="true" />
                Back to your reports
            </button>

            <header className="mb-9 flex flex-col gap-4">

                <p className="m-0! text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                    Manage incident
                </p>

                <h1
                    ref={headingRef}
                    tabIndex={-1}
                    className="m-0! text-3xl font-semibold tracking-tight sm:text-4xl"
                >
                    Edit your report.
                </h1>

                <p className="m-0! text-sm leading-relaxed text-ink-muted">
                    Update your incident information and review
                    the changes before saving.
                </p>

                <span className="break-all font-mono text-xs text-ink-muted">
                    Reference: {report.id}
                </span>

            </header>

            <ReportForm
                key={report.id}
                initialValues={toFormValues(report)}
                onSave={onSave}
                submitLabel="Save Changes"
                submittingLabel="Saving changes..."
                resetOnSuccess={false}
                submitError={error}
            />

            <div className="mt-6 flex justify-end">

                <button
                    type="button"
                    disabled={busy}
                    onClick={onCancel}
                    className={secondaryAction}
                >
                    Cancel editing
                </button>

            </div>

        </main>
    );

}


/* =========================================
   REPORTER DASHBOARD
========================================= */

function UserDashboard() {

    const [reports, setReports] = useState(null);

    const [filter, setFilter] = useState("ALL");

    const [search, setSearch] = useState("");

    const [expandedId, setExpandedId] = useState(null);

    const [loadingReports, setLoadingReports] = useState(true);

    const [refreshing, setRefreshing] = useState(false);

    const [pageError, setPageError] = useState("");

    const [pageMessage, setPageMessage] = useState("");

    const [editingReport, setEditingReport] = useState(null);

    const [editError, setEditError] = useState("");

    const [busy, setBusy] = useState("");


    /* =====================================
       INITIAL REPORT LOAD
    ===================================== */

    useEffect(() => {

        let active = true;

        async function loadReports() {

            try {

                const data = await fetchMyReports();

                if (active) {
                    setReports(data);
                }

            } catch (error) {

                if (active) {
                    setPageError(
                        getErrorMessage(
                            error,
                            "Unable to load your reports."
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

        setRefreshing(true);
        setPageError("");
        setPageMessage("");

        try {

            const data = await fetchMyReports();

            setReports(data);

            setExpandedId(current =>
                data.some(report => report.id === current)
                    ? current
                    : null
            );

        } catch (error) {

            setPageError(
                getErrorMessage(
                    error,
                    "Unable to refresh your reports."
                )
            );

        } finally {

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
                    filter === "ALL" ||
                    report.status === filter;

                const searchableContent = [
                    report.title,
                    report.id,
                    report.category,
                    scamCategories[report.category],
                    report.platform,
                    platforms[report.platform],
                    reportStatuses[report.status]
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                const matchesSearch =
                    !query || searchableContent.includes(query);

                return matchesStatus && matchesSearch;

            })
            .sort((first, second) => {

                const firstDate =
                    Date.parse(first.createdAt) || 0;

                const secondDate =
                    Date.parse(second.createdAt) || 0;

                return secondDate - firstDate;

            });

    }, [reports, search, filter]);


    function clearFilters() {

        setFilter("ALL");
        setSearch("");
        setExpandedId(null);

    }


    function toggleReport(reportId) {

        setExpandedId(current =>
            current === reportId
                ? null
                : reportId
        );

    }


    /* =====================================
       REPLACE UPDATED REPORT IN LOCAL STATE
    ===================================== */

    function replaceReport(updatedReport) {

        setReports(current =>
            (current ?? []).map(report =>
                report.id === updatedReport.id
                    ? updatedReport
                    : report
            )
        );

    }


    /* =====================================
       OPEN EDITOR
    ===================================== */

    async function handleEdit(reportId) {

        if (busy || refreshing || editingReport) {
            return;
        }

        setBusy("opening");
        setPageError("");
        setPageMessage("");
        setEditError("");

        try {

            const report = await apiRequest(
                `/reports/${encodeURIComponent(reportId)}`
            );

            replaceReport(report);

            if (report.status !== "SUBMITTED") {

                setPageError(
                    "This report can no longer be edited because its status has changed."
                );

                return;

            }

            setEditingReport(report);

        } catch (error) {

            setPageError(
                getErrorMessage(
                    error,
                    "Unable to open the report."
                )
            );

        } finally {

            setBusy("");

        }

    }


    /* =====================================
       UPDATE REPORT
    ===================================== */

    async function handleUpdate(payload) {

        if (!editingReport || busy) {
            return false;
        }

        setBusy("updating");
        setEditError("");

        try {

            const updatedReport = await apiRequest(
                `/reports/${encodeURIComponent(editingReport.id)}`,
                {
                    method: "PUT",
                    body: payload
                }
            );

            replaceReport(updatedReport);

            setExpandedId(updatedReport.id);

            setEditingReport(null);

            setPageMessage(
                "Your report has been updated successfully."
            );

            return true;

        } catch (error) {

            if (error.status === 409) {

                setEditError(
                    "This report is no longer editable. Cancel editing and refresh your reports."
                );

            } else {

                setEditError(
                    getErrorMessage(
                        error,
                        "Unable to update the report."
                    )
                );

            }

            return false;

        } finally {

            setBusy("");

        }

    }


    function cancelEditing() {

        if (busy) {
            return;
        }

        setEditingReport(null);
        setEditError("");

    }


    /* =====================================
       DELETE REPORT
    ===================================== */

    async function handleDelete(report) {

        if (
            report.status !== "SUBMITTED" ||
            busy ||
            refreshing ||
            editingReport
        ) {
            return;
        }

        const confirmed = window.confirm(
            `Delete "${report.title}"?\n\nThis action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        setBusy("deleting");
        setPageError("");
        setPageMessage("");

        try {

            await apiRequest(
                `/reports/${encodeURIComponent(report.id)}`,
                {
                    method: "DELETE"
                }
            );

            setReports(current =>
                (current ?? []).filter(
                    item => item.id !== report.id
                )
            );

            setExpandedId(current =>
                current === report.id
                    ? null
                    : current
            );

            setPageMessage(
                "Your report has been deleted successfully."
            );

        } catch (error) {

            if (error.status === 409) {

                setPageError(
                    "This report can no longer be deleted because its status has changed. Refresh your reports."
                );

            } else {

                setPageError(
                    getErrorMessage(
                        error,
                        "Unable to delete the report."
                    )
                );

            }

        } finally {

            setBusy("");

        }

    }


    /* =====================================
       INTERACTION STATE
    ===================================== */

    const actionsDisabled =
        Boolean(busy) ||
        refreshing ||
        loadingReports ||
        Boolean(editingReport);


    /* =====================================
       DEDICATED EDITING VIEW
    ===================================== */

    if (editingReport) {

        return (
            <ReportEditor
                report={editingReport}
                onSave={handleUpdate}
                onCancel={cancelEditing}
                error={editError}
                busy={Boolean(busy)}
            />
        );

    }


    /* =====================================
       DASHBOARD PRESENTATION
    ===================================== */

    return (
        <main className="mx-auto flex max-w-app flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">

            {/* DASHBOARD HEADER */}

            <header className="flex flex-wrap items-end justify-between gap-5">

                <div className="flex min-w-0 flex-col gap-3">

                    <p className="m-0! text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                        Overview
                    </p>

                    <h1 className="m-0! text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight! tracking-tight">
                        Your reports.
                    </h1>

                    <p className="m-0! max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                        Manage your submitted incidents and track
                        investigation outcomes in one place.
                    </p>

                </div>

                <Link
                    to="/report"
                    className={primaryAction}
                >
                    <Plus size={19} aria-hidden="true" />
                    New report
                </Link>

            </header>


            {/* DASHBOARD STATISTICS */}

            <ReportStatistics reports={reports} />


            {/* SERVER FEEDBACK */}

            <FeedbackMessage
                message={pageError}
                onDismiss={() => setPageError("")}
            />

            <FeedbackMessage
                message={pageMessage}
                type="success"
                onDismiss={() => setPageMessage("")}
            />


            {/* INCIDENT MANAGEMENT */}

            <section
                aria-labelledby="incident-history-heading"
                aria-busy={loadingReports || refreshing || Boolean(busy)}
                className="flex min-w-0 flex-col gap-6 rounded-section bg-panel p-5 sm:p-7"
            >

                {/* SECTION INTRODUCTION */}

                <div className="flex flex-wrap items-start justify-between gap-4">

                    <div className="flex flex-col gap-2">

                        <h2
                            id="incident-history-heading"
                            className="m-0! text-xl font-semibold tracking-tight sm:text-2xl"
                        >
                            Incident history
                        </h2>

                        <p className="m-0! text-sm leading-relaxed text-ink-muted">
                            Review, manage and monitor your reported incidents.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={refreshReports}
                        disabled={actionsDisabled}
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


                {/* SEARCH AND FILTER CONTROLS */}

                <div className="flex flex-col gap-3 sm:flex-row">

                    <div className="relative min-w-0 flex-1">

                        <Search
                            size={18}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted"
                            aria-hidden="true"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={event => {
                                setSearch(event.target.value);
                                setExpandedId(null);
                            }}
                            aria-label="Search reports"
                            placeholder="Search reports..."
                            className="
                                min-h-12! w-full!
                                rounded-control! border-0!
                                bg-canvas! pl-12! pr-4!
                                text-sm
                            "
                        />

                    </div>

                    <div className="w-full sm:w-[200px]">

                        <select
                            value={filter}
                            onChange={event => {
                                setFilter(event.target.value);
                                setExpandedId(null);
                            }}
                            aria-label="Filter reports by status"
                            className="
                                min-h-12! w-full!
                                rounded-control! border-0!
                                bg-canvas! px-4!
                                text-sm
                            "
                        >

                            <option value="ALL">
                                All statuses
                            </option>

                            {Object.entries(reportStatuses).map(
                                ([value, label]) => (

                                    <option
                                        key={value}
                                        value={value}
                                    >
                                        {label}
                                    </option>

                                )
                            )}

                        </select>

                    </div>

                    {(search || filter !== "ALL") && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className={textAction}
                        >
                            <X size={16} aria-hidden="true" />
                            Clear
                        </button>
                    )}

                </div>


                {/* INITIAL LOADING STATE */}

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

                        Loading your reports...

                    </div>
                )}


                {/* FAILED INITIAL LOAD */}

                {!loadingReports && reports === null && (
                    <div className="flex flex-col items-center gap-4 py-12 text-center">

                        <CircleAlert
                            size={34}
                            strokeWidth={1.5}
                            className="text-ink-muted"
                            aria-hidden="true"
                        />

                        <h3 className="m-0! text-lg font-semibold">
                            Reports are unavailable.
                        </h3>

                        <p className="m-0! text-sm text-ink-muted">
                            We could not retrieve your incident history.
                        </p>

                        <button
                            type="button"
                            onClick={refreshReports}
                            disabled={actionsDisabled}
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
                        onClearFilters={clearFilters}
                    />

                )}


                {/* INCIDENT HISTORY TABLE */}

                {!loadingReports &&
                    visibleReports.length > 0 && (

                    <ReportsTable
                        reports={visibleReports}
                        expandedId={expandedId}
                        onToggle={toggleReport}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        disabled={actionsDisabled}
                    />

                )}


                {/* RESULT COUNT */}

                {!loadingReports && reports !== null && (
                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <p
                            aria-live="polite"
                            className="m-0! text-xs tabular-nums text-ink-muted"
                        >
                            Showing {visibleReports.length} of {reports.length} reports
                        </p>

                        <span className="text-xs text-ink-muted">
                            Newest first
                        </span>

                    </div>
                )}

            </section>


            {/* SAFETY REMINDER */}

            <section className="flex flex-wrap items-center justify-between gap-5 rounded-section bg-[#101B2B] p-6 sm:p-8">

                <div className="flex min-w-0 flex-1 items-start gap-4">

                    <Info
                        size={23}
                        strokeWidth={1.5}
                        className="mt-1 shrink-0 text-[#A8C7FF]"
                        aria-hidden="true"
                    />

                    <div className="flex flex-col gap-3">

                        <h2 className="m-0! text-lg font-semibold text-white!">
                            Stay informed. Stay safe.
                        </h2>

                        <p className="m-0! max-w-xl text-sm leading-relaxed text-slate-300">
                            Avoid responding to suspicious messages,
                            sharing credentials, sending money or
                            opening unfamiliar links. Use fictional
                            information when testing Ngao.
                        </p>

                    </div>

                </div>

                <Link
                    to="/contact"
                    className="
                        inline-flex min-h-11 items-center
                        gap-2 rounded-control bg-white/10
                        px-4 py-3 text-sm font-medium
                        text-white! no-underline
                        hover:bg-white/20
                    "
                >
                    Help Centre
                    <ArrowRight size={16} aria-hidden="true" />
                </Link>

            </section>

        </main>
    );

}


export default UserDashboard;