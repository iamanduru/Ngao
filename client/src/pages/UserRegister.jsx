import { useState } from "react";

import {
    Link,
    useLocation,
    useNavigate
} from "react-router-dom";

import {
    useForm,
    useWatch
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
    ArrowRight,
    LoaderCircle,
    CircleAlert,
    CircleCheck,
    Circle
} from "lucide-react";

import { useAuth } from "../hooks/useAuth.js";

import { registerSchema } from "../schemas/authSchemas.js";

import AuthLayout from "../components/auth/AuthLayout.jsx";

import PasswordField from "../components/auth/PasswordField.jsx";

import FormField from "../components/ui/FormField.jsx";


/* =========================================
   LIVE PASSWORD REQUIREMENTS
========================================= */

function PasswordRequirements({ password }) {

    const byteLength =
        new TextEncoder().encode(password).length;


    const rules = [

        {
            label: "At least 15 characters",
            satisfied: password.length >= 15
        },

        {
            label: "No more than 72 UTF-8 bytes",
            satisfied:
                password.length > 0 &&
                byteLength <= 72
        },

        {
            label: "Must not consist entirely of spaces",
            satisfied: password.trim().length > 0
        }

    ];


    return (

        <div className="mt-1 flex flex-col gap-2.5 rounded-card bg-canvas p-4">

            <p className="text-xs font-semibold text-ink-strong">

                Password requirements

            </p>

            {rules.map(rule => (

                <div
                    key={rule.label}
                    className="flex items-center gap-2"
                >

                    {rule.satisfied ? (

                        <CircleCheck
                            size={15}
                            className="shrink-0 text-success"
                            aria-hidden="true"
                        />

                    ) : (

                        <Circle
                            size={15}
                            className="shrink-0 text-ink-muted"
                            aria-hidden="true"
                        />

                    )}

                    <span
                        className={
                            rule.satisfied
                                ? "text-xs text-success"
                                : "text-xs text-ink-muted"
                        }
                    >

                        {rule.label}

                        {rule.satisfied && (

                            <span className="sr-only">

                                {" "}Requirement satisfied.

                            </span>

                        )}

                    </span>

                </div>

            ))}

            <p className="pt-1 text-xs leading-relaxed text-ink-muted">

                Some characters use more than one byte.
                Choose a unique password or passphrase.

            </p>

        </div>

    );

}


/* =========================================
   REPORTER REGISTRATION
========================================= */

function UserRegister() {

    const navigate = useNavigate();

    const location = useLocation();

    const { registerAccount } = useAuth();

    const [serverError, setServerError] = useState("");


    const {

        register,

        control,

        handleSubmit,

        formState: {
            errors,
            isSubmitting
        }

    } = useForm({

        resolver: zodResolver(registerSchema),

        mode: "onTouched",

        reValidateMode: "onChange",

        defaultValues: {

            name: "",

            email: "",

            password: "",

            confirmPassword: "",

            agreement: false

        }

    });


    const password = useWatch({

        control,

        name: "password"

    }) || "";


    /* =====================================
       REGISTER ACCOUNT
    ===================================== */

    async function onSubmit(data) {

        setServerError("");

        try {

            await registerAccount({

                name: data.name,

                email: data.email,

                password: data.password

            });


            navigate("/login", {

                replace: true,

                state: {

                    registrationSuccess: true,

                    from: location.state?.from

                }

            });

        } catch (error) {

            setServerError(

                error.message ||

                "Unable to create your account. Please try again."

            );

        }

    }


    return (

        <AuthLayout
            variant="register"
            eyebrow="Create your account"
            title="Join Ngao."
            description="Create an account to document suspicious digital activity and track your submitted reports."
        >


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


            {/* REGISTRATION FORM */}

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="flex flex-col gap-1"
            >

                <p className="mb-3! text-xs text-ink-muted">

                    All fields are required.

                </p>


                {/* FULL NAME */}

                <FormField
                    label="Full Name"
                    name="name"
                    error={errors.name?.message}
                >

                    <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        maxLength={60}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                            errors.name
                                ? "name-error"
                                : undefined
                        }
                        required
                        className="min-h-13! rounded-control! px-4! text-sm"
                        {...register("name")}
                    />

                </FormField>


                {/* EMAIL */}

                <FormField
                    label="Email Address"
                    name="email"
                    error={errors.email?.message}
                >

                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        maxLength={150}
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


                {/* PASSWORD */}

                <PasswordField
                    name="password"
                    label="Password"
                    placeholder="Create a unique password"
                    autoComplete="new-password"
                    registration={register("password")}
                    error={errors.password?.message}
                    helpText={
                        <PasswordRequirements
                            password={password}
                        />
                    }
                />


                {/* CONFIRM PASSWORD */}

                <PasswordField
                    name="confirmPassword"
                    label="Confirm Password"
                    placeholder="Enter your password again"
                    autoComplete="new-password"
                    registration={register("confirmPassword")}
                    error={errors.confirmPassword?.message}
                />


                {/* PROTOTYPE ACKNOWLEDGEMENT */}

                <div className="mt-2 flex flex-col gap-2">

                    <label
                        htmlFor="agreement"
                        className="flex cursor-pointer items-start gap-3 rounded-card bg-canvas p-4"
                    >

                        <input
                            id="agreement"
                            type="checkbox"
                            required
                            aria-invalid={Boolean(errors.agreement)}
                            aria-describedby={
                                errors.agreement
                                    ? "agreement-error"
                                    : undefined
                            }
                            className="mt-1 shrink-0"
                            {...register("agreement")}
                        />

                        <span className="text-xs leading-relaxed text-ink">

                            I understand that Ngao is currently an
                            academic prototype and does not replace
                            official reporting channels.

                        </span>

                    </label>

                    {errors.agreement && (

                        <p
                            id="agreement-error"
                            role="alert"
                            className="flex items-start gap-2 text-xs font-medium leading-relaxed text-danger"
                        >

                            <CircleAlert
                                size={15}
                                className="shrink-0"
                                aria-hidden="true"
                            />

                            {errors.agreement.message}

                        </p>

                    )}

                </div>


                {/* CREATE ACCOUNT */}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="
                        mt-5 flex min-h-13 w-full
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

                            Creating account...

                        </>

                    ) : (

                        <>

                            Create Account

                            <ArrowRight
                                size={19}
                                aria-hidden="true"
                            />

                        </>

                    )}

                </button>

            </form>


            {/* EXISTING ACCOUNT */}

            <p className="text-center text-sm text-ink-muted">

                Already have an account?{" "}

                <Link
                    to="/login"
                    state={{
                        from: location.state?.from
                    }}
                    className="font-semibold text-brand! no-underline hover:underline"
                >

                    Sign in

                </Link>

            </p>


            {/* PRIVACY GUIDANCE */}

            <p className="text-center text-xs leading-relaxed text-ink-muted">

                Never reuse sensitive banking or email
                credentials for your Ngao account.

            </p>

        </AuthLayout>

    );

}


export default UserRegister;