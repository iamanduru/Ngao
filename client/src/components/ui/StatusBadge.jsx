const statusConfig = {
    SUBMITTED: {
        label: "Submitted",
        style: "bg-brand-light text-brand"
    },
    UNDER_REVIEW: {
        label: "Under Review",
        style: "bg-warning-soft text-warning"
    },
    RESOLVED: {
        label: "Resolved",
        style: "bg-success-soft text-success"
    },
    WITHDRAWN: {
        label: "Withdrawn",
        style: "bg-panel-muted text-ink-muted"
    },

    // Temporary compatibility until analyst redesign
    Pending: {
        label: "Pending",
        style: "bg-warning-soft text-warning"
    },
    Reviewed: {
        label: "Reviewed",
        style: "bg-success-soft text-success"
    },
    Suspicious: {
        label: "Suspicious",
        style: "bg-danger-soft text-danger"
    }
};

function StatusBadge({ status }) {

    const knownStatus = Object.hasOwn(statusConfig, status);

    const config = knownStatus
        ? statusConfig[status]
        : {
            label: "Unknown",
            style: "bg-panel-muted text-ink-muted"
        };

    const statusClass = knownStatus
        ? status.toLowerCase().replaceAll("_", "-")
        : "unknown";

    return (
        <span
            className={`
                status-badge status-${statusClass}
                inline-flex shrink-0 items-center
                justify-center whitespace-nowrap
                rounded-full border-0
                px-3 py-1.5
                text-[11px] font-semibold leading-none
                ${config.style}
            `}
        >
            {config.label}
        </span>
    );
}

export default StatusBadge;