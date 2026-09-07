import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
    FaCheckCircle,
    FaChevronLeft,
    FaChevronRight,
    FaClock,
    FaSyncAlt,
    FaThermometerHalf,
    FaTint,
    FaWater
} from "react-icons/fa";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import "../../css/LiveReadings.css";

export default function LiveReadings() {

    const [sidebarOpen, setSidebarOpen] = useState(true);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);

    const [searchTerm, setSearchTerm] = useState("");

    const [statusFilter, setStatusFilter] = useState("All");

    const readingsPerPage = 5;

    const [recentReadings, setRecentReadings] = useState([]);

    const [summary, setSummary] = useState({
        ph: "--",
        tds: "--",
        turbidity: "--",
        status: "Loading..."
    });

    const fetchReadings = async () => {

        try {

            setError("");

            const token = localStorage.getItem("access");

            const headers = { Authorization: `Bearer ${token}` };

            const [readingsResponse, classificationsResponse] = await Promise.all([
                axios.get("http://127.0.0.1:8000/water_quality/readings/", { headers }),
                axios.get("http://127.0.0.1:8000/water_quality/classifications/", { headers })
            ]);

            const data = Array.isArray(readingsResponse.data)
                ? readingsResponse.data
                : readingsResponse.data.results || [];
            // Debug: inspect the raw readings payload in browser console
            console.debug("Live readings sample:", data[0] || null, readingsResponse.data);
            const classifications = Array.isArray(classificationsResponse.data)
                ? classificationsResponse.data
                : classificationsResponse.data.results || [];
            const statusByReading = new Map(
                classifications.map((classification) => [
                    classification.reading,
                    classification.status
                ])
            );
            const normalizeSource = (reading) => {
                if (!reading) return "Unknown";
                return (
                    reading.well?.name ||
                    reading.well_name ||
                    reading.source ||
                    reading.water_source ||
                    reading.location ||
                    (typeof reading.well === "number" ? `Well ${reading.well}` : null) ||
                    "Unknown"
                );
            };

            const readingsWithStatus = data
                .map((reading) => ({
                    ...reading,
                    status: statusByReading.get(reading.id) || "Unknown",
                    source: normalizeSource(reading)
                }))
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            setRecentReadings(readingsWithStatus);
            setCurrentPage(1);

            if (readingsWithStatus.length > 0) {

                const latest = readingsWithStatus[0];

                setSummary({

                    ph: latest.ph,

                    tds: latest.tds,

                    turbidity: latest.turbidity,

                    status:
                        latest.status ||
                        "Unknown"

                });

            }

        } catch (err) {

            console.error(err);

            setError("Unable to load live sensor readings.");

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        fetchReadings();

        const interval = setInterval(fetchReadings, 5000);

        return () => clearInterval(interval);

    }, []);

    const formatMetric = (value, unit = "") =>
        value === "--" ? "--" : `${value}${unit}`;

    const readings = [

        {
            label: "pH Level",
            value: formatMetric(summary.ph),
            status: summary.status,
            detail: "Safe range 6.5 - 8.5",
            icon: <FaTint />,
            tone: "blue"
        },

        {
            label: "TDS",
            value: formatMetric(summary.tds, " ppm"),
            status: summary.status,
            detail: "Below 500 ppm",
            icon: <FaWater />,
            tone: "green"
        },

        {
            label: "Turbidity",
            value: formatMetric(summary.turbidity, " NTU"),
            status: summary.status,
            detail: "Water clarity",
            icon: <FaCheckCircle />,
            tone: "cyan"
        },

    ];

    const filteredReadings = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

            return recentReadings.filter((reading) => {
            const status = String(reading.status || "Unknown");
            const matchesStatus = statusFilter === "All" || status === statusFilter;
            const matchesSearch = !query || [
                reading.source,
                reading.ph,
                reading.tds,
                reading.turbidity,
                status,
                reading.timestamp
            ].some((value) => String(value || "").toLowerCase().includes(query));

            return matchesStatus && matchesSearch;
        });
    }, [recentReadings, searchTerm, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(
        filteredReadings.length / readingsPerPage
    ));

    const startIndex =
        (currentPage - 1) * readingsPerPage;

    const visibleReadings =
        filteredReadings.slice(
            startIndex,
            startIndex + readingsPerPage
        );

    const goToPage = (page) => {

        const nextPage = Math.min(
            Math.max(page, 1),
            totalPages
        );

        setCurrentPage(nextPage);

    };

    const updateSearch = (event) => {
        setSearchTerm(event.target.value);
        setCurrentPage(1);
    };

    const updateStatusFilter = (event) => {
        setStatusFilter(event.target.value);
        setCurrentPage(1);
    };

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

            <main className="dashboard-body">

                <section className="live-readings-page">

                    <div className="live-hero">

                        <div>

                            <span className="live-kicker">
                                Live monitoring
                            </span>

                            <h1>
                                Live Readings
                            </h1>

                            <p>
                                Real-time water quality values from your connected sensors.
                            </p>

                        </div>

                        <div className="live-status-card">

                            <span>

                                <FaClock />

                                Last Updated

                            </span>

                            <strong>

                                {summary.status}

                            </strong>

                            <p>

                                Sensor data refreshes automatically every 5 seconds.

                            </p>

                        </div>

                    </div>

                    {loading && (

                        <div className="loading-box">

                            Loading sensor readings...

                        </div>

                    )}

                    {error && (

                        <div className="error-box">

                            {error}

                        </div>

                    )}

                    <div className="live-reading-grid">

                        {readings.map((item) => (

                            <article
                                key={item.label}
                                className={`live-reading-card ${item.tone}`}
                            >

                                <div className="reading-icon">

                                    {item.icon}

                                </div>

                                <div>

                                    <span>

                                        {item.label}

                                    </span>

                                    <strong>

                                        {item.value}

                                    </strong>

                                    <p>

                                        {item.detail}

                                    </p>

                                </div>

                                <small
                                    className={String(item.status || "unknown").toLowerCase()}
                                >

                                    {item.status}

                                </small>

                            </article>

                        ))}

                    </div>

                    <section className="live-panel">

                        <div className="panel-header">

                            <div>

                                <h2>

                                    Recent Sensor Readings

                                </h2>

                                <p>

                                    Latest readings received from ESP32 sensors.

                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={fetchReadings}
                            >

                                <FaSyncAlt />

                                Refresh

                            </button>

                        </div>

                        <div className="readings-table">

                            <div className="table-tools">
                                <input
                                    type="search"
                                    value={searchTerm}
                                    onChange={updateSearch}
                                    placeholder="Search source, value, or status"
                                    aria-label="Search sensor readings"
                                />

                                <select
                                    value={statusFilter}
                                    onChange={updateStatusFilter}
                                    aria-label="Filter readings by status"
                                >
                                    <option value="All">All statuses</option>
                                    <option value="Safe">Safe</option>
                                    <option value="Unsafe">Unsafe</option>
                                    <option value="Unknown">Unknown</option>
                                </select>
                            </div>

                            <div className="table-row table-head">

                                <span>Time</span>

                                <span>Source</span>

                                <span>pH</span>

                                <span>TDS</span>

                                <span>Turbidity</span>
                                
                                <span>Status</span>

                            </div>

                               {visibleReadings.length > 0 ? (

                                visibleReadings.map((reading) => (

                                    <div
                                        className="table-row"
                                        key={reading.id}
                                    >

                                        <span>

                                            {new Date(
                                                reading.timestamp
                                            ).toLocaleString()}

                                        </span>

                                        <span>

                                            {reading.source || "Unknown"}

                                        </span>

                                        <span>

                                            {reading.ph}

                                        </span>

                                        <span>

                                            {reading.tds}

                                        </span>

                                        <span>

                                            {reading.turbidity}

                                        </span>


                                        <span>

                                            <span
                                                className={`status-badge ${
                                                    (
                                                        reading.status
                                                    ) === "Safe"
                                                        ? "safe"
                                                        : "unsafe"
                                                }`}
                                            >

                                                {reading.status ||
                                                    "Unknown"}

                                            </span>

                                        </span>

                                    </div>

                                ))

                            ) : (

                                <div className="empty-table">

                                    No sensor readings match your search or filter.

                                </div>

                            )}

                        </div>

                        {filteredReadings.length > 0 && (

                            <div className="readings-pagination">

                                <span>
                                    Showing {startIndex + 1}–{Math.min(startIndex + readingsPerPage, filteredReadings.length)} of {filteredReadings.length}
                                </span>

                                <div className="pagination-controls">

                                <button
                                    onClick={() =>
                                        goToPage(currentPage - 1)
                                    }
                                    disabled={currentPage === 1}
                                >

                                    <FaChevronLeft />

                                </button>

                                {Array.from({ length: totalPages }, (_, index) => {
                                    const page = index + 1;

                                    return (
                                        <button
                                            key={page}
                                            type="button"
                                            className={currentPage === page ? "active" : ""}
                                            onClick={() => goToPage(page)}
                                            aria-label={`Go to page ${page}`}
                                        >
                                            {page}
                                        </button>
                                    );
                                })}

                                <button
                                    onClick={() =>
                                        goToPage(currentPage + 1)
                                    }
                                    disabled={
                                        currentPage === totalPages
                                    }
                                >

                                    <FaChevronRight />

                                </button>

                                </div>

                            </div>

                        )}

                    </section>

                </section>

            </main>

        </div>

    </div>

);
}
