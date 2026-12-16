import { useState } from "react";

import {
    Eye,
    EyeOff
} from "lucide-react";

import FormField from "../ui/FormField.jsx";


function PasswordField({
    name = "password",
    label = "Password",
    placeholder = "Enter your password",
    autoComplete = "current-password",
    registration,
    error,
    helpText
}) {

    const [visible, setVisible] = useState(false);

    const describedBy = [

        helpText ? `${name}-help` : null,

        error ? `${name}-error` : null

    ].filter(Boolean).join(" ") || undefined;


    return (

        <FormField
            name={name}
            label={label}
            error={error}
            helpText={helpText}
        >

            <div className="relative">

                <input
                    {...registration}
                    id={name}
                    type={visible ? "text" : "password"}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={describedBy}
                    required
                    className="
                        min-h-13!
                        rounded-control!
                        px-4! pr-16!
                        text-sm
                    "
                />


                <button
                    type="button"
                    onClick={() =>
                        setVisible(current => !current)
                    }
                    aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
                    className="
                        absolute inset-y-0 right-1
                        my-auto flex size-11
                        items-center justify-center
                        rounded-control
                        border-0 bg-transparent
                        text-ink-muted
                        transition-colors
                        hover:bg-panel-muted
                        hover:text-ink-strong
                    "
                >

                    {visible ? (

                        <EyeOff
                            size={19}
                            strokeWidth={1.7}
                            aria-hidden="true"
                        />

                    ) : (

                        <Eye
                            size={19}
                            strokeWidth={1.7}
                            aria-hidden="true"
                        />

                    )}

                </button>

            </div>

        </FormField>

    );

}


export default PasswordField;