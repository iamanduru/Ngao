import { Outlet } from "react-router-dom";

import Navbar from "./Navbar.jsx";

import Footer from "./Footer.jsx";


function PublicLayout() {

    return (

        <>

            <Navbar />

            <div
                id="main-content"
                tabIndex={-1}
                className="min-w-0 flex-1"
            >

                <Outlet />

            </div>

            <Footer />

        </>

    );

}


export default PublicLayout;