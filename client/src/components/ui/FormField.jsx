import { CircleAlert } from "lucide-react";


function FormField({
    label,
    name,
    error,
    helpText,
    children
}) {

    return (

        <div className="form-field mb-4 flex min-w-0 flex-col gap-2">

            <label
                htmlFor={name}
                className="text-sm font-semibold text-ink-strong"
            >

                {label}

            </label>


            {children}


            {helpText && (

                <div
                    id={`${name}-help`}
                    className="text-xs leading-relaxed text-ink-muted"
                >

                    {helpText}

                </div>

            )}


            {error && (

                <div
                    id={`${name}-error`}
                    className="flex items-start gap-2 text-xs font-medium leading-relaxed text-danger"
                    role="alert"
                >

                    <CircleAlert
                        size={15}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />

                    <span>{error}</span>

                </div>

            )}

        </div>

    );

}


export default FormField;