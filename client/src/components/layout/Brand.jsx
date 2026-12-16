import { Link } from "react-router-dom";

import "@fontsource/satisfy/400.css";


function Brand({
    to = "/",
    showTagline = false,
    inverse = false
}) {

    return (

        <Link
            to={to}
            aria-label="Ngao"
            className="inline-flex shrink-0 flex-col items-start no-underline"
        >

            <span
                className={`
                    select-none
                    text-[42px]
                    leading-none
                    tracking-[-1.5px]
                    ${inverse
                        ? "text-white"
                        : "text-ink-strong"}
                `}
                style={{
                    fontFamily: "'Satisfy', cursive",
                    fontWeight: 400
                }}
            >

                Ngao<span className={
                    inverse
                        ? "text-[#A8C7FF]"
                        : "text-brand"
                }>.</span>

            </span>

            {showTagline && (

                <span className={`
                    mt-2 text-xs font-medium tracking-wide
                    ${inverse
                        ? "text-slate-300"
                        : "text-ink-muted"}
                `}>

                    Digital safety platform

                </span>

            )}

        </Link>

    );

}


export default Brand;