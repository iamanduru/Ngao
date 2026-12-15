import {
    useCallback,
    useEffect,
    useState
} from "react";

import AuthContext from "./AuthContext.js";

import {
    apiRequest
} from "../services/api.js";


function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);


    /* INITIAL SESSION CHECK */

    useEffect(() => {

        let active = true;

        async function checkSession() {

            try {

                const account = await apiRequest(
                    "/auth/me"
                );

                if (active) {

                    setUser(account);

                }

            } catch (error) {

                if (error.status !== 401) {

                    console.error(
                        "Unable to check session:",
                        error.message
                    );

                }

                if (active) {

                    setUser(null);

                }

            } finally {

                if (active) {

                    setLoading(false);

                }

            }

        }

        checkSession();

        return () => {

            active = false;

        };

    }, []);


    /* 
       REFRESH AUTHENTICATED ACCOUNT
     */

    const refreshUser = useCallback(async () => {

        try {

            const account = await apiRequest(
                "/auth/me"
            );

            setUser(account);

            return account;

        } catch (error) {

            setUser(null);

            throw error;

        }

    }, []);


    /* =========================================
       REPORTER REGISTRATION
    ========================================= */

    const registerAccount = useCallback(
        async (registrationData) => {

            const {
                name,
                email,
                password
            } = registrationData;

            return await apiRequest(
                "/auth/register",
                {
                    method: "POST",

                    body: {
                        name,
                        email,
                        password
                    }
                }
            );

        },
        []
    );


    /* =========================================
       LOGIN
    ========================================= */

    const loginAccount = useCallback(
        async (credentials) => {

            const {
                email,
                password
            } = credentials;

            await apiRequest(
                "/auth/login",
                {
                    method: "POST",

                    body: {
                        email,
                        password
                    }
                }
            );

            // Spring Security establishes the session.
            // Retrieve the authenticated account separately.

            return await refreshUser();

        },
        [refreshUser]
    );


    /* =========================================
       LOGOUT
    ========================================= */

    const logout = useCallback(async () => {

        try {

            await apiRequest(
                "/auth/logout",
                {
                    method: "POST"
                }
            );

            setUser(null);

        } catch (error) {

            if (error.status === 401) {

                setUser(null);

                return;

            }

            // Do not claim logout succeeded if
            // the server could not end the session.

            throw error;

        }

    }, []);


    /* =========================================
       AUTHENTICATION CONTEXT
    ========================================= */

    return (

        <AuthContext.Provider
            value={{
                user,
                loading,
                registerAccount,
                loginAccount,
                logout,
                refreshUser
            }}
        >

            {children}

        </AuthContext.Provider>

    );

}


export default AuthProvider;