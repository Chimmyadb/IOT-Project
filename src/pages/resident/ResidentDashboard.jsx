import { useState } from "react";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import DashboardCards from "./DashboardCards";
import WaterSources from "./WaterSources";
import CurrentReading from "./CurrentReading";
import WaterQualityChart from "./WaterQualityChart";
import Alerts from "./Alerts";

import "../../css/ResidentDashboard.css";

export default function ResidentDashboard() {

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

                    <DashboardCards />

                    <div className="dashboard-main">

                        <div className="chart-section">

                            <div className="dashboard-box">

                                <h2>Water Quality Overview</h2>

                                <WaterQualityChart />

                            </div>

                        </div>

                        <div className="reading-section">

                            <div className="dashboard-box">

                                <CurrentReading />

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}
