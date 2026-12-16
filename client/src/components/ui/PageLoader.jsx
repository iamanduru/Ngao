import { LoaderCircle } from "lucide-react";


/* =========================================
   REUSABLE PAGE LOADER
========================================= */

function PageLoader({
    message = "Loading..."
}) {

    return (
        <div
            className="
                flex min-h-[50vh] w-full
                items-center justify-center
                bg-canvas px-6 py-16
            "
        >

            <div
                role="status"
                aria-live="polite"
                className="
                    flex max-w-sm flex-col
                    items-center gap-4 text-center
                "
            >

                <LoaderCircle
                    size={42}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="
                        animate-spin text-brand
                        motion-reduce:animate-none
                    "
                />

                <p className="m-0! text-base font-semibold text-ink-strong">
                    {message}
                </p>

                <p className="m-0! text-sm text-ink-muted">
                    Please wait a moment.
                </p>

            </div>

        </div>
    );

}

export default PageLoader;