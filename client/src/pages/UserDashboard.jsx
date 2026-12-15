import {
    useEffect,
    useMemo,
    useState
} from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth.js";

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

import "./ReportScam.css";
import "./UserDashboard.css";


/* =========================================
   REPORT STATUS OPTIONS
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
   CONVERT API RESPONSE INTO FORM VALUES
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

        amountLost:
            report.amountLost != null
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
   REPORTER DASHBOARD
========================================= */

function UserDashboard() {

    const navigate = useNavigate();

    const { user, logout } = useAuth();

    const [reports, setReports] = useState(null);

    const [filter, setFilter] = useState("ALL");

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
                        error.message ||
                        "Unable to load your reports."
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

        } catch (error) {

            setPageError(
                error.message ||
                "Unable to refresh your reports."
            );

        } finally {

            setRefreshing(false);

        }

    }


    /* =====================================
       DASHBOARD STATISTICS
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

        const items = reports ?? [];

        if (filter === "ALL") {

            return items;

        }

        return items.filter(
            report => report.status === filter
        );

    }, [reports, filter]);


    /* =====================================
       OPEN EDIT FORM
    ===================================== */

    async function handleEdit(reportId) {

        setBusy("opening");
        setPageError("");
        setPageMessage("");
        setEditError("");

        try {

            const report = await apiRequest(
                `/reports/${encodeURIComponent(reportId)}`
            );

            if (report.status !== "SUBMITTED") {

                setPageError(
                    "This report can no longer be edited because its status has changed."
                );

                setReports(current =>
                    current?.map(item =>
                        item.id === report.id
                            ? report
                            : item
                    ) ?? []
                );

                return;

            }

            setEditingReport(report);

        } catch (error) {

            setPageError(
                error.message ||
                "Unable to open the report."
            );

        } finally {

            setBusy("");

        }

    }


    /* =====================================
       UPDATE REPORT
    ===================================== */

    async function handleUpdate(payload) {

        if (!editingReport) {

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

            setReports(current =>
                current?.map(report =>
                    report.id === updatedReport.id
                        ? updatedReport
                        : report
                ) ?? []
            );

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
                    error.message ||
                    "Unable to update the report."
                );

            }

            return false;

        } finally {

            setBusy("");

        }

    }


    /* =====================================
       DELETE REPORT
    ===================================== */

    async function handleDelete(report) {

        if (report.status !== "SUBMITTED") {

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
                current?.filter(
                    item => item.id !== report.id
                ) ?? []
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
                    error.message ||
                    "Unable to delete the report."
                );

            }

        } finally {

            setBusy("");

        }

    }


    /* =====================================
       LOGOUT
    ===================================== */

    async function handleLogout() {

        setBusy("logout");
        setPageError("");

        try {

            await logout();

            navigate("/login", {
                replace: true
            });

        } catch (error) {

            setPageError(
                error.message ||
                "Unable to log out."
            );

        } finally {

            setBusy("");

        }

    }


    const actionsDisabled =
        Boolean(busy) ||
        refreshing ||
        loadingReports ||
        Boolean(editingReport);


    return (

        <main className="user-dashboard">

            <div className="container">

                {/* DASHBOARD HEADER */}

                <section className="user-dashboard-header animate-fade-up">

                    <div>

                        <p className="eyebrow">
                            MY NGAO
                        </p>

                        <h1>
                            Welcome, {user?.name}
                        </h1>

                        <p>
                            Manage your submitted incidents
                            and track investigation outcomes.
                        </p>

                    </div>

                    <div className="dashboard-header-actions">

                        <Link
                            to="/report"
                            className="btn btn-primary"
                        >
                            Report a Scam
                        </Link>

                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={handleLogout}
                            disabled={Boolean(busy)}
                        >
                            Logout
                        </button>

                    </div>

                </section>


                {/* REPORT STATISTICS */}

                <section
                    className="user-stats"
                    aria-label="Your report statistics"
                >

                    <article className="user-stat-card">

                        <span>Total Reports</span>

                        <strong>
                            {reports ? statistics.total : "—"}
                        </strong>

                    </article>

                    <article className="user-stat-card">

                        <span>Submitted</span>

                        <strong>
                            {reports ? statistics.submitted : "—"}
                        </strong>

                    </article>

                    <article className="user-stat-card">

                        <span>Under Review</span>

                        <strong>
                            {reports ? statistics.underReview : "—"}
                        </strong>

                    </article>

                    <article className="user-stat-card">

                        <span>Resolved</span>

                        <strong>
                            {reports ? statistics.resolved : "—"}
                        </strong>

                    </article>

                </section>


                {/* REPORT MANAGEMENT */}

                <section className="user-report-section">

                    <div className="user-section-heading">

                        <div>

                            <p className="eyebrow">
                                REPORT HISTORY
                            </p>

                            <h2>Your submitted reports</h2>

                        </div>

                        <div className="user-report-controls">

                            <select
                                value={filter}
                                onChange={event =>
                                    setFilter(event.target.value)
                                }
                                aria-label="Filter reports by status"
                            >

                                <option value="ALL">
                                    All Reports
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

                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={refreshReports}
                                disabled={actionsDisabled}
                            >

                                {refreshing
                                    ? "Refreshing..."
                                    : "Refresh Status"}

                            </button>

                        </div>

                    </div>


                    {/* ERROR MESSAGE */}

                    {pageError && (

                        <div
                            className="dashboard-error"
                            role="alert"
                        >
                            {pageError}
                        </div>

                    )}


                    {/* SUCCESS MESSAGE */}

                    {pageMessage && (

                        <div
                            className="form-success"
                            role="status"
                        >
                            {pageMessage}
                        </div>

                    )}


                    {/* LOADING */}

                    {loadingReports && (

                        <p
                            className="dashboard-loading"
                            role="status"
                        >
                            Loading your reports...
                        </p>

                    )}


                    {/* EDIT REPORT FORM */}

                    {editingReport && (

                        <section
                            className="report-form-card"
                            aria-label="Edit report"
                        >

                            <h2>Edit Report</h2>

                            <p>
                                Reference: {editingReport.id}
                            </p>

                            <ReportForm
                                key={editingReport.id}
                                initialValues={toFormValues(editingReport)}
                                onSave={handleUpdate}
                                submitLabel="Save Changes"
                                submittingLabel="Saving changes..."
                                resetOnSuccess={false}
                                submitError={editError}
                            />

                            <button
                                type="button"
                                className="btn btn-outline"
                                disabled={Boolean(busy)}
                                onClick={() => {

                                    setEditingReport(null);
                                    setEditError("");

                                }}
                            >
                                Cancel Editing
                            </button>

                        </section>

                    )}


                    {/* EMPTY STATE */}

                    {!loadingReports &&
                        reports !== null &&
                        visibleReports.length === 0 && (

                        <div className="user-empty-state">

                            <h3>
                                {reports.length === 0
                                    ? "You have not submitted a report yet."
                                    : "No reports match this filter."}
                            </h3>

                            <p>
                                {reports.length === 0
                                    ? "Document suspicious digital activity through Ngao."
                                    : "Choose another status to view your reports."}
                            </p>

                            {reports.length === 0 && (

                                <Link
                                    to="/report"
                                    className="btn btn-primary"
                                >
                                    Submit Your First Report
                                </Link>

                            )}

                        </div>

                    )}


                    {/* REPORT LIST */}

                    {!loadingReports &&
                        visibleReports.length > 0 && (

                        <div className="user-report-list">

                            {visibleReports.map(report => (

                                <article
                                    className="user-report-card"
                                    key={report.id}
                                >

                                    {/* REPORT HEADER */}

                                    <div className="user-report-card-top">

                                        <div>

                                            <span className="report-id">
                                                {report.id}
                                            </span>

                                            <h3>{report.title}</h3>

                                        </div>

                                        <StatusBadge
                                            status={report.status}
                                        />

                                    </div>


                                    {/* REPORT METADATA */}

                                    <div className="user-report-meta">

                                        <span>
                                            {scamCategories[report.category]
                                                ?? report.category}
                                        </span>

                                        <span>
                                            {platforms[report.platform]
                                                ?? report.platform}
                                        </span>

                                        <span>
                                            {formatDate(report.createdAt)}
                                        </span>

                                    </div>


                                    {/* DESCRIPTION */}

                                    <p className="user-report-description">
                                        {report.description}
                                    </p>


                                    {/* INCIDENT DETAILS */}

                                    <div className="user-report-evidence">

                                        {report.incidentDate && (

                                            <div>

                                                <span>Incident Date</span>

                                                <strong>
                                                    {report.incidentDate}
                                                </strong>

                                            </div>

                                        )}

                                        {report.senderOrSource && (

                                            <div>

                                                <span>Sender / Source</span>

                                                <strong>
                                                    {report.senderOrSource}
                                                </strong>

                                            </div>

                                        )}

                                        {report.suspiciousUrl && (

                                            <div>

                                                <span>Reported URL</span>

                                                <code>
                                                    {report.suspiciousUrl}
                                                </code>

                                            </div>

                                        )}

                                    </div>


                                    {/* INCIDENT IMPACT */}

                                    <div className="user-warning-section">

                                        <span className="detail-section-label">
                                            Incident Impact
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

                                        </div>

                                    </div>


                                    {/* FINANCIAL LOSS */}

                                    {report.financialLossOccurred && (

                                        <div className="user-report-evidence">

                                            <div>

                                                <span>Financial Loss</span>

                                                <strong>
                                                    {report.amountLost != null
                                                        ? `${report.currency ?? ""} ${report.amountLost}`
                                                        : "Amount unknown"}
                                                </strong>

                                            </div>

                                            <div>

                                                <span>Payment Method</span>

                                                <strong>
                                                    {paymentMethods[report.paymentMethod]
                                                        ?? report.paymentMethod
                                                        ?? "Not specified"}
                                                </strong>

                                            </div>

                                        </div>

                                    )}


                                    {/* WARNING SIGNS */}

                                    {report.warningSigns?.length > 0 && (

                                        <div className="user-warning-section">

                                            <span className="detail-section-label">
                                                Warning Signs
                                            </span>

                                            <div className="warning-tags">

                                                {report.warningSigns.map(
                                                    sign => (

                                                        <span key={sign}>

                                                            {warningSigns[sign]
                                                                ?? sign}

                                                        </span>

                                                    )
                                                )}

                                            </div>

                                        </div>

                                    )}


                                    {/* INVESTIGATION STATUS */}

                                    <div className="user-report-status-note">

                                        <strong>

                                            {reportStatuses[report.status]
                                                ?? "Unknown status"}

                                        </strong>

                                        <p>

                                            {getStatusMessage(report.status)}

                                        </p>

                                        <p>

                                            <strong>
                                                Assessment:{" "}
                                            </strong>

                                            {assessmentLabels[report.assessmentOutcome]
                                                ?? "Not available"}

                                        </p>

                                    </div>


                                    {/* REVIEW INFORMATION */}

                                    {report.reviewedAt && (

                                        <div className="user-review-info">

                                            <span>

                                                Reviewed{" "}
                                                {formatDate(report.reviewedAt)}

                                            </span>

                                            {report.reviewedBy && (

                                                <span>
                                                    by {report.reviewedBy}
                                                </span>

                                            )}

                                        </div>

                                    )}


                                    {/* REPORT ACTIONS */}

                                    {report.status === "SUBMITTED" && (

                                        <div className="report-card-actions">

                                            <button
                                                type="button"
                                                className="btn btn-outline"
                                                disabled={actionsDisabled}
                                                onClick={() =>
                                                    handleEdit(report.id)
                                                }
                                            >
                                                Edit Report
                                            </button>

                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                disabled={actionsDisabled}
                                                onClick={() =>
                                                    handleDelete(report)
                                                }
                                            >
                                                Delete Report
                                            </button>

                                        </div>

                                    )}

                                </article>

                            ))}

                        </div>

                    )}

                </section>


                {/* SAFETY REMINDER */}

                <section className="user-safety-note">

                    <div>

                        <p className="eyebrow">
                            SAFETY REMINDER
                        </p>

                        <h2>
                            Protect yourself from further harm.
                        </h2>

                    </div>

                    <p>
                        Avoid replying to suspicious messages,
                        sending money, sharing credentials
                        or opening unfamiliar links.
                        Ngao assessments do not replace
                        official cybercrime investigations.
                    </p>

                </section>


                {/* ACCOUNT INFORMATION */}

                <section className="user-account-strip">

                    <div>

                        <span>Signed in as</span>

                        <strong>{user?.email}</strong>

                    </div>

                    <div>

                        <span>Account Type</span>

                        <strong>Reporter</strong>

                    </div>

                </section>

            </div>

        </main>

    );

}

export default UserDashboard;