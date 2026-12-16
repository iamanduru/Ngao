import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import AuthProvider from "./context/AuthProvider.jsx";

// Application typography
import "@fontsource-variable/exo-2";

// Design system
import "./styles/variables.css";
import "./styles/tailwind.css";
import "./styles/globals.css";

// Application root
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