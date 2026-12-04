package com.ngao.entity;

import com.ngao.enums.AssessmentOutcome;
import com.ngao.enums.ImpactType;
import com.ngao.enums.PaymentMethod;
import com.ngao.enums.PlatformType;
import com.ngao.enums.ReportStatus;
import com.ngao.enums.ScamCategory;
import com.ngao.enums.WarningSign;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "scam_reports")
public class ScamReport {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;


    //Report ownership
    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "reporter_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_scam_reports_reporter"
            )
    )
    private UserAccount reporter;


    //Basic report information

    @Column(
            nullable = false,
            length = 100
    )
    private String title;


    @Column(
            nullable = false,
            length = 2000
    )
    private String description;


    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 40
    )
    private ScamCategory category;


    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private PlatformType platform;


    @Column(
            name = "sender_or_source",
            length = 150
    )
    private String senderOrSource;


    @Column(
            name = "suspicious_url",
            length = 500
    )
    private String suspiciousUrl;


    @Column(name = "incident_date")
    private LocalDate incidentDate;


    //Incident impact information

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
            name = "scam_report_impacts",
            joinColumns = @JoinColumn(
                    name = "report_id",
                    nullable = false
            ),
            foreignKey = @ForeignKey(
                    name = "fk_impacts_report"
            ),
            uniqueConstraints = @UniqueConstraint(
                    name = "uk_report_impact",
                    columnNames = {
                            "report_id",
                            "impact_type"
                    }
            )
    )
    @Enumerated(EnumType.STRING)
    @Column(
            name = "impact_type",
            nullable = false,
            length = 50
    )
    private Set<ImpactType> impactTypes = new HashSet<>();


    //Financial loss information

    @Column(
            name = "financial_loss_occurred",
            nullable = false
    )
    private boolean financialLossOccurred = false;


    @Column(
            name = "amount_lost",
            precision = 14,
            scale = 2
    )
    private BigDecimal amountLost;


    @Column(length = 3)
    private String currency;


    @Enumerated(EnumType.STRING)
    @Column(
            name = "payment_method",
            length = 30
    )
    private PaymentMethod paymentMethod;


    //Warning signs information

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
            name = "scam_report_warning_signs",
            joinColumns = @JoinColumn(
                    name = "report_id",
                    nullable = false
            ),
            foreignKey = @ForeignKey(
                    name = "fk_warning_signs_report"
            ),
            uniqueConstraints = @UniqueConstraint(
                    name = "uk_report_warning_sign",
                    columnNames = {
                            "report_id",
                            "warning_sign"
                    }
            )
    )
    @Enumerated(EnumType.STRING)
    @Column(
            name = "warning_sign",
            nullable = false,
            length = 50
    )
    private Set<WarningSign> warningSigns = new HashSet<>();


    //Review workflow information

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private ReportStatus status = ReportStatus.SUBMITTED;


    @Enumerated(EnumType.STRING)
    @Column(
            name = "assessment_outcome",
            nullable = false,
            length = 30
    )
    private AssessmentOutcome assessmentOutcome =
            AssessmentOutcome.NOT_ASSESSED;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "reviewed_by",
            foreignKey = @ForeignKey(
                    name = "fk_scam_reports_reviewer"
            )
    )
    private UserAccount reviewedBy;


    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;


    //Timestamps

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;


    @Column(
            name = "updated_at",
            nullable = false
    )
    private LocalDateTime updatedAt;


    //Constructors

    protected ScamReport() {
    }


    public ScamReport(
            UserAccount reporter,
            String title,
            String description,
            ScamCategory category,
            PlatformType platform
    ) {

        this.reporter = reporter;
        this.title = title;
        this.description = description;
        this.category = category;
        this.platform = platform;

    }


    //Entity Lifecycle Callbacks

    @PrePersist
    protected void onCreate() {

        LocalDateTime now = LocalDateTime.now();

        this.createdAt = now;
        this.updatedAt = now;

        if (this.status == null) {
            this.status = ReportStatus.SUBMITTED;
        }

        if (this.assessmentOutcome == null) {
            this.assessmentOutcome =
                    AssessmentOutcome.NOT_ASSESSED;
        }

        synchronizeFinancialImpact();

    }


    @PreUpdate
    protected void onUpdate() {

        this.updatedAt = LocalDateTime.now();

        synchronizeFinancialImpact();

    }


    //Financial loss synchronization logic

    private void synchronizeFinancialImpact() {

        this.financialLossOccurred =
                this.impactTypes.contains(
                        ImpactType.FINANCIAL_LOSS
                );

        if (!this.financialLossOccurred) {

            this.amountLost = null;
            this.currency = null;
            this.paymentMethod = null;

        }

    }


    //Getters and Setters

    public UUID getId() {
        return id;
    }


    public UserAccount getReporter() {
        return reporter;
    }


    public void setReporter(UserAccount reporter) {
        this.reporter = reporter;
    }


    public String getTitle() {
        return title;
    }


    public void setTitle(String title) {
        this.title = title;
    }


    public String getDescription() {
        return description;
    }


    public void setDescription(String description) {
        this.description = description;
    }


    public ScamCategory getCategory() {
        return category;
    }


    public void setCategory(ScamCategory category) {
        this.category = category;
    }


    public PlatformType getPlatform() {
        return platform;
    }


    public void setPlatform(PlatformType platform) {
        this.platform = platform;
    }


    public String getSenderOrSource() {
        return senderOrSource;
    }


    public void setSenderOrSource(String senderOrSource) {
        this.senderOrSource = senderOrSource;
    }


    public String getSuspiciousUrl() {
        return suspiciousUrl;
    }


    public void setSuspiciousUrl(String suspiciousUrl) {
        this.suspiciousUrl = suspiciousUrl;
    }


    public LocalDate getIncidentDate() {
        return incidentDate;
    }


    public void setIncidentDate(LocalDate incidentDate) {
        this.incidentDate = incidentDate;
    }


    //Incident impact information getters and setters

    public Set<ImpactType> getImpactTypes() {

        return Set.copyOf(impactTypes);

    }


    public void setImpactTypes(Set<ImpactType> impactTypes) {

        Set<ImpactType> newImpacts =
                impactTypes == null
                        ? new HashSet<>()
                        : new HashSet<>(impactTypes);

        if (newImpacts.contains(null)) {
            throw new IllegalArgumentException(
                    "Impact types cannot contain null values."
            );
        }

        if (newImpacts.size() > 1 &&
                (newImpacts.contains(ImpactType.NO_CONFIRMED_HARM)
                        || newImpacts.contains(ImpactType.UNKNOWN))) {

            throw new IllegalArgumentException(
                    "NO_CONFIRMED_HARM and UNKNOWN cannot be " +
                    "combined with other impact types."
            );

        }

        this.impactTypes.clear();
        this.impactTypes.addAll(newImpacts);

        synchronizeFinancialImpact();

    }


    //Financial loss information getters and setters

    public boolean isFinancialLossOccurred() {
        return financialLossOccurred;
    }


    public BigDecimal getAmountLost() {
        return amountLost;
    }


    public void setAmountLost(BigDecimal amountLost) {
        this.amountLost = amountLost;
    }


    public String getCurrency() {
        return currency;
    }


    public void setCurrency(String currency) {
        this.currency = currency;
    }


    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }


    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }


    //Warning signs information getters and setters

    public Set<WarningSign> getWarningSigns() {

        return Set.copyOf(warningSigns);

    }


    public void setWarningSigns(Set<WarningSign> warningSigns) {

        Set<WarningSign> newWarningSigns =
                warningSigns == null
                        ? new HashSet<>()
                        : new HashSet<>(warningSigns);

        if (newWarningSigns.contains(null)) {
            throw new IllegalArgumentException(
                    "Warning signs cannot contain null values."
            );
        }

        this.warningSigns.clear();
        this.warningSigns.addAll(newWarningSigns);

    }


    //Review workflow information getters and setters

    public ReportStatus getStatus() {
        return status;
    }


    public void setStatus(ReportStatus status) {
        this.status = status;
    }


    public AssessmentOutcome getAssessmentOutcome() {
        return assessmentOutcome;
    }


    public void setAssessmentOutcome(
            AssessmentOutcome assessmentOutcome
    ) {
        this.assessmentOutcome = assessmentOutcome;
    }


    public UserAccount getReviewedBy() {
        return reviewedBy;
    }


    public void setReviewedBy(UserAccount reviewedBy) {
        this.reviewedBy = reviewedBy;
    }


    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }


    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }


    //Timestamps getters

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }


    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

}