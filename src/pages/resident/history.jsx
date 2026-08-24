import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
    FaCalendarAlt,
    FaCheckCircle,
    FaDownload,
    FaExclamationTriangle,
    FaFilter,
    FaHistory,
    FaTint,
    FaWater
} from "react-icons/fa";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

import "../../css/History.css";

export default function WaterHistory() {

    const API_URL = "http://127.0.0.1:8000/water_quality";

    const [sidebarOpen, setSidebarOpen] = useState(true);

    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);

    const itemsPerPage = 5;

    const fetchHistory = async () => {

        try {

            const token = localStorage.getItem("access");

            const response = await axios.get(

                `${API_URL}/readings/`,

                {

                    headers: {

                        Authorization: `Bearer ${token}`

                    }

                }

            );

            const formatted = response.data.map(reading => ({

                id: reading.id,

                date: new Date(reading.timestamp).toLocaleDateString(),

                time: new Date(reading.timestamp).toLocaleTimeString(),

                source: reading.well_name,

                ph: reading.ph,

                tds: `${reading.tds} ppm`,

                turbidity: `${reading.turbidity} NTU`,

                status: reading.classification

            }));

            setHistory(formatted);

            setError("");

        }

        catch (err) {

            console.error(err);

            setError("Failed to load history.");

        }

        finally {

            setLoading(false);

        }

    };

    const totalPages = useMemo(
        () => Math.max(1, Math.ceil(history.length / itemsPerPage)),
        [history.length]
    );

    const pagedHistory = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return history.slice(start, start + itemsPerPage);
    }, [history, currentPage]);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    useEffect(() => {

        fetchHistory();

        const interval = setInterval(fetchHistory, 5000);

        return () => clearInterval(interval);

    }, []);

            //-----------------------------------------
        // LOADING
        //-----------------------------------------

        if (loading) {

            return (

                <div className="loading-screen">

                    <FaWater className="loading-icon" />

                    <h2>Loading Water History...</h2>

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

                        <section className="history-page">

                            <div className="history-hero">

                                <div>

                                    <span className="history-kicker">

                                        Water quality history

                                    </span>

                                    <h1>

                                        Reading History

                                    </h1>

                                    <p>

                                        Review previous water quality readings and quickly identify changes over time.

                                    </p>

                                </div>

                                <div className="history-hero-card">

                                    <span>

                                        <FaCalendarAlt /> Latest record

                                    </span>

                                    <strong>

                                        {history.length > 0 ? history[0].date : "--"}

                                    </strong>

                                    <p>

                                        {history.length > 0 ? history[0].source : "No readings"}

                                    </p>

                                </div>

                            </div>

                            {(() => {
                                const historyStats = [
                                    {
                                        label: "Total Readings",
                                        value: history.length,
                                        detail: "Database",
                                        icon: <FaHistory />,
                                        tone: "blue"
                                    },
                                    {
                                        label: "Safe Readings",
                                        value: history.filter(h => h.status === "Safe").length,
                                        detail: "Water Safe",
                                        icon: <FaCheckCircle />,
                                        tone: "green"
                                    },
                                    {
                                        label: "Alerts",
                                        value: history.filter(h => h.status === "Unsafe").length,
                                        detail: "Unsafe Water",
                                        icon: <FaExclamationTriangle />,
                                        tone: "orange"
                                    }
                                ];
                                return (
                                    <div className="history-stat-grid">
                                        {historyStats.map((stat, index) => (
                                            <div key={index} className={`history-stat-card ${stat.tone}`}>
                                                <div className="stat-icon">{stat.icon}</div>
                                                <div className="stat-content">
                                                    <span className="stat-label">{stat.label}</span>
                                                    <strong className="stat-value">{stat.value}</strong>
                                                    <small className="stat-detail">{stat.detail}</small>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}

                            <section className="history-panel">

                                <div className="history-panel-header">

                                    <div>

                                        <h2>

                                            Past Readings

                                        </h2>

                                        <p>

                                            All recorded readings from monitored water sources.

                                        </p>

                                    </div>

                                    <div className="history-actions">

                                        <button type="button">

                                            <FaFilter />

                                            Filter

                                        </button>

                                        <button type="button">

                                            <FaDownload />

                                            Export

                                        </button>

                                    </div>

                                </div>

                                <div className="history-table">

                                    <div className="history-row history-head">

                                        <span>Date</span>

                                        <span>Source</span>

                                        <span>pH</span>

                                        <span>TDS</span>

                                        <span>Turbidity</span>

                                        <span>Status</span>

                                    </div>

                                    {pagedHistory.length > 0 ? (

                                        pagedHistory.map((item) => (

                                            <div
                                                className="history-row"
                                                key={`${item.date}-${item.time}-${item.source}`}
                                            >

                                                <span>

                                                    <strong>

                                                        {item.date}

                                                    </strong>

                                                    <small>

                                                        {item.time}

                                                    </small>

                                                </span>

                                                <span className="history-source">

                                                    <FaTint />

                                                    {item.source}

                                                </span>

                                                <span>

                                                    {item.ph}

                                                </span>

                                                <span>

                                                    {item.tds}

                                                </span>

                                                <span>

                                                    {item.turbidity}

                                                </span>

                                                <span
                                                    className={`history-status ${item.status.toLowerCase()}`}
                                                >

                                                    {item.status}

                                                </span>

                                            </div>

                                        ))

                                    ) : (

                                        <div className="alerts-empty-state">

                                            <FaHistory />

                                            <h3>

                                                No Readings Found

                                            </h3>

                                            <p>

                                                Sensor readings will appear here automatically.

                                            </p>

                                        </div>

                                    )}

                                </div>

                                <div className="history-pagination">
                                    <button
                                        type="button"
                                        className="pagination-button"
                                        disabled={currentPage === 1}
                                        onClick={() => handlePageChange(currentPage - 1)}
                                    >
                                        Previous
                                    </button>

                                    <div className="pagination-pages">
                                        {Array.from({ length: totalPages }, (_, index) => {
                                            const page = index + 1;
                                            return (
                                                <button
                                                    key={page}
                                                    type="button"
                                                    className={`pagination-button page-number ${currentPage === page ? "active" : ""}`}
                                                    onClick={() => handlePageChange(page)}
                                                >
                                                    {page}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <button
                                        type="button"
                                        className="pagination-button"
                                        disabled={currentPage === totalPages}
                                        onClick={() => handlePageChange(currentPage + 1)}
                                    >
                                        Next
                                    </button>
                                </div>
                            </section>

                            <section className="history-tip">
                                <FaWater />
                                <p>
                                    Water quality history is updated automatically every
                                    5 seconds from the Django server. Residents can
                                    monitor changes in pH, TDS and Turbidity over time.
                                </p>
                            </section>

                        </section>

                    </main>

                </div>

            </div>

        );

    }

