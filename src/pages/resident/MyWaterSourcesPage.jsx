import { useState } from "react";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import WaterSources from "./WaterSources";

export default function MyWaterSourcesPage() {

    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (

        <div className="dashboard">

            <Sidebar
                isOpen={sidebarOpen}
            />

            <div
                className={`dashboard-content ${
                    sidebarOpen ? "" : "expanded"
                }`}
            >

                <Navbar
                    toggleSidebar={() =>
                        setSidebarOpen(!sidebarOpen)
                    }
                />

                <div className="dashboard-body">

                    <WaterSources />

                </div>

            </div>

        </div>

    );

}
