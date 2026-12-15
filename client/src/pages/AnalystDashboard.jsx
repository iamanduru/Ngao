import {
    useEffect,
    useMemo,
    useState
} from "react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth.js";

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

import "./AnalystDashboard.css";


/* =========================================
   INVESTIGATION STATUS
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


/* =========================================
   FETCH REPORTS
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


/* =========================================
   REUSABLE DETAIL FIELD
========================================= */

function DetailField({ label, value }) {

    return (
        <div>
            <span>{label}</span>
            <strong>{value ?? "Not provided"}</strong>
        </div>
    );

}


/* =========================================
   REPORT REVIEW CARD
========================================= */

function ReportReviewCard({
    report,
    expanded,
    busy,
    updating,
    onToggle,
    onReview
}) {

    const [selectedOutcome, setSelectedOutcome] =
        useState("");

    const canStartReview =
        report.status === "SUBMITTED";

    const canResolve =
        report.status === "UNDER_REVIEW";


    async function startReview() {

        await onReview(
            report.id,
            "UNDER_REVIEW",
            "NOT_ASSESSED"
        );

    }


    async function resolveReview() {

        if (!Object.hasOwn(finalOutcomes, selectedOutcome)) {
            return;
        }

        const confirmed = window.confirm(
            "Resolve this investigation with the selected assessment? " +
            "The assessment cannot be changed through the current workflow."
        );

        if (!confirmed) {
            return;
        }

        await onReview(
            report.id,
            "RESOLVED",
            selectedOutcome
        );

    }


    return (

        <article className="report-review-card">

            {/* REPORT HEADER */}

            <div className="report-card-top">

                <div>

                    <span className="report-id">
                        {report.id}
                    </span>

                    <h3>{report.title}</h3>

                </div>

                <StatusBadge status={report.status} />

            </div>


            {/* REPORT METADATA */}

            <div className="report-meta">

                <span>
                    {scamCategories[report.category]
                        ?? report.category}
                </span>

                <span>
                    {platforms[report.platform]
                        ?? report.platform}
                </span>

                <span>
                    Submitted by{" "}
                    {report.reporterName ?? "Unknown reporter"}
                </span>

                <span>
                    {formatDate(report.createdAt)}
                </span>

            </div>


            {/* ASSESSMENT OUTCOME */}

            <div className="analyst-assessment-summary">

                <span>Assessment</span>

                <strong>
                    {assessmentLabels[report.assessmentOutcome]
                        ?? "Not available"}
                </strong>

            </div>


            {/* INCIDENT DESCRIPTION */}

            <p className="report-description">
                {report.description}
            </p>


            {/* DETAILS BUTTON */}

            <div className="report-card-actions">

                <button
                    type="button"
                    className="details-button"
                    onClick={onToggle}
                    aria-expanded={expanded}
                    aria-controls={`details-${report.id}`}
                >
                    {expanded
                        ? "Hide Details"
                        : "View Details"}
                </button>

                {report.status === "RESOLVED" && (
                    <span className="analyst-closed-label">
                        Investigation completed
                    </span>
                )}

            </div>


            {/* EXPANDED REPORT DETAILS */}

            <div
                className="report-details-panel"
                id={`details-${report.id}`}
                hidden={!expanded}
            >

                {expanded && (

                    <>

                        <div className="report-detail-grid">

                            <DetailField
                                label="Reporter"
                                value={report.reporterName}
                            />

                            <DetailField
                                label="Reporter Reference"
                                value={report.reporterId}
                            />

                            <DetailField
                                label="Category"
                                value={
                                    scamCategories[report.category]
                                    ?? report.category
                                }
                            />

                            <DetailField
                                label="Platform"
                                value={
                                    platforms[report.platform]
                                    ?? report.platform
                                }
                            />

                            <DetailField
                                label="Sender / Source"
                                value={report.senderOrSource}
                            />

                            <DetailField
                                label="Incident Date"
                                value={report.incidentDate}
                            />

                            <DetailField
                                label="Submitted"
                                value={formatDate(report.createdAt)}
                            />

                            <DetailField
                                label="Last Updated"
                                value={formatDate(report.updatedAt)}
                            />

                        </div>


                        {/* SUSPICIOUS URL */}

                        {report.suspiciousUrl && (

                            <div className="analyst-url-section">

                                <span>
                                    Reported suspicious URL
                                </span>

                                <code>
                                    {report.suspiciousUrl}
                                </code>

                                <small>
                                    Displayed as plain text for safety.
                                    Do not open unfamiliar links during review.
                                </small>

                            </div>

                        )}


                        {/* INCIDENT IMPACT */}

                        <div className="analyst-warning-section">

                            <span className="detail-section-label">
                                Reported incident impact
                            </span>

                            <div className="warning-tags">

                                {(report.impactTypes ?? []).map(
                                    impact => (

                                        <span key={impact}>

                                            {impactTypes[impact]
                                                ?? impact}

                                        </span>

                                    )
                                )}

                                {!report.impactTypes?.length && (
                                    <span>No impact information provided</span>
                                )}

                            </div>

                        </div>


                        {/* FINANCIAL LOSS INFORMATION */}

                        {report.financialLossOccurred && (

                            <section className="analyst-financial-section">

                                <h4>Reported financial loss</h4>

                                <div className="report-detail-grid">

                                    <DetailField
                                        label="Amount Lost"
                                        value={
                                            report.amountLost != null
                                                ? report.amountLost
                                                : "Unknown"
                                        }
                                    />

                                    <DetailField
                                        label="Currency"
                                        value={report.currency}
                                    />

                                    <DetailField
                                        label="Payment Method"
                                        value={
                                            paymentMethods[report.paymentMethod]
                                            ?? report.paymentMethod
                                        }
                                    />

                                </div>

                            </section>

                        )}


                        {/* WARNING SIGNS */}

                        <div className="analyst-warning-section">

                            <span className="detail-section-label">
                                Reported warning signs
                            </span>

                            <div className="warning-tags">

                                {(report.warningSigns ?? []).map(
                                    sign => (

                                        <span key={sign}>

                                            {warningSigns[sign] ?? sign}

                                        </span>

                                    )
                                )}

                                {!report.warningSigns?.length && (
                                    <span>No warning signs selected</span>
                                )}

                            </div>

                        </div>


                        {/* REVIEW INFORMATION */}

                        <div className="review-history">

                            <span className="detail-section-label">
                                Review information
                            </span>

                            <p>

                                Assessment:{" "}

                                {assessmentLabels[report.assessmentOutcome]
                                    ?? "Not available"}

                            </p>

                            {report.reviewedAt ? (

                                <>

                                    <p>
                                        Reviewed by:{" "}
                                        {report.reviewedBy ?? "Not available"}
                                    </p>

                                    <p>
                                        Completed:{" "}
                                        {formatDate(report.reviewedAt)}
                                    </p>

                                </>

                            ) : (

                                <p>
                                    No completed assessment has been recorded.
                                </p>

                            )}

                        </div>


                        {/* INVESTIGATION ACTIONS */}

                        <section className="analyst-investigation-actions">

                            <h4>Investigation actions</h4>


                            {/* SUBMITTED */}

                            {canStartReview && (

                                <>

                                    <p>
                                        Start reviewing this incident.
                                        The reporter will no longer be able
                                        to edit or delete it.
                                    </p>

                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        disabled={busy}
                                        onClick={startReview}
                                    >

                                        {updating
                                            ? "Starting investigation..."
                                            : "Start Investigation"}

                                    </button>

                                </>

                            )}


                            {/* UNDER REVIEW */}

                            {canResolve && (

                                <>

                                    <p>
                                        Select an assessment based on the
                                        available report information.
                                    </p>

                                    <div className="status-control">

                                        <label
                                            htmlFor={`assessment-${report.id}`}
                                        >
                                            Final assessment outcome
                                        </label>

                                        <select
                                            id={`assessment-${report.id}`}
                                            value={selectedOutcome}
                                            disabled={busy}
                                            onChange={event =>
                                                setSelectedOutcome(
                                                    event.target.value
                                                )
                                            }
                                        >

                                            <option value="">
                                                Select assessment
                                            </option>

                                            {Object.entries(finalOutcomes).map(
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

                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        disabled={
                                            busy ||
                                            !Object.hasOwn(
                                                finalOutcomes,
                                                selectedOutcome
                                            )
                                        }
                                        onClick={resolveReview}
                                    >

                                        {updating
                                            ? "Resolving investigation..."
                                            : "Resolve Investigation"}

                                    </button>

                                </>

                            )}


                            {/* TERMINAL STATUS */}

                            {!canStartReview && !canResolve && (

                                <p className="analyst-closed-label">

                                    No further investigation actions
                                    are available for this report.

                                </p>

                            )}


                            <small className="assessment-disclaimer">

                                Assessments made through Ngao are
                                preliminary and do not constitute
                                official findings of fraud or
                                criminal activity.

                            </small>

                        </section>

                    </>

                )}

            </div>

        </article>

    );

}


/* =========================================
   ANALYST DASHBOARD
========================================= */

function AnalystDashboard() {

    const navigate = useNavigate();

    const { user, logout } = useAuth();

    const [reports, setReports] = useState(null);

    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const [categoryFilter, setCategoryFilter] =
        useState("ALL");

    const [assessmentFilter, setAssessmentFilter] =
        useState("ALL");

    const [loadingReports, setLoadingReports] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [loggingOut, setLoggingOut] =
        useState(false);

    const [pageError, setPageError] =
        useState("");

    const [actionMessage, setActionMessage] =
        useState("");

    const [expandedReportId, setExpandedReportId] =
        useState(null);

    const [updatingReportId, setUpdatingReportId] =
        useState(null);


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
                        error.message ||
                        "Unable to load reports."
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
       REFRESH REPORTS
    ===================================== */

    async function refreshReports() {

        setRefreshing(true);
        setPageError("");
        setActionMessage("");

        try {

            const data = await fetchAllReports();

            setReports(data);

        } catch (error) {

            setPageError(
                error.message ||
                "Unable to refresh reports."
            );

        } finally {

            setRefreshing(false);

        }

    }


    /* =====================================
       STATISTICS
    ===================================== */

    const statistics = useMemo(() => {

        const items = reports ?? [];

        return {
            total: items.length,

            submitted: items.filter(
                report => report.status === "SUBMITTED"
            ).length,

            underReview: items.filter(
                report => report.status === "UNDER_REVIEW"
            ).length,

            resolved: items.filter(
                report => report.status === "RESOLVED"
            ).length
        };

    }, [reports]);


    /* =====================================
       FILTER REPORTS
    ===================================== */

    const visibleReports = useMemo(() => {

        return (reports ?? []).filter(report => {

            const matchesStatus =
                statusFilter === "ALL" ||
                report.status === statusFilter;

            const matchesCategory =
                categoryFilter === "ALL" ||
                report.category === categoryFilter;

            const matchesAssessment =
                assessmentFilter === "ALL" ||
                report.assessmentOutcome === assessmentFilter;

            return (
                matchesStatus &&
                matchesCategory &&
                matchesAssessment
            );

        });

    }, [
        reports,
        statusFilter,
        categoryFilter,
        assessmentFilter
    ]);


    /* =====================================
       EXPAND REPORT
    ===================================== */

    function toggleReportDetails(reportId) {

        setExpandedReportId(currentId =>
            currentId === reportId
                ? null
                : reportId
        );

    }


    /* =====================================
       INVESTIGATION API
    ===================================== */

    async function handleReview(
        reportId,
        status,
        assessmentOutcome
    ) {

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
                status === "UNDER_REVIEW"
                    ? "Investigation started successfully."
                    : "Investigation resolved successfully."
            );

            return true;

        } catch (error) {

            if (error.status === 409) {

                setPageError(
                    "The report status has changed or the requested " +
                    "transition is not permitted. Refresh the reports."
                );

            } else if (error.status === 401) {

                setPageError(
                    "Your session has expired. Please sign in again."
                );

            } else if (error.status === 403) {

                setPageError(
                    "Access denied. Verify your analyst session."
                );

            } else {

                setPageError(
                    error.message ||
                    "Unable to update the investigation."
                );

            }

            return false;

        } finally {

            setUpdatingReportId(null);

        }

    }


    /* =====================================
       RESET FILTERS
    ===================================== */

    function resetFilters() {

        setStatusFilter("ALL");
        setCategoryFilter("ALL");
        setAssessmentFilter("ALL");

    }


    /* =====================================
       LOGOUT
    ===================================== */

    async function handleLogout() {

        setLoggingOut(true);
        setPageError("");

        try {

            await logout();

            navigate("/analyst/login", {
                replace: true
            });

        } catch (error) {

            setPageError(
                error.message ||
                "Unable to log out."
            );

        } finally {

            setLoggingOut(false);

        }

    }


    const busy =
        loadingReports ||
        refreshing ||
        loggingOut ||
        updatingReportId !== null;


    return (

        <main className="analyst-dashboard">

            <div className="container">


                {/* DASHBOARD HEADER */}

                <section className="analyst-dashboard-header animate-fade-up">

                    <div>

                        <p className="eyebrow">
                            SAFETY ANALYST
                        </p>

                        <h1>Investigation Dashboard</h1>

                        <p>

                            Welcome, {user?.name}.
                            Review reported digital incidents,
                            examine their impacts and record
                            assessment outcomes.

                        </p>

                    </div>

                    <button
                        type="button"
                        className="btn btn-outline"
                        onClick={handleLogout}
                        disabled={busy}
                    >

                        {loggingOut ? "Signing out..." : "Logout"}

                    </button>

                </section>


                {/* DASHBOARD STATISTICS */}

                <section
                    className="analyst-stats"
                    aria-label="Investigation statistics"
                >

                    {[
                        ["Total Reports", statistics.total],
                        ["Submitted", statistics.submitted],
                        ["Under Review", statistics.underReview],
                        ["Resolved", statistics.resolved]
                    ].map(([label, value]) => (

                        <article
                            className="analyst-stat-card"
                            key={label}
                        >

                            <span>{label}</span>

                            <strong>
                                {reports ? value : "—"}
                            </strong>

                        </article>

                    ))}

                </section>


                {/* REPORT MANAGEMENT */}

                <section className="analyst-report-section">

                    <div className="analyst-section-heading">

                        <div>

                            <p className="eyebrow">
                                INCIDENT MANAGEMENT
                            </p>

                            <h2>Reported incidents</h2>

                        </div>

                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={refreshReports}
                            disabled={busy}
                        >

                            {refreshing
                                ? "Refreshing..."
                                : "Refresh Reports"}

                        </button>

                    </div>


                    {/* FILTERS */}

                    <div className="analyst-filters">

                        <div>

                            <label htmlFor="analyst-status-filter">
                                Investigation Status
                            </label>

                            <select
                                id="analyst-status-filter"
                                value={statusFilter}
                                onChange={event =>
                                    setStatusFilter(event.target.value)
                                }
                            >

                                <option value="ALL">
                                    All Statuses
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


                        <div>

                            <label htmlFor="analyst-category-filter">
                                Scam Category
                            </label>

                            <select
                                id="analyst-category-filter"
                                value={categoryFilter}
                                onChange={event =>
                                    setCategoryFilter(event.target.value)
                                }
                            >

                                <option value="ALL">
                                    All Categories
                                </option>

                                {Object.entries(scamCategories).map(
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


                        <div>

                            <label htmlFor="analyst-assessment-filter">
                                Assessment Outcome
                            </label>

                            <select
                                id="analyst-assessment-filter"
                                value={assessmentFilter}
                                onChange={event =>
                                    setAssessmentFilter(event.target.value)
                                }
                            >

                                <option value="ALL">
                                    All Assessments
                                </option>

                                {Object.entries(assessmentLabels).map(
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


                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={resetFilters}
                        >
                            Reset Filters
                        </button>

                    </div>


                    {/* ERROR FEEDBACK */}

                    {pageError && (

                        <div
                            className="dashboard-error"
                            role="alert"
                        >
                            {pageError}
                        </div>

                    )}


                    {/* SUCCESS FEEDBACK */}

                    {actionMessage && (

                        <div
                            className="dashboard-success"
                            role="status"
                        >
                            {actionMessage}
                        </div>

                    )}


                    {/* LOADING STATE */}

                    {loadingReports && (

                        <p
                            className="dashboard-loading"
                            role="status"
                        >
                            Loading reported incidents...
                        </p>

                    )}


                    {/* RESULT COUNT */}

                    {!loadingReports && reports !== null && (

                        <p
                            className="analyst-result-count"
                            role="status"
                        >

                            Showing {visibleReports.length} of{" "}
                            {reports.length} reports

                        </p>

                    )}


                    {/* EMPTY STATE */}

                    {!loadingReports &&
                        reports !== null &&
                        visibleReports.length === 0 && (

                        <div className="analyst-empty-state">

                            <h3>No reports found</h3>

                            <p>

                                {reports.length === 0
                                    ? "No incidents have been submitted yet."
                                    : "No reports match the selected filters."}

                            </p>

                        </div>

                    )}


                    {/* REPORT LIST */}

                    {!loadingReports &&
                        visibleReports.length > 0 && (

                        <div className="report-list">

                            {visibleReports.map(report => (

                                <ReportReviewCard
                                    key={report.id}
                                    report={report}
                                    expanded={
                                        expandedReportId === report.id
                                    }
                                    busy={busy}
                                    updating={
                                        updatingReportId === report.id
                                    }
                                    onToggle={() =>
                                        toggleReportDetails(report.id)
                                    }
                                    onReview={handleReview}
                                />

                            ))}

                        </div>

                    )}

                </section>


                {/* ACCOUNT INFORMATION */}

                <section className="analyst-account-strip">

                    <div>

                        <span>Signed in as</span>

                        <strong>{user?.email}</strong>

                    </div>

                    <div>

                        <span>Access Role</span>

                        <strong>Safety Analyst</strong>

                    </div>

                </section>

            </div>

        </main>

    );

}


export default AnalystDashboard;