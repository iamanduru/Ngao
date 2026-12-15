import "./StatusBadge.css";

const statusLabels = {
    SUBMITTED: "Submitted",
    UNDER_REVIEW: "Under Review",
    RESOLVED: "Resolved",
    WITHDRAWN: "Withdrawn",

    // Temporary compatibility with the old analyst dashboard
    Pending: "Pending",
    Reviewed: "Reviewed",
    Suspicious: "Suspicious"
};

function StatusBadge({ status }) {

    const knownStatus = Object.hasOwn(statusLabels, status);

    const label = knownStatus
        ? statusLabels[status]
        : "Unknown";

    const statusClass = knownStatus
        ? status.toLowerCase().replaceAll("_", "-")
        : "unknown";

    return (
        <span className={`status-badge status-${statusClass}`}>
            {label}
        </span>
    );
}

export default StatusBadge;