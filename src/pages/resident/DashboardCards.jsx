import { useEffect, useState } from "react";
import "./../../css/DashboardCards.css";
import {
    FaTint,
    FaCheckCircle,
    FaBell,
    FaMapMarkerAlt
} from "react-icons/fa";
import api from "../../services/axios";

const getList = (data) => Array.isArray(data) ? data : data.results || [];

export default function DashboardCards() {
    const [stats, setStats] = useState({
        status: "No data",
        confidence: "—",
        alerts: 0,
        wells: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [classificationsResponse, alertsResponse, wellsResponse] =
                    await Promise.all([
                        api.get("/water_quality/classifications/"),
                        api.get("/water_quality/alerts/"),
                        api.get("/water_quality/wells/")
                    ]);

                const classifications = getList(classificationsResponse.data);
                const latestClassification = classifications
                    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

                setStats({
                    status: latestClassification?.status || "No data",
                    confidence: latestClassification
                        ? `${Number(latestClassification.confidence || 0).toFixed(0)}%`
                        : "—",
                    alerts: getList(alertsResponse.data).length,
                    wells: getList(wellsResponse.data).length
                });
            } catch (error) {
                console.error("Failed to load dashboard statistics:", error.response || error);
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 30000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="cards">
            <div className="card">
                <div className="card-icon blue"><FaTint /></div>
                <div>
                    <h4>Water Status</h4>
                    <h2>{stats.status}</h2>
                    <span>Latest reading</span>
                </div>
            </div>

            <div className="card">
                <div className="card-icon green"><FaCheckCircle /></div>
                <div>
                    <h4>Quality Score</h4>
                    <h2>{stats.confidence}</h2>
                    <span>Latest classification</span>
                </div>
            </div>

            <div className="card">
                <div className="card-icon orange"><FaBell /></div>
                <div>
                    <h4>Alerts</h4>
                    <h2>{stats.alerts}</h2>
                    <span>Recorded notifications</span>
                </div>
            </div>

            <div className="card">
                <div className="card-icon purple"><FaMapMarkerAlt /></div>
                <div>
                    <h4>Monitoring Wells</h4>
                    <h2>{stats.wells}</h2>
                    <span>Registered wells</span>
                </div>
            </div>
        </div>
    );
}
