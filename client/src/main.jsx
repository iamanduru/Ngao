import React from "react";

import ReactDOM from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";

import AuthProvider from "./context/AuthProvider.jsx";


/* =========================================
   TYPOGRAPHY
========================================= */

import "@fontsource-variable/exo-2";


/* =========================================
   DESIGN SYSTEM
========================================= */

import "./styles/variables.css";

import "./styles/tailwind.css";

import "./styles/globals.css";

import "./styles/animations.css";


/* =========================================
   APPLICATION ROOT
========================================= */

ReactDOM.createRoot(
    document.getElementById("root")
).render(

    <React.StrictMode>

        <BrowserRouter>

            <AuthProvider>

                <App />

            </AuthProvider>

        </BrowserRouter>

    </React.StrictMode>

);