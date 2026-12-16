import {
    useEffect,
    useRef,
    useState
} from "react";

import {
    useForm,
    useWatch
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
    ArrowLeft,
    ArrowRight,
    Check,
    CircleAlert,
    CircleCheck,
    LoaderCircle,
    MessageCircle,
    Mail,
    MessageSquare,
    Globe,
    Phone,
    Users,
    Camera,
    Send,
    Ellipsis,
    Pencil,
    Info
} from "lucide-react";

import FormField from "../ui/FormField.jsx";

import {
    reportSchema,
    reportDefaultValues,
    scamCategories,
    platforms,
    impactTypes,
    paymentMethods,
    warningSigns,
    getTodayDate,
    toReportPayload
} from "../../schemas/reportSchema.js";


/* =========================================
   REPORTING STEPS
========================================= */

const steps = [
    {
        label: "Incident",
        title: "Incident information",
        description:
            "Let's start with the basic information about the incident.",
        fields: [
            "title",
            "category",
            "platform",
            "incidentDate"
        ]
    },
    {
        label: "Details",
        title: "Tell us what happened",
        description:
            "Describe the interaction and provide any relevant information you already have.",
        fields: [
            "senderOrSource",
            "suspiciousUrl",
            "description",
            "warningSigns"
        ]
    },
    {
        label: "Impact",
        title: "What was the impact?",
        description:
            "Tell us how the incident affected you. You can report suspicious activity even if no harm occurred.",
        fields: [
            "impactTypes",
            "amountLost",
            "currency",
            "paymentMethod"
        ]
    },
    {
        label: "Review",
        title: "Review your report",
        description:
            "Check that the information is accurate before submitting your report.",
        fields: []
    }
];


const platformIcons = {
    WHATSAPP: MessageCircle,
    EMAIL: Mail,
    SMS: MessageSquare,
    FACEBOOK: Users,
    INSTAGRAM: Camera,
    TELEGRAM: Send,
    WEBSITE: Globe,
    PHONE_CALL: Phone,
    OTHER: Ellipsis
};


/* =========================================
   SHARED TAILWIND STYLES
========================================= */

const inputClass = `
    min-h-13! rounded-control!
    px-4! text-sm
`;

const primaryButton = `
    inline-flex min-h-12 items-center
    justify-center gap-3 rounded-control
    border-0 bg-brand px-6 py-3
    text-sm font-semibold text-white
    transition-colors hover:bg-brand-dark
    disabled:cursor-not-allowed
`;

const secondaryButton = `
    inline-flex min-h-12 items-center
    justify-center gap-2 rounded-control
    border border-solid border-line-strong
    bg-panel px-5 py-3
    text-sm font-semibold text-ink
    transition-colors hover:bg-panel-muted
`;


/* =========================================
   FIELD ACCESSIBILITY
========================================= */

function fieldAccessibility(name, error, help = false) {

    return {
        "aria-invalid": Boolean(error),

        "aria-describedby": [
            help ? `${name}-help` : null,
            error ? `${name}-error` : null
        ].filter(Boolean).join(" ") || undefined
    };

}


/* =========================================
   REPORTING PROGRESS INDICATOR
========================================= */

