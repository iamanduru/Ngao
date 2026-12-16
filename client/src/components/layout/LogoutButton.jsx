import { useState } from "react";

import { useNavigate } from "react-router-dom";

import {
    LogOut,
    LoaderCircle
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth.js";


function LogoutButton({

    className = "",

    onSuccess

}) {

    const navigate = useNavigate();

    const { logout } = useAuth();

    const [loggingOut, setLoggingOut] =
        useState(false);

    const [error, setError] =
        useState("");


    async function handleLogout() {

        if (loggingOut) {
            return;
        }

        setLoggingOut(true);
        setError("");

        try {

            await logout();

            onSuccess?.();

            navigate("/", {
                replace: true
            });

        } catch (error) {

            setError(
                error.message ||
                "Unable to sign out. Please try again."
            );

        } finally {

            setLoggingOut(false);

        }

    }


    return (

        <div className="flex min-w-0 flex-col gap-2">

            <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className={`
                    inline-flex min-h-11 items-center
                    justify-center gap-2 rounded-control
                    border border-solid border-line
                    bg-panel px-4 py-2
                    text-sm font-semibold text-ink
                    transition-colors
                    hover:bg-panel-muted
                    ${className}
                `}
            >

                {loggingOut ? (

                    <LoaderCircle
                        size={17}
                        className="animate-spin"
                        aria-hidden="true"
                    />

                ) : (

                    <LogOut
                        size={17}
                        aria-hidden="true"
                    />

                )}

                {loggingOut
                    ? "Signing out..."
                    : "Sign out"}

            </button>

            {error && (

                <p
                    role="alert"
                    className="max-w-64 text-xs text-danger"
                >

                    {error}

                </p>

            )}

        </div>

    );

}


export default LogoutButton;