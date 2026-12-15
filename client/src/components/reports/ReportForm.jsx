import {
    useForm,
    useWatch
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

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
       FORM CONFIGURATION
    ===================================== */

    const {

        register,

        handleSubmit,

        control,

        reset,

        formState: {
            errors,
            isSubmitting
        }

    } = useForm({

        resolver: zodResolver(reportSchema),

        defaultValues: initialValues

    });


    /* =====================================
       REACTIVE FORM VALUES
    ===================================== */

    const description = useWatch({

        control,

        name: "description"

    }) || "";


    const selectedImpacts = useWatch({

        control,

        name: "impactTypes"

    }) || [];


    const hasFinancialLoss =
        selectedImpacts.includes("FINANCIAL_LOSS");


    /* =====================================
       FORM SUBMISSION
    ===================================== */

    async function onSubmit(data) {

        const payload = toReportPayload(data);

        const saved = await onSave(payload);

        if (saved && resetOnSuccess) {

            reset();

        }

    }


    return (

        <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
        >

            {/* =================================
                SECTION 1: INCIDENT INFORMATION
            ================================= */}

            <h2>Incident information</h2>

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
                    aria-invalid={!!errors.title}
                    {...register("title")}
                />

            </FormField>


            {/* CATEGORY */}

            <FormField
                label="Scam Category"
                name="category"
                error={errors.category?.message}
            >

                <select
                    id="category"
                    aria-invalid={!!errors.category}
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


            {/* PLATFORM */}

            <FormField
                label="Communication Platform"
                name="platform"
                error={errors.platform?.message}
            >

                <select
                    id="platform"
                    aria-invalid={!!errors.platform}
                    {...register("platform")}
                >

                    <option value="">
                        Select a platform
                    </option>

                    {Object.entries(platforms).map(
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


            {/* INCIDENT DATE */}

            <FormField
                label="Incident Date"
                name="incidentDate"
                error={errors.incidentDate?.message}
                helpText="Optional. When did the incident occur?"
            >

                <input
                    id="incidentDate"
                    type="date"
                    max={getTodayDate()}
                    aria-invalid={!!errors.incidentDate}
                    {...register("incidentDate")}
                />

            </FormField>


            {/* =================================
                SECTION 2: INCIDENT DETAILS
            ================================= */}

            <h2>Incident details</h2>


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
                    placeholder="Unknown number, sender or organisation"
                    aria-invalid={!!errors.senderOrSource}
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
                    aria-invalid={!!errors.suspiciousUrl}
                    {...register("suspiciousUrl")}
                />

            </FormField>


            {/* DESCRIPTION */}

            <FormField
                label="Describe What Happened"
                name="description"
                error={errors.description?.message}
                helpText="Do not include passwords, PINs, OTPs or security codes."
            >

                <textarea
                    id="description"
                    maxLength={2000}
                    placeholder="Describe the incident and why you believe it was suspicious..."
                    aria-invalid={!!errors.description}
                    {...register("description")}
                />

            </FormField>


            <div className="character-count">

                {description.length}/2000

            </div>


            {/* =================================
                SECTION 3: INCIDENT IMPACT
            ================================= */}

            <fieldset className="warning-signs">

                <legend>Incident impact</legend>

                <p>

                    Select all impacts that apply.
                    If no harm has been confirmed,
                    or the impact is unknown,
                    select that option on its own.

                </p>


                {Object.entries(impactTypes).map(
                    ([value, label]) => (

                        <label
                            className="warning-option"
                            key={value}
                        >

                            <input
                                type="checkbox"
                                value={value}
                                {...register("impactTypes")}
                            />

                            <span>
                                {label}
                            </span>

                        </label>

                    )
                )}


                {errors.impactTypes?.message && (

                    <p
                        className="field-error"
                        role="alert"
                    >

                        {errors.impactTypes.message}

                    </p>

                )}

            </fieldset>


            {/* =================================
                CONDITIONAL FINANCIAL INFORMATION
            ================================= */}

            {hasFinancialLoss && (

                <section>

                    <h2>Financial loss information</h2>

                    <p>

                        Provide the details you know.
                        Do not estimate an amount
                        if the actual loss is unknown.

                    </p>


                    {/* AMOUNT LOST */}

                    <FormField
                        label="Amount Lost"
                        name="amountLost"
                        error={errors.amountLost?.message}
                        helpText="Leave blank if the amount is unknown."
                    >

                        <input
                            id="amountLost"
                            type="text"
                            inputMode="decimal"
                            placeholder="Example: 50000"
                            aria-invalid={!!errors.amountLost}
                            {...register("amountLost")}
                        />

                    </FormField>


                    {/* CURRENCY */}

                    <FormField
                        label="Currency"
                        name="currency"
                        error={errors.currency?.message}
                        helpText="Enter the three-letter currency code."
                    >

                        <input
                            id="currency"
                            type="text"
                            maxLength={3}
                            placeholder="RWF, KES, USD"
                            aria-invalid={!!errors.currency}
                            {...register("currency")}
                        />

                    </FormField>


                    {/* PAYMENT METHOD */}

                    <FormField
                        label="Payment Method"
                        name="paymentMethod"
                        error={errors.paymentMethod?.message}
                    >

                        <select
                            id="paymentMethod"
                            aria-invalid={!!errors.paymentMethod}
                            {...register("paymentMethod")}
                        >

                            <option value="">
                                Select payment method (optional)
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


            {/* =================================
                SECTION 4: WARNING SIGNS
            ================================= */}

            <fieldset className="warning-signs">

                <legend>

                    What made it seem suspicious?

                </legend>

                <p>Select all that apply.</p>


                {Object.entries(warningSigns).map(
                    ([value, label]) => (

                        <label
                            className="warning-option"
                            key={value}
                        >

                            <input
                                type="checkbox"
                                value={value}
                                {...register("warningSigns")}
                            />

                            <span>
                                {label}
                            </span>

                        </label>

                    )
                )}


                {errors.warningSigns?.message && (

                    <p
                        className="field-error"
                        role="alert"
                    >

                        {errors.warningSigns.message}

                    </p>

                )}

            </fieldset>


            {/* =================================
                SERVER ERROR
            ================================= */}

            {submitError && (

                <div
                    className="form-error"
                    role="alert"
                >

                    {submitError}

                </div>

            )}


            {/* =================================
                SUCCESS MESSAGE
            ================================= */}

            {submitMessage && (

                <div
                    className="form-success"
                    role="status"
                >

                    <strong>
                        {submitMessage}
                    </strong>


                    {submittedReportId && (

                        <span className="report-reference">

                            Reference: {submittedReportId}

                        </span>

                    )}

                </div>

            )}


            {/* =================================
                SUBMIT BUTTON
            ================================= */}

            <button
                className="submit-report-button"
                type="submit"
                disabled={isSubmitting}
            >

                {

                    isSubmitting

                        ? submittingLabel

                        : submitLabel

                }

            </button>

        </form>

    );

}


export default ReportForm;