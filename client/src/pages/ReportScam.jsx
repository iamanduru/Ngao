import { useState } from "react";

import { Link } from "react-router-dom";

import ReportForm from "../components/reports/ReportForm.jsx";

import { apiRequest } from "../services/api.js";

import "./ReportScam.css";


function ReportScam() {

    const [submitMessage, setSubmitMessage] =
        useState("");

    const [submitError, setSubmitError] =
        useState("");

    const [submittedReportId, setSubmittedReportId] =
        useState("");


    /* =====================================
       SUBMIT REPORT TO SPRING BOOT
    ===================================== */

    async function handleSave(payload) {

        setSubmitMessage("");

        setSubmitError("");

        setSubmittedReportId("");


        try {

            const createdReport = await apiRequest(

                "/reports",

                {

                    method: "POST",

                    body: payload

                }

            );


            setSubmitMessage(

                "Your report has been submitted successfully."

            );


            setSubmittedReportId(

                createdReport.id

            );


            return true;

        } catch (error) {

            if (error.status === 401) {

                setSubmitError(

                    "Your session has expired. Please sign in again."

                );

            } else if (error.status === 403) {

                setSubmitError(

                    "You are not authorised to submit this report. Check your session and try again."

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


    return (

        <main>

            <div className="container">


                {/* =================================
                    PAGE INTRODUCTION
                ================================= */}

                <section className="report-page-intro animate-fade-up">

                    <p className="eyebrow">

                        REPORT SUSPICIOUS ACTIVITY

                    </p>

                    <h1>

                        Tell us what happened.

                    </h1>

                    <p>

                        Document suspected scams,
                        phishing attempts and other
                        suspicious digital interactions.
                        You can submit a report even
                        when no financial loss has occurred.

                    </p>

                </section>


                <section className="report-layout">


                    {/* =============================
                        REUSABLE REPORT FORM
                    ============================= */}

                    <div className="report-form-card">

                        <ReportForm

                            onSave={handleSave}

                            submitError={submitError}

                            submitMessage={submitMessage}

                            submittedReportId={submittedReportId}

                        />


                        {submittedReportId && (

                            <p>

                                <Link to="/dashboard">

                                    View your submitted reports

                                </Link>

                            </p>

                        )}

                    </div>


                    {/* =============================
                        SAFETY INFORMATION
                    ============================= */}

                    <aside className="report-safety-panel">

                        <p className="eyebrow">

                            BEFORE YOU SUBMIT

                        </p>

                        <h2>

                            Protect your information.

                        </h2>


                        <div className="safety-item">

                            <span>01</span>

                            <div>

                                <h3>

                                    Never share credentials

                                </h3>

                                <p>

                                    Ngao does not need
                                    your passwords, PINs,
                                    OTPs or security codes.

                                </p>

                            </div>

                        </div>


                        <div className="safety-item">

                            <span>02</span>

                            <div>

                                <h3>

                                    Do not interact further

                                </h3>

                                <p>

                                    Do not respond to
                                    suspicious messages
                                    simply to collect more
                                    information.

                                </p>

                            </div>

                        </div>


                        <div className="safety-item">

                            <span>03</span>

                            <div>

                                <h3>

                                    Avoid suspicious links

                                </h3>

                                <p>

                                    Do not open unknown
                                    links or attachments
                                    while preparing a report.

                                </p>

                            </div>

                        </div>


                        <div className="safety-item">

                            <span>04</span>

                            <div>

                                <h3>

                                    Preserve useful information

                                </h3>

                                <p>

                                    Keep relevant incident
                                    details such as the platform,
                                    sender and message context,
                                    without exposing sensitive
                                    account information.

                                </p>

                            </div>

                        </div>


                        <div className="safety-item">

                            <span>05</span>

                            <div>

                                <h3>

                                    Report actual harm

                                </h3>

                                <p>

                                    Describe confirmed impacts
                                    accurately. Do not invent
                                    financial losses or assume
                                    an account was compromised.

                                </p>

                            </div>

                        </div>


                        <div className="safety-item">

                            <span>06</span>

                            <div>

                                <h3>

                                    Academic prototype

                                </h3>

                                <p>

                                    Use fictional information
                                    for testing. Ngao does not
                                    replace official cybercrime
                                    reporting services.

                                </p>

                            </div>

                        </div>

                    </aside>

                </section>

            </div>

        </main>

    );

}


export default ReportScam;