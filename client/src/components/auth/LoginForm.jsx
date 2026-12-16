import { useState } from "react";

import {
    Link,
    useLocation,
    useNavigate
} from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
    ArrowRight,
    ArrowUpRight,
    LoaderCircle,
    CircleAlert,
    CircleCheck
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth.js";

import { loginSchema } from "../../schemas/authSchemas.js";

import FormField from "../ui/FormField.jsx";

import AuthLayout from "./AuthLayout.jsx";

import PasswordField from "./PasswordField.jsx";


/* =========================================
   PORTAL CONFIGURATION
========================================= */

const portals = {

    REPORTER: {

        variant: "login",

        eyebrow: "Reporter Portal",

        title: "Welcome back.",

        description:
            "Sign in to report suspicious activity and manage your submitted incidents.",

        dashboard: "/dashboard",

        allowedDestinations: [
            "/dashboard",
            "/report"
        ],

        wrongRoleMessage:
            "Analyst accounts must sign in through the Analyst Portal.",

        emailLabel: "Email Address",

        submitLabel: "Sign In"

    },

    ANALYST: {

        variant: "analyst",

        eyebrow: "Analyst Portal",

        title: "Safety Analyst Access",

        description:
            "Sign in with your authorised analyst account to review and assess submitted incidents.",

        dashboard: "/analyst/dashboard",

        allowedDestinations: [
            "/analyst/dashboard"
        ],

        wrongRoleMessage:
            "This portal is restricted to authorised safety analysts.",

        emailLabel: "Analyst Email",

        submitLabel: "Sign In as Analyst"

    }

};


/* =========================================
   SHARED LOGIN
========================================= */

function LoginForm({ role = "REPORTER" }) {

    const navigate = useNavigate();

    const location = useLocation();

    const { loginAccount, logout } = useAuth();

    const [serverError, setServerError] = useState("");

    const portal = portals[role];

    const isAnalyst = role === "ANALYST";

    const registrationSuccess =
        !isAnalyst &&
        location.state?.registrationSuccess === true;


    const {

        register,

        handleSubmit,

        formState: {
            errors,
            isSubmitting
        }

    } = useForm({

        resolver: zodResolver(loginSchema),

        mode: "onTouched",

        reValidateMode: "onChange",

        defaultValues: {
            email: "",
            password: ""
        }

    });


    /* =====================================
       AUTHENTICATION
    ===================================== */

    async function onSubmit(data) {

        setServerError("");

        try {

            const authenticatedUser = await loginAccount({

                email: data.email,

                password: data.password

            });


            if (authenticatedUser.role !== role) {

                await logout();

                setServerError(
                    portal.wrongRoleMessage
                );

                return;

            }


            const requestedPath =
                location.state?.from?.pathname;


            const destination =
                portal.allowedDestinations.includes(
                    requestedPath
                )
                    ? requestedPath
                    : portal.dashboard;


            navigate(destination, {
                replace: true
            });

        } catch (error) {

            setServerError(

                error.message ||

                "Unable to sign in. Please try again."

            );

        }

    }


    return (

        <AuthLayout
            variant={portal.variant}
            eyebrow={portal.eyebrow}
            title={portal.title}
            description={portal.description}
        >


            {/* REGISTRATION SUCCESS */}

            {registrationSuccess && !serverError && (

                <div
                    role="status"
                    className="flex items-start gap-3 rounded-control bg-success-soft p-4 text-sm text-success"
                >

                    <CircleCheck
                        size={19}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />

                    <span>

                        Your account has been created successfully.
                        You can now sign in.

                    </span>

                </div>

            )}


            {/* SERVER ERROR */}

            {serverError && (

                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-control bg-danger-soft p-4 text-sm leading-relaxed text-danger"
                >

                    <CircleAlert
                        size={19}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />

                    <span>{serverError}</span>

                </div>

            )}


            {/* LOGIN FORM */}

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="flex flex-col gap-1"
            >

                <FormField
                    label={portal.emailLabel}
                    name="email"
                    error={errors.email?.message}
                >

                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder={
                            isAnalyst
                                ? "analyst@example.com"
                                : "you@example.com"
                        }
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                            errors.email
                                ? "email-error"
                                : undefined
                        }
                        required
                        className="min-h-13! rounded-control! px-4! text-sm"
                        {...register("email")}
                    />

                </FormField>


                <PasswordField
                    registration={register("password")}
                    error={errors.password?.message}
                />


                {/* PRIMARY ACTION */}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="
                        mt-3 flex min-h-13 w-full
                        items-center justify-center gap-3
                        rounded-control border-0
                        bg-brand px-5 py-4
                        text-sm font-semibold text-white
                        transition-colors
                        hover:bg-brand-dark
                        disabled:cursor-not-allowed
                    "
                >

                    {isSubmitting ? (

                        <>

                            <LoaderCircle
                                size={19}
                                className="animate-spin motion-reduce:animate-none"
                                aria-hidden="true"
                            />

                            {isAnalyst
                                ? "Verifying access..."
                                : "Signing in..."}

                        </>

                    ) : (

                        <>

                            {portal.submitLabel}

                            <ArrowRight
                                size={19}
                                aria-hidden="true"
                            />

                        </>

                    )}

                </button>

            </form>


            {/* PORTAL ALTERNATIVES */}

            <div className="flex flex-col items-center gap-4 text-center">

                {isAnalyst ? (

                    <>

                        <p className="text-sm text-ink-muted">

                            Not an analyst?{" "}

                            <Link
                                to="/login"
                                className="font-semibold text-brand! no-underline hover:underline"
                            >

                                Reporter Portal

                            </Link>

                        </p>

                        <p className="text-xs leading-relaxed text-ink-muted">

                            Analyst accounts are restricted.
                            Public analyst registration is not available.

                        </p>

                    </>

                ) : (

                    <>

                        <p className="text-sm text-ink-muted">

                            New to Ngao?{" "}

                            <Link
                                to="/register"
                                state={{
                                    from: location.state?.from
                                }}
                                className="font-semibold text-brand! no-underline hover:underline"
                            >

                                Create an account

                            </Link>

                        </p>

                        <Link
                            to="/analyst/login"
                            className="inline-flex min-h-9 items-center gap-2 text-xs font-medium text-ink-muted! no-underline hover:text-brand!"
                        >

                            Access Analyst Portal

                            <ArrowUpRight
                                size={14}
                                aria-hidden="true"
                            />

                        </Link>

                    </>

                )}

            </div>


            {/* HELP */}

            <p className="text-center text-xs leading-relaxed text-ink-muted">

                Need assistance?{" "}

                <Link
                    to="/contact"
                    className="font-semibold text-brand! no-underline hover:underline"
                >

                    Visit the Help Centre.

                </Link>

            </p>

        </AuthLayout>

    );

}


export default LoginForm;