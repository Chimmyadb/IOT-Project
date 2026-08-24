import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
    FaBell,
    FaCheckCircle,
    FaExclamationTriangle,
    FaFilter,
    FaInfoCircle,
    FaTrash,
    FaWater
} from "react-icons/fa";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

import "../../css/ResidentAlerts.css";

export default function ResidentAlerts() {

    const API_URL = "http://127.0.0.1:8000/water_quality";

    const [sidebarOpen, setSidebarOpen] = useState(true);

    const [alerts, setAlerts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [activeFilter, setActiveFilter] = useState("all");

    const filters = [

        {
            label: "All",
            value: "all"
        },

        {
            label: "Unread",
            value: "unread"
        },

        {
            label: "Critical",
            value: "danger"
        },

        {
            label: "Warning",
            value: "warning"
        }

    ];

    //-----------------------------------------
    // FETCH ALERTS FROM DJANGO
    //-----------------------------------------

    const fetchAlerts = async () => {

        try {

            const token = localStorage.getItem("access");

            const response = await axios.get(

                `${API_URL}/alerts/`,

                {

                    headers: {

                        Authorization: `Bearer ${token}`

                    }

                }

            );

            const formattedAlerts = response.data.map((alert) => ({

                id: alert.id,

                type: alert.alert_type,

                title:

                    alert.alert_type === "danger"

                        ? "Unsafe Water Detected"

                        : alert.alert_type === "warning"

                        ? "Water Warning"

                        : alert.alert_type === "success"

                        ? "Water Safe"

                        : "Information",

                message: alert.message,

                source:

                    alert.classification?.reading?.well?.name ||

                    "Unknown Source",

                time: new Date(

                    alert.created_at

                ).toLocaleString(),

                read: alert.read

            }));

            setAlerts(formattedAlerts);

            setError("");

        }

        catch (err) {

            console.error(err);

            setError("Failed to load notifications.");

        }

        finally {

            setLoading(false);

        }

    };

    //-----------------------------------------
    // AUTO REFRESH EVERY 5 SECONDS
    //-----------------------------------------

    useEffect(() => {

        fetchAlerts();

        const interval = setInterval(() => {

            fetchAlerts();

        }, 5000);

        return () => clearInterval(interval);

    }, []);

    //-----------------------------------------
    // COUNTS
    //-----------------------------------------

    const unreadCount = alerts.filter(

        (alert) => !alert.read

    ).length;

    const criticalCount = alerts.filter(

        (alert) => alert.type === "danger"

    ).length;

    //-----------------------------------------
    // FILTERS
    //-----------------------------------------

    const filteredAlerts = useMemo(() => {

        if (activeFilter === "unread") {

            return alerts.filter(

                (alert) => !alert.read

            );

        }

        if (activeFilter === "all") {

            return alerts;

        }

        return alerts.filter(

            (alert) => alert.type === activeFilter

        );

    }, [alerts, activeFilter]);

    

    //-----------------------------------------
    // ICONS
    //-----------------------------------------

    const getIcon = (type) => {

        if (type === "danger")

            return <FaExclamationTriangle />;

        if (type === "warning")

            return <FaBell />;

        if (type === "success")

            return <FaCheckCircle />;

        return <FaInfoCircle />;

    };
        //-----------------------------------------
    // MARK ALERT AS READ
    //-----------------------------------------

    const markAsRead = async (id) => {

        try {

            const token = localStorage.getItem("access");

            await axios.put(

                `${API_URL}/alerts/${id}/`,

                {
                    read: true
                },

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }

            );

            setAlerts((currentAlerts) =>
                currentAlerts.map((alert) =>
                    alert.id === id
                        ? { ...alert, read: true }
                        : alert
                )
            );

        }

        catch (err) {

            console.error(err);

        }

    };

    //-----------------------------------------
    // DELETE READ ALERTS
    //-----------------------------------------

    const clearReadAlerts = async () => {

        const token = localStorage.getItem("access");

        const readAlerts = alerts.filter(

            (alert) => alert.read

        );

        try {

            for (const alert of readAlerts) {

                await axios.delete(

                    `${API_URL}/alerts/${alert.id}/`,

                    {

                        headers: {

                            Authorization: `Bearer ${token}`

                        }

                    }

                );

            }

            fetchAlerts();

        }

        catch (err) {

            console.error(err);

        }

    };

    //-----------------------------------------
    // LOADING
    //-----------------------------------------

    if (loading) {

        return (

            <div className="loading-screen">

                <FaWater className="loading-icon" />

                <h2>Loading Notifications...</h2>

            </div>

        );

    }

    //-----------------------------------------
    // ERROR
    //-----------------------------------------

    if (error) {

        return (

            <div className="loading-screen">

                <FaExclamationTriangle />

                <h2>{error}</h2>

            </div>

        );

    }

    //-----------------------------------------
    // UI
    //-----------------------------------------

    return (

        <div className="dashboard">

            <Sidebar isOpen={sidebarOpen} />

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

                <main className="dashboard-body">

                    <section className="resident-alerts-page">

                        <div className="resident-alerts-hero">

                            <div>

                                <span className="alerts-kicker">

                                    Alerts and Notifications

                                </span>

                                <h1>Resident Alerts</h1>

                                <p>

                                    Stay updated on water quality,

                                    unsafe water notifications,

                                    and system information.

                                </p>

                            </div>

                            <div className="alerts-hero-card">

                                <span>

                                    <FaBell />

                                    Unread Alerts

                                </span>

                                <strong>

                                    {unreadCount}

                                </strong>

                                <p>

                                    {criticalCount} critical alert(s).

                                </p>

                            </div>

                        </div>

                        <div className="alerts-summary-grid">

                            <article className="alerts-summary-card danger">

                                <FaExclamationTriangle />

                                <span>Critical</span>

                                <strong>

                                    {criticalCount}

                                </strong>

                            </article>

                            <article className="alerts-summary-card warning">

                                <FaBell />

                                <span>Unread</span>

                                <strong>

                                    {unreadCount}

                                </strong>

                            </article>

                            <article className="alerts-summary-card success">

                                <FaWater />

                                <span>Total Alerts</span>

                                <strong>

                                    {alerts.length}

                                </strong>

                            </article>

                        </div>

                        <section className="resident-alerts-panel">

                            <div className="alerts-panel-header">

                                <div>

                                    <h2>Notifications</h2>

                                    <p>

                                        Latest notifications from the monitoring system.

                                    </p>

                                </div>

                                <button

                                    type="button"

                                    onClick={clearReadAlerts}

                                    disabled={

                                        !alerts.some(

                                            (alert) => alert.read

                                        )

                                    }

                                >

                                    <FaTrash />

                                    Clear Read

                                </button>

                            </div>

                            <div className="alerts-filter-row">

                                <span>

                                    <FaFilter />

                                    Filter

                                </span>

                                <div>

                                    {filters.map((filter) => (

                                        <button

                                            key={filter.value}

                                            type="button"

                                            className={

                                                activeFilter === filter.value

                                                    ? "active"

                                                    : ""

                                            }

                                            onClick={() =>

                                                setActiveFilter(filter.value)

                                            }

                                        >

                                            {filter.label}

                                        </button>

                                    ))}

                                </div>

                            </div>
                                <div className="resident-alerts-list">

                                {filteredAlerts.length > 0 ? (

                                    filteredAlerts.map((alert) => (

                                        <article
                                            key={alert.id}
                                            className={`resident-alert-item ${alert.type} ${alert.read ? "read" : ""}`}
                                        >

                                            <div className="resident-alert-icon">

                                                {getIcon(alert.type)}

                                            </div>

                                            <div className="resident-alert-content">

                                                <div className="resident-alert-title">

                                                    <h3>{alert.title}</h3>

                                                    {!alert.read && (

                                                        <span>New</span>

                                                    )}

                                                </div>

                                                <p>

                                                    {alert.message}

                                                </p>

                                                <div className="resident-alert-meta">

                                                    <span>

                                                        {alert.source}

                                                    </span>

                                                    <span>

                                                        {alert.time}

                                                    </span>

                                                </div>

                                            </div>

                                            <button

                                                type="button"

                                                disabled={alert.read}

                                                onClick={() =>

                                                    markAsRead(alert.id)

                                                }

                                            >

                                                {alert.read

                                                    ? "Read"

                                                    : "Mark Read"}

                                            </button>

                                        </article>

                                    ))

                                ) : (

                                    <div className="alerts-empty-state">

                                        <FaCheckCircle />

                                        <h3>

                                            No Notifications

                                        </h3>

                                        <p>

                                            There are currently no alerts.

                                        </p>

                                    </div>

                                )}

                            </div>

                        </section>

                    </section>

                </main>

            </div>

        </div>

    );

}