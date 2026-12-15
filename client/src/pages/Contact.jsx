import { Link } from "react-router-dom";

import "./Contact.css";


/* =========================================
   FREQUENTLY ASKED QUESTIONS
========================================= */

const helpTopics = [

    {
        question: "What is Ngao?",

        answer:
            "Ngao is an academic digital safety platform that allows users to document suspected scams, phishing attempts and suspicious digital activity for preliminary assessment."
    },

    {
        question: "What types of incidents can I report?",

        answer:
            "You can report phishing, fake job offers, impersonation, payment scams, investment scams, fraudulent online stores, account takeover attempts and other suspicious digital interactions."
    },

    {
        question: "Do I need to lose money before submitting a report?",

        answer:
            "No. You can report suspicious activity even when no financial loss or confirmed harm has occurred."
    },

    {
        question: "Can I edit or delete my report?",

        answer:
            "Yes. Reports can be edited or deleted while their status is Submitted. Once an analyst begins reviewing a report, editing and deletion are no longer available."
    },

    {
        question: "How do I track my report?",

        answer:
            "Sign in to your reporter account and open My Dashboard. You can view your submitted reports, investigation statuses and assessment outcomes."
    },

    {
        question: "What do the investigation statuses mean?",

        answer:
            "Submitted means the report is awaiting review. Under Review means the assessment process has started. Resolved means an analyst has completed the assessment."
    },

    {
        question: "Does a suspicious assessment confirm criminal activity?",

        answer:
            "No. Ngao provides preliminary assessments based on available information. These assessments do not constitute official findings of fraud or criminal activity."
    },

    {
        question: "Can I register as an analyst?",

        answer:
            "No. Analyst accounts are restricted and provisioned by an authorised system administrator."
    },

    {
        question: "Can I recover a forgotten password?",

        answer:
            "Automated password recovery is not currently available in this academic prototype."
    },

    {
        question: "What information should I avoid sharing?",

        answer:
            "Never submit passwords, PINs, one-time passwords, security codes, private keys, complete payment card details or unnecessary personal information."
    }

];


function Contact() {

    return (

        <main className="contact-page">

            <div className="container">


                {/* =================================
                    PAGE INTRODUCTION
                ================================= */}

                <section className="contact-intro animate-fade-up">

                    <p className="eyebrow">
                        HELP & SAFETY CENTRE
                    </p>

                    <h1>
                        How can we help?
                    </h1>

                    <p>

                        Find guidance on reporting suspicious
                        digital activity, managing your account
                        and understanding investigation outcomes.

                    </p>

                </section>


                <section className="contact-layout">


                    {/* =================================
                        FREQUENTLY ASKED QUESTIONS
                    ================================= */}

                    <section
                        className="contact-card"
                        aria-labelledby="faq-heading"
                    >

                        <h2 id="faq-heading">

                            Frequently asked questions

                        </h2>


                        <p>

                            Learn how to use Ngao safely
                            and understand its current capabilities.

                        </p>


                        <div className="help-topics">

                            {helpTopics.map(
                                ({ question, answer }) => (

                                    <details
                                        className="help-topic"
                                        key={question}
                                    >

                                        <summary>

                                            {question}

                                        </summary>


                                        <p>

                                            {answer}

                                        </p>

                                    </details>

                                )
                            )}

                        </div>

                    </section>


                    {/* =================================
                        SAFETY GUIDANCE
                    ================================= */}

                    <aside className="contact-help-panel">

                        <p className="eyebrow">

                            NEED TO REPORT A SCAM?

                        </p>


                        <h2>

                            Use the reporting portal.

                        </h2>


                        <p>

                            Document suspected scams, phishing
                            attempts and suspicious digital
                            interactions through Ngao's
                            dedicated reporting workflow.

                        </p>


                        <Link
                            to="/report"
                            className="btn btn-primary"
                        >

                            Report Suspicious Activity

                        </Link>


                        {/* REPORTER PORTAL */}

                        <div className="contact-safety-note">

                            <strong>

                                Already submitted a report?

                            </strong>

                            <p>

                                Sign in to your reporter account
                                to view your reports and track
                                assessment outcomes.

                            </p>

                            <Link to="/dashboard">

                                Open My Dashboard

                            </Link>

                        </div>


                        {/* IMMEDIATE SAFETY */}

                        <div className="contact-safety-note">

                            <strong>

                                Experienced financial loss?

                            </strong>

                            <p>

                                Contact your bank or payment
                                service provider through its
                                official support channels
                                as soon as possible.

                            </p>

                            <p>

                                Where appropriate, report
                                the incident to your local
                                law enforcement or official
                                cybercrime reporting authority.

                            </p>

                        </div>


                        {/* PRIVACY GUIDANCE */}

                        <div className="contact-safety-note">

                            <strong>

                                Protect your information

                            </strong>

                            <p>

                                Never share passwords,
                                PINs, OTPs or security codes.

                                Avoid opening suspicious
                                links or interacting further
                                with suspected scammers.

                            </p>

                        </div>


                        {/* SERVICE LIMITATIONS */}

                        <div className="contact-safety-note">

                            <strong>

                                About this prototype

                            </strong>

                            <p>

                                Ngao is an academic software
                                engineering project.

                                Live customer support and
                                emergency response services
                                are not currently available.

                            </p>

                        </div>

                    </aside>

                </section>

            </div>

        </main>

    );

}


export default Contact;