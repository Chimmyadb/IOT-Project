import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
    FaBell,
    FaCheckCircle,
    FaExclamationTriangle,
    FaInfoCircle,
    FaWater,
} from "react-icons/fa";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import "../../css/ResidentAlerts.css";

const API_URL = "http://127.0.0.1:8000/water_quality";

export default function ResidentAlerts() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const alertsPerPage = 5;

    const fetchAlerts = async () => {
        try {
            const token = localStorage.getItem("access");
            const response = await axios.get(`${API_URL}/alerts/resident/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            setAlerts(data.map((alert) => ({
                ...alert,
                type: alert.alert_type,
                read: Boolean(alert.read),
                source: alert.well_name || "Unknown Source",
            })));
            setError("");
        } catch (requestError) {
            console.error("Failed to load resident alerts:", requestError);
            setError("Failed to load notifications.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
        const interval = setInterval(fetchAlerts, 10000);
        return () => clearInterval(interval);
    }, []);

    const filteredAlerts = useMemo(() => {
        if (activeFilter === "unread") return alerts.filter((alert) => !alert.read);
        if (activeFilter === "danger") return alerts.filter((alert) => alert.type === "danger");
        return alerts;
    }, [activeFilter, alerts]);

    const totalPages = Math.max(1, Math.ceil(filteredAlerts.length / alertsPerPage));
    const paginatedAlerts = filteredAlerts.slice(
        (currentPage - 1) * alertsPerPage,
        currentPage * alertsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [activeFilter]);

    useEffect(() => {
        if (currentPage > totalPages) setCurrentPage(totalPages);
    }, [currentPage, totalPages]);

    const getIcon = (type) => {
        if (type === "danger") return <FaExclamationTriangle />;
        if (type === "warning") return <FaBell />;
        if (type === "success") return <FaCheckCircle />;
        return <FaInfoCircle />;
    };

    const markAsRead = async (alertId) => {
        try {
            const token = localStorage.getItem("access");
            await axios.post(`${API_URL}/alerts/resident/${alertId}/read/`, {}, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setAlerts((currentAlerts) => currentAlerts.map((alert) => (
                alert.id === alertId ? { ...alert, read: true } : alert
            )));
        } catch (requestError) {
            console.error("Failed to mark alert as read:", requestError);
        }
    };

    if (loading) {
        return <div className="loading-screen"><FaWater className="loading-icon" /><h2>Loading Notifications...</h2></div>;
    }

    if (error) {
        return <div className="loading-screen"><FaExclamationTriangle /><h2>{error}</h2></div>;
    }

    return (
        <div className="dashboard resident-alerts-page">
            <Sidebar isOpen={sidebarOpen} />
            <div className={`dashboard-content ${sidebarOpen ? "" : "expanded"}`}>
                <Navbar toggleSidebar={() => setSidebarOpen((open) => !open)} />
                <main className="dashboard-body">
                    <section className="resident-alerts-panel">
                        <div className="alerts-panel-header">
                            <div>
                                <span className="alerts-kicker">Notifications</span>
                            </div>
                            <button type="button" onClick={fetchAlerts} title="Refresh alerts">Refresh</button>
                        </div>

                        <div className="alerts-filter-row">
                            {["all", "unread", "danger"].map((filter) => (
                                <button
                                    key={filter}
                                    type="button"
                                    className={activeFilter === filter ? "active" : ""}
                                    onClick={() => {
                                        setActiveFilter(filter);
                                        setCurrentPage(1);
                                    }}
                                >
                                    {filter === "all" ? "All" : filter === "unread" ? "Unread" : "Critical"}
                                </button>
                            ))}
                        </div>

                        {filteredAlerts.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                <FaWater className="mx-auto mb-2 text-cyan-600 text-3xl" />
                                <p>No alerts found.</p>
                            </div>
                        ) : (
                            <div className="resident-alerts-list">
                                {paginatedAlerts.map((alert) => (
                                    <article key={alert.id} className={`resident-alert-item ${alert.type === "danger" ? "danger" : "success"} ${alert.read ? "read" : ""}`}>
                                        <div className="alert-icon">{getIcon(alert.type)}</div>
                                        <div className="alert-content">
                                            <div className="flex justify-between gap-3">
                                                <h2>{alert.type === "danger" ? "Unsafe Water Detected" : "Water Quality Update"}</h2>
                                                {!alert.read && <span className="new-alert-badge">New</span>}
                                            </div>
                                            <p>{alert.message}</p>
                                            <small>{alert.source} {alert.created_at ? new Date(alert.created_at).toLocaleString() : ""}</small>
                                        </div>
                                        {!alert.read && (
                                            <button type="button" onClick={() => markAsRead(alert.id)}>
                                                Mark as read
                                            </button>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}

                        {filteredAlerts.length > 0 && (
                            <div className="alerts-pagination">
                                <span className="alerts-pagination-summary">
                                    Showing {((currentPage - 1) * alertsPerPage) + 1}-{Math.min(currentPage * alertsPerPage, filteredAlerts.length)} of {filteredAlerts.length}
                                </span>
                                <div className="alerts-pagination-controls">
                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        Previous
                                    </button>
                                    {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                                        <button
                                            key={page}
                                            type="button"
                                            className={currentPage === page ? "active" : ""}
                                            onClick={() => setCurrentPage(page)}
                                            aria-label={`Go to page ${page}`}
                                        >
                                            {page}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                </main>
            </div>
        </div>
    );
}