function StepIndicator({ currentStep }) {

    return (

        <ol
            aria-label="Reporting progress"
            className="m-0! grid list-none grid-cols-4 gap-2 p-0! sm:gap-4"
        >

            {steps.map((step, index) => {

                const completed = index < currentStep;

                const active = index === currentStep;

                return (

                    <li
                        key={step.label}
                        aria-current={active ? "step" : undefined}
                        className="flex min-w-0 flex-col gap-3"
                    >

                        <div className="flex flex-col items-center gap-2 sm:flex-row">

                            <span
                                className={`
                                    flex size-9 shrink-0
                                    items-center justify-center
                                    rounded-full text-sm font-semibold

                                    ${active
                                        ? "bg-brand text-white"
                                        : completed
                                            ? "bg-brand-light text-brand"
                                            : "bg-panel-muted text-ink-muted"}
                                `}
                            >

                                {completed ? (

                                    <Check
                                        size={17}
                                        aria-hidden="true"
                                    />

                                ) : (

                                    index + 1

                                )}

                            </span>

                            <span
                                className={`
                                    text-xs font-semibold sm:text-sm

                                    ${active
                                        ? "text-brand"
                                        : "text-ink-muted"}
                                `}
                            >

                                {step.label}

                                {completed && (

                                    <span className="sr-only">
                                        {" "}completed
                                    </span>

                                )}

                            </span>

                        </div>

                        <div
                            className={`
                                h-1 rounded-full

                                ${active || completed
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
   GROUP VALIDATION MESSAGE
========================================= */

function GroupError({ name, error }) {

    if (!error?.message) {
        return null;
    }

    return (

        <p
            id={`${name}-error`}
            role="alert"
            className="flex items-start gap-2 text-xs font-medium text-danger"
        >

            <CircleAlert
                size={16}
                className="shrink-0"
                aria-hidden="true"
            />

            {error.message}

        </p>

    );

}


/* =========================================
   MULTIPLE CHOICE CARDS
========================================= */

function ChoiceCards({
    name,
    legend,
    options,
    selected,
    register,
    error,
    description
}) {

    return (

        <fieldset
            aria-describedby={[
                `${name}-description`,
                error ? `${name}-error` : null
            ].filter(Boolean).join(" ")}
            aria-invalid={Boolean(error)}
            className="m-0! flex min-w-0 flex-col gap-4 border-0! p-0!"
        >

            <legend className="mb-2 text-sm font-semibold text-ink-strong">

                {legend}

            </legend>

            <p
                id={`${name}-description`}
                className="text-sm leading-relaxed text-ink-muted"
            >

                {description}

            </p>

            <div className="grid gap-3 sm:grid-cols-2">

                {Object.entries(options).map(([value, label]) => {

                    const checked = selected.includes(value);

                    return (

                        <label
                            key={value}
                            className={`
                                flex min-h-16 cursor-pointer
                                items-start gap-3 rounded-card
                                border border-solid p-4
                                transition-colors

                                ${checked
                                    ? "border-brand bg-brand-light"
                                    : "border-line bg-panel hover:bg-canvas"}
                            `}
                        >

                            <input
                                type="checkbox"
                                value={value}
                                className="mt-1 shrink-0"
                                {...register(name)}
                            />

                            <span className="text-sm leading-relaxed text-ink">

                                {label}

                            </span>

                        </label>

                    );

                })}

            </div>

            <GroupError
                name={name}
                error={error}
            />

        </fieldset>

    );

}


/* =========================================
   REVIEW SUMMARY FIELD
========================================= */

function ReviewItem({ label, value }) {

    return (

        <div className="flex min-w-0 flex-col gap-1.5">

            <dt className="text-xs font-semibold text-ink-muted">

                {label}

            </dt>

            <dd className="m-0! whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-ink-strong">

                {value || "Not provided"}

            </dd>

        </div>

    );

}


/* =========================================
   REVIEW SUMMARY SECTION
========================================= */

function ReviewGroup({
    title,
    onEdit,
    disabled = false,
    children
}) {

    return (

        <section className="flex flex-col gap-5 rounded-card bg-canvas p-5 sm:p-6">

            <div className="flex items-center justify-between gap-3">

                <h3 className="m-0! text-lg font-semibold">

                    {title}

                </h3>

                <button
                    type="button"
                    onClick={onEdit}
                    disabled={disabled}
                    aria-label={`Edit ${title.toLowerCase()}`}
                    className="
                        inline-flex min-h-11 items-center gap-2
                        rounded-control border-0 bg-transparent
                        px-3 text-sm font-semibold text-brand
                        hover:bg-brand-light
                    "
                >

                    <Pencil
                        size={15}
                        aria-hidden="true"
                    />

                    Edit

                </button>

            </div>

            <dl className="m-0! grid gap-5">

                {children}

            </dl>

        </section>

    );

}


/* =========================================
   FINAL REPORT REVIEW
========================================= */

function ReportReview({
    values,
    onEdit,
    disabled
}) {

    const hasFinancialLoss =
        values.impactTypes?.includes("FINANCIAL_LOSS");

    const impacts = (values.impactTypes ?? [])
        .map(value => impactTypes[value] ?? value)
        .join(", ");

    const signs = (values.warningSigns ?? [])
        .map(value => warningSigns[value] ?? value)
        .join(", ");

    return (

        <div className="flex flex-col gap-4">

            {/* INCIDENT INFORMATION */}

            <ReviewGroup
                title="Incident information"
                onEdit={() => onEdit(0)}
                disabled={disabled}
            >

                <ReviewItem
                    label="Report title"
                    value={values.title}
                />

                <div className="grid gap-5 sm:grid-cols-2">

                    <ReviewItem
                        label="Scam category"
                        value={scamCategories[values.category]}
                    />

                    <ReviewItem
                        label="Communication platform"
                        value={platforms[values.platform]}
                    />

                </div>

                <ReviewItem
                    label="Incident date"
                    value={values.incidentDate}
                />

            </ReviewGroup>


            {/* INCIDENT DETAILS */}

            <ReviewGroup
                title="Incident details"
                onEdit={() => onEdit(1)}
                disabled={disabled}
            >

                <ReviewItem
                    label="Sender or source"
                    value={values.senderOrSource}
                />

                <ReviewItem
                    label="Suspicious URL"
                    value={values.suspiciousUrl}
                />

                <ReviewItem
                    label="Description"
                    value={values.description}
                />

                <ReviewItem
                    label="Observed warning signs"
                    value={signs || "None selected"}
                />

            </ReviewGroup>


            {/* INCIDENT IMPACT */}

            <ReviewGroup
                title="Incident impact"
                onEdit={() => onEdit(2)}
                disabled={disabled}
            >

                <ReviewItem
                    label="Reported impact"
                    value={impacts}
                />

                {hasFinancialLoss && (

                    <>

                        <ReviewItem
                            label="Amount lost"
                            value={
                                values.amountLost
                                    ? `${values.currency} ${values.amountLost}`
                                    : "Amount unknown"
                            }
                        />

                        <ReviewItem
                            label="Currency"
                            value={values.currency}
                        />

                        <ReviewItem
                            label="Payment method"
                            value={paymentMethods[values.paymentMethod]}
                        />

                    </>

                )}

            </ReviewGroup>


            {/* REPORT MANAGEMENT INFORMATION */}

            <div className="flex items-start gap-3 rounded-card bg-brand-light p-4">

                <Info
                    size={19}
                    className="mt-0.5 shrink-0 text-brand"
                    aria-hidden="true"
                />

                <p className="text-sm leading-relaxed text-ink">

                    You can edit or delete your report while
                    its status is Submitted. Once an analyst
                    starts reviewing it, those actions become
                    unavailable.

                </p>

            </div>

        </div>

    );

}


/* =========================================
   REUSABLE GUIDED REPORT FORM
========================================= */

function ReportForm({

    onSave,

    initialValues = reportDefaultValues,

    submitLabel = "Submit Report",

    submittingLabel = "Submitting report...",

    resetOnSuccess = true,

    submitError = "",

    submitMessage = "",

    submittedReportId = ""

}) {


    /* =====================================
       NAVIGATION STATE
    ===================================== */

    const [currentStep, setCurrentStep] =
        useState(0);

    const [isAdvancing, setIsAdvancing] =
        useState(false);

    const advancingRef = useRef(false);

    const headingRef = useRef(null);

    const previousStep = useRef(0);


    /* =====================================
       FORM CONFIGURATION
    ===================================== */

    const {
        register,
        handleSubmit,
        control,
        reset,
        trigger,

        formState: {
            errors,
            isSubmitting
        }

    } = useForm({

        resolver: zodResolver(reportSchema),

        defaultValues: {
            ...reportDefaultValues,
            ...initialValues
        },

        shouldUnregister: false,

        shouldFocusError: false,

        mode: "onTouched",

        reValidateMode: "onChange"

    });


    /* =====================================
       REACTIVE FORM VALUES
    ===================================== */

    const values = useWatch({ control });

    const selectedImpacts =
        values.impactTypes ?? [];

    const selectedSigns =
        values.warningSigns ?? [];

    const hasFinancialLoss =
        selectedImpacts.includes("FINANCIAL_LOSS");

    const isLastStep =
        currentStep === steps.length - 1;


    /*
     * Do not disable navigation during ordinary
     * input validation.
     *
     * Only disable navigation during an explicit
     * step transition or final submission.
     */

    const busy =
        isSubmitting || isAdvancing;


    /* =====================================
       ACCESSIBLE STEP FOCUS
    ===================================== */

    useEffect(() => {

        if (previousStep.current !== currentStep) {

            headingRef.current?.focus();

            previousStep.current = currentStep;

        }

    }, [currentStep]);


    /* =====================================
       CONTINUE TO NEXT STEP

       Corrected navigation logic.
    ===================================== */

    async function continueReport() {

        if (
            isSubmitting ||
            advancingRef.current ||
            isLastStep
        ) {
            return;
        }

        advancingRef.current = true;

        setIsAdvancing(true);

        try {

            const valid = await trigger(

                steps[currentStep].fields,

                {
                    shouldFocus: true
                }

            );

            if (valid) {

                setCurrentStep(

                    Math.min(
                        currentStep + 1,
                        steps.length - 1
                    )

                );

            }

        } finally {

            advancingRef.current = false;

            setIsAdvancing(false);

        }

    }


    /* =====================================
       PREVIOUS STEP
    ===================================== */

    function previousReportStep() {

        if (isSubmitting || advancingRef.current) {
            return;
        }

        setCurrentStep(step =>
            Math.max(step - 1, 0)
        );

    }


    /* =====================================
       EDIT FROM REVIEW
    ===================================== */

    function editReportStep(step) {

        if (isSubmitting || advancingRef.current) {
            return;
        }

        setCurrentStep(step);

    }


    /* =====================================
       FINAL SUBMISSION
    ===================================== */

    async function onSubmit(data) {

        const payload = toReportPayload(data);

        const saved = await onSave(payload);

        if (saved && resetOnSuccess) {

            reset();

            setCurrentStep(0);

        }

    }


    /* =====================================
       HANDLE FINAL VALIDATION ERRORS
    ===================================== */

    function onInvalid(validationErrors) {

        const firstInvalidStep = steps.findIndex(
            step => step.fields.some(
                field => Boolean(validationErrors[field])
            )
        );

        if (firstInvalidStep >= 0) {

            setCurrentStep(firstInvalidStep);

        }

    }


    /* =====================================
       HANDLE FORM SUBMISSION

       Enter key advances the current step
       until the final review is reached.
    ===================================== */

    function handleFormSubmit(event) {

        if (!isLastStep) {

            event.preventDefault();

            void continueReport();

            return;

        }

        if (isSubmitting || advancingRef.current) {

            event.preventDefault();

            return;

        }

        return handleSubmit(
            onSubmit,
            onInvalid
        )(event);

    }


    return (

        <div className="flex min-w-0 flex-col gap-8">


            {/* PROGRESS INDICATOR */}

            <StepIndicator
                currentStep={currentStep}
            />


            {/* FORM */}

            <form
                onSubmit={handleFormSubmit}
                noValidate
                className="
                    flex min-w-0 flex-col gap-7
                    rounded-section bg-panel
                    p-5 shadow-control sm:p-8
                "
            >


                {/* CURRENT STEP INTRODUCTION */}

                <div className="flex flex-col gap-3">

                    <p className="font-mono text-xs tracking-wider text-brand">

                        STEP {String(currentStep + 1).padStart(2, "0")} / 04

                    </p>

                    <h2
                        ref={headingRef}
                        tabIndex={-1}
                        className="m-0! text-2xl font-semibold tracking-tight sm:text-3xl"
                    >

                        {steps[currentStep].title}

                    </h2>

                    <p className="text-sm leading-relaxed text-ink-muted">

                        {steps[currentStep].description}

                    </p>

                </div>


                {/* =================================
                    STEP 01 — INCIDENT INFORMATION
                ================================= */}

                <section
                    hidden={currentStep !== 0}
                    className={
                        currentStep === 0
                            ? "flex flex-col gap-3"
                            : "hidden!"
                    }
                >


                    {/* REPORT TITLE */}

                    <FormField
                        label="Report Title"
                        name="title"
                        error={errors.title?.message}
                        helpText="Provide a short descriptive title."
                    >

                        <input
                            id="title"
                            type="text"
                            maxLength={100}
                            placeholder="Example: Suspicious bank verification email"
                            required
                            className={inputClass}
                            {...fieldAccessibility(
                                "title",
                                errors.title,
                                true
                            )}
                            {...register("title")}
                        />

                    </FormField>


                    {/* SCAM CATEGORY */}

                    <FormField
                        label="Scam Category"
                        name="category"
                        error={errors.category?.message}
                    >

                        <select
                            id="category"
                            required
                            className={inputClass}
                            {...fieldAccessibility(
                                "category",
                                errors.category
                            )}
                            {...register("category")}
                        >

                            <option value="">
                                Select a category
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

                    </FormField>


                    {/* COMMUNICATION PLATFORM */}

                    <fieldset
                        aria-describedby={
                            errors.platform
                                ? "platform-error"
                                : undefined
                        }
                        aria-invalid={Boolean(errors.platform)}
                        className="m-0! flex min-w-0 flex-col gap-4 border-0! p-0!"
                    >

                        <legend className="mb-2 text-sm font-semibold text-ink-strong">

                            Communication Platform

                        </legend>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                            {Object.entries(platforms).map(
                                ([value, label]) => {

                                    const Icon =
                                        platformIcons[value] ?? Ellipsis;

                                    const selected =
                                        values.platform === value;

                                    return (

                                        <label
                                            key={value}
                                            className={`
                                                relative flex min-h-24
                                                cursor-pointer flex-col
                                                items-center justify-center
                                                gap-3 rounded-card
                                                border border-solid p-3
                                                text-center text-xs font-medium
                                                transition-colors
                                                focus-within:outline-2
                                                focus-within:outline-offset-2
                                                focus-within:outline-brand

                                                ${selected
                                                    ? "border-brand bg-brand-light text-brand"
                                                    : "border-line bg-panel text-ink-muted hover:bg-canvas"}
                                            `}
                                        >

                                            <input
                                                type="radio"
                                                value={value}
                                                required
                                                className="sr-only"
                                                {...register("platform")}
                                            />

                                            <Icon
                                                size={23}
                                                strokeWidth={1.6}
                                                aria-hidden="true"
                                            />

                                            {label}

                                            {selected && (

                                                <Check
                                                    size={14}
                                                    className="absolute right-2 top-2"
                                                    aria-hidden="true"
                                                />

                                            )}

                                        </label>

                                    );

                                }
                            )}

                        </div>

                        <GroupError
                            name="platform"
                            error={errors.platform}
                        />

                    </fieldset>


                    {/* INCIDENT DATE */}

                    <div className="mt-3">

                        <FormField
                            label="Incident Date"
                            name="incidentDate"
                            error={errors.incidentDate?.message}
                            helpText="Optional. Leave blank if you are unsure."
                        >

                            <input
                                id="incidentDate"
                                type="date"
                                max={getTodayDate()}
                                className={inputClass}
                                {...fieldAccessibility(
                                    "incidentDate",
                                    errors.incidentDate,
                                    true
                                )}
                                {...register("incidentDate")}
                            />

                        </FormField>

                    </div>

                </section>


                {/* =================================
                    STEP 02 — INCIDENT DETAILS
                ================================= */}

                <section
                    hidden={currentStep !== 1}
                    className={
                        currentStep === 1
                            ? "flex flex-col gap-3"
                            : "hidden!"
                    }
                >


                    {/* SENDER */}

                    <FormField
                        label="Sender or Source"
                        name="senderOrSource"
                        error={errors.senderOrSource?.message}
                        helpText="Optional. Avoid unnecessary personal information."
                    >

                        <input
                            id="senderOrSource"
                            type="text"
                            maxLength={150}
                            placeholder="Unknown sender or organisation"
                            className={inputClass}
                            {...fieldAccessibility(
                                "senderOrSource",
                                errors.senderOrSource,
                                true
                            )}
                            {...register("senderOrSource")}
                        />

                    </FormField>


                    {/* SUSPICIOUS URL */}

                    <FormField
                        label="Suspicious URL"
                        name="suspiciousUrl"
                        error={errors.suspiciousUrl?.message}
                        helpText="Optional. Do not open suspicious links to collect information."
                    >

                        <input
                            id="suspiciousUrl"
                            type="url"
                            maxLength={500}
                            placeholder="https://example.com"
                            className={inputClass}
                            {...fieldAccessibility(
                                "suspiciousUrl",
                                errors.suspiciousUrl,
                                true
                            )}
                            {...register("suspiciousUrl")}
                        />

                    </FormField>


                    {/* INCIDENT DESCRIPTION */}

                    <FormField
                        label="Describe What Happened"
                        name="description"
                        error={errors.description?.message}
                        helpText="Use at least 20 characters. Never include passwords, PINs, OTPs or security codes."
                    >

                        <textarea
                            id="description"
                            maxLength={2000}
                            required
                            placeholder="Describe the incident and what made it seem suspicious..."
                            className="min-h-40! rounded-control! p-4! text-sm"
                            {...fieldAccessibility(
                                "description",
                                errors.description,
                                true
                            )}
                            {...register("description")}
                        />

                        <span className="self-end font-mono text-xs tabular-nums text-ink-muted">

                            {(values.description ?? "").length}/2000

                        </span>

                    </FormField>


                    {/* WARNING SIGNS */}

                    <ChoiceCards
                        name="warningSigns"
                        legend="What made it seem suspicious?"
                        description="Optional. Select all warning signs that apply."
                        options={warningSigns}
                        selected={selectedSigns}
                        register={register}
                        error={errors.warningSigns}
                    />

                </section>


                {/* =================================
                    STEP 03 — INCIDENT IMPACT
                ================================= */}

                <section
                    hidden={currentStep !== 2}
                    className={
                        currentStep === 2
                            ? "flex flex-col gap-7"
                            : "hidden!"
                    }
                >

                    <ChoiceCards
                        name="impactTypes"
                        legend="Incident impact"
                        description="Select at least one impact. No confirmed harm and unknown impact must be selected individually."
                        options={impactTypes}
                        selected={selectedImpacts}
                        register={register}
                        error={errors.impactTypes}
                    />


                    {/* CONDITIONAL FINANCIAL INFORMATION */}

                    {hasFinancialLoss && (

                        <section className="flex flex-col gap-4 rounded-card bg-canvas p-5 sm:p-6">

                            <div className="flex flex-col gap-2">

                                <h3 className="m-0! text-xl font-semibold">

                                    Financial loss information

                                </h3>

                                <p className="text-sm leading-relaxed text-ink-muted">

                                    Provide only the details you know.
                                    Leave the amount blank if it is unknown.

                                </p>

                            </div>


                            <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">


                                {/* AMOUNT LOST */}

                                <FormField
                                    label="Amount Lost"
                                    name="amountLost"
                                    error={errors.amountLost?.message}
                                    helpText="Optional. Enter the actual amount."
                                >

                                    <input
                                        id="amountLost"
                                        type="text"
                                        inputMode="decimal"
                                        placeholder="50000"
                                        className={inputClass}
                                        {...fieldAccessibility(
                                            "amountLost",
                                            errors.amountLost,
                                            true
                                        )}
                                        {...register("amountLost")}
                                    />

                                </FormField>


                                {/* CURRENCY */}

                                <FormField
                                    label="Currency"
                                    name="currency"
                                    error={errors.currency?.message}
                                    helpText="Required if an amount is entered."
                                >

                                    <input
                                        id="currency"
                                        type="text"
                                        maxLength={3}
                                        placeholder="RWF"
                                        className={`${inputClass} uppercase`}
                                        {...fieldAccessibility(
                                            "currency",
                                            errors.currency,
                                            true
                                        )}
                                        {...register("currency")}
                                    />

                                </FormField>

                            </div>


                            {/* PAYMENT METHOD */}

                            <FormField
                                label="Payment Method"
                                name="paymentMethod"
                                error={errors.paymentMethod?.message}
                                helpText="Optional. Select the payment method used."
                            >

                                <select
                                    id="paymentMethod"
                                    className={inputClass}
                                    {...fieldAccessibility(
                                        "paymentMethod",
                                        errors.paymentMethod,
                                        true
                                    )}
                                    {...register("paymentMethod")}
                                >

                                    <option value="">

                                        Select payment method

                                    </option>

                                    {Object.entries(paymentMethods).map(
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

                            </FormField>

                        </section>

                    )}

                </section>


                {/* =================================
                    STEP 04 — FINAL REVIEW
                ================================= */}

                {isLastStep && (

                    <ReportReview
                        values={values}
                        onEdit={editReportStep}
                        disabled={busy}
                    />

                )}


                {/* =================================
                    SERVER ERROR
                ================================= */}

                {isLastStep && submitError && (

                    <div
                        role="alert"
                        className="
                            flex items-start gap-3
                            rounded-card bg-danger-soft
                            p-4 text-sm text-danger
                        "
                    >

                        <CircleAlert
                            size={20}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        {submitError}

                    </div>

                )}


                {/* =================================
                    SUCCESS FEEDBACK
                ================================= */}

                {submitMessage && (

                    <div
                        role="status"
                        className="
                            flex items-start gap-3
                            rounded-card bg-success-soft
                            p-4 text-sm text-success
                        "
                    >

                        <CircleCheck
                            size={20}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <div className="flex min-w-0 flex-col gap-2">

                            <strong>

                                {submitMessage}

                            </strong>

                            {submittedReportId && (

                                <span className="break-all font-mono text-xs">

                                    Reference: {submittedReportId}

                                </span>

                            )}

                        </div>

                    </div>

                )}


                {/* =================================
                    NAVIGATION CONTROLS
                ================================= */}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4">


                    {/* BACK BUTTON */}

                    {currentStep > 0 ? (

                        <button
                            type="button"
                            onClick={previousReportStep}
                            disabled={busy}
                            className={secondaryButton}
                        >

                            <ArrowLeft
                                size={17}
                                aria-hidden="true"
                            />

                            Back

                        </button>

                    ) : (

                        <span className="text-xs text-ink-muted">

                            Required fields must be completed.

                        </span>

                    )}


                    {/* FINAL SUBMIT OR CONTINUE */}

                    {isLastStep ? (

                        <button
                            type="submit"
                            disabled={busy}
                            aria-busy={isSubmitting}
                            className={primaryButton}
                        >

                            {isSubmitting ? (

                                <>

                                    <LoaderCircle
                                        size={18}
                                        className="animate-spin motion-reduce:animate-none"
                                        aria-hidden="true"
                                    />

                                    {submittingLabel}

                                </>

                            ) : (

                                <>

                                    {submitLabel}

                                    <Check
                                        size={18}
                                        aria-hidden="true"
                                    />

                                </>

                            )}

                        </button>

                    ) : (

                        <button
                            type="button"
                            disabled={busy}
                            onClick={continueReport}
                            aria-busy={isAdvancing}
                            className={primaryButton}
                        >

                            Continue

                            {isAdvancing ? (

                                <LoaderCircle
                                    size={18}
                                    className="animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                />

                            ) : (

                                <ArrowRight
                                    size={18}
                                    aria-hidden="true"
                                />

                            )}

                        </button>

                    )}

                </div>


                {/* DATA RETENTION INFORMATION */}

                <p className="text-xs leading-relaxed text-ink-muted">

                    Your information is retained as you move
                    between steps. It is not saved permanently
                    until you submit the report.

                </p>

            </form>

        </div>

    );

}


export default ReportForm;
