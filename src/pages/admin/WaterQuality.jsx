import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  FaSearch,
  FaSyncAlt,
  FaExclamationTriangle,
  FaCheckCircle,
  FaClock,
  FaWater,
} from "react-icons/fa";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";

import "../../css/WaterQuality.css";

export default function WaterQuality() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [readings, setReadings] = useState([]);

  const [search, setSearch] = useState("");

  const [filterStatus, setFilterStatus] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [lastUpdated, setLastUpdated] = useState(null);

  const rowsPerPage = 5;

  // =========================================================
  // GET JWT TOKEN
  // =========================================================

  const getAccessToken = () => {
    return (
      localStorage.getItem("access") ||
      localStorage.getItem("access_token") ||
      localStorage.getItem("token")
    );
  };

  // =========================================================
  // FETCH REAL READINGS FROM DJANGO
  // =========================================================

  const fetchReadings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getAccessToken();

      if (!token) {
        setError("You are not logged in. Please login again.");
        setLoading(false);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const [response, classificationsResponse] = await Promise.all([
        axios.get("http://127.0.0.1:8000/water_quality/readings/", { headers }),
        axios.get("http://127.0.0.1:8000/water_quality/classifications/", { headers }),
      ]);

      // Django may return either:
      // [...]
      // OR
      // { results: [...] }

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      const classifications = Array.isArray(classificationsResponse.data)
        ? classificationsResponse.data
        : classificationsResponse.data.results || [];
      const statusByReading = new Map(
        classifications.map((classification) => [
          classification.reading,
          classification.status,
        ])
      );

      setReadings(
        data.map((reading) => ({
          ...reading,
          status: statusByReading.get(reading.id) || "Unknown",
        }))
      );

      setLastUpdated(new Date());

    } catch (err) {
      console.error("Failed to fetch water readings:", err);

      if (err.response?.status === 401) {
        setError(
          "Your session has expired. Please login again."
        );
      } else if (err.response?.status === 403) {
        setError(
          "You do not have permission to view water readings."
        );
      } else {
        setError(
          err.response?.data?.detail ||
          err.response?.data?.error ||
          "Failed to load water quality readings."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // LOAD DATA WHEN PAGE OPENS
  // =========================================================

  useEffect(() => {
    fetchReadings();
  }, []);

  // =========================================================
  // AUTOMATIC REFRESH
  // =========================================================

  useEffect(() => {
    const interval = setInterval(() => {
      fetchReadings();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // =========================================================
  // GET STATUS
  // =========================================================

  const getStatus = (reading) => {
    /*
      We first check classification.status because
      Django AI classification should provide the real status.

      We also support reading.status in case your serializer
      returns status directly.
    */

    return (
      reading.status ||
      "Unknown"
    );
  };

  // =========================================================
  // SEARCH + FILTER
  // =========================================================

  const filteredReadings = useMemo(() => {
    let result = [...readings];

    // FILTER BY STATUS
    if (filterStatus !== "All") {
      result = result.filter((reading) => {
        const status = getStatus(reading);

        return (
          status.toLowerCase() ===
          filterStatus.toLowerCase()
        );
      });
    }

    // SEARCH
    if (search.trim() !== "") {
      const keyword = search.toLowerCase().trim();

      result = result.filter((reading) => {
        const status = getStatus(reading).toLowerCase();

        const wellName =
          reading.well?.name?.toLowerCase() || "";

        const ph = String(reading.ph || "");

        const tds = String(reading.tds || "");

        const turbidity = String(
          reading.turbidity || ""
        );

        const temperature = String(
          reading.temperature || ""
        );

        return (
          status.includes(keyword) ||
          wellName.includes(keyword) ||
          ph.includes(keyword) ||
          tds.includes(keyword) ||
          turbidity.includes(keyword) ||
          temperature.includes(keyword)
        );
      });
    }

    return result;
  }, [readings, search, filterStatus]);

  // =========================================================
  // SUMMARY
  // =========================================================

  const safeCount = readings.filter(
    (reading) =>
      getStatus(reading).toLowerCase() === "safe"
  ).length;

  const unsafeCount = readings.filter(
    (reading) =>
      getStatus(reading).toLowerCase() === "unsafe"
  ).length;

  const warningCount = readings.filter(
    (reading) =>
      getStatus(reading).toLowerCase() === "warning"
  ).length;

  // =========================================================
  // PAGINATION
  // =========================================================

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredReadings.length / rowsPerPage
    )
  );

  const indexOfLastRow =
    currentPage * rowsPerPage;

  const indexOfFirstRow =
    indexOfLastRow - rowsPerPage;

  const currentRows = filteredReadings.slice(
    indexOfFirstRow,
    indexOfLastRow
  );

  // =========================================================
  // RESET PAGE WHEN FILTER/SEARCH CHANGES
  // =========================================================

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus]);

  // =========================================================
  // NEXT PAGE
  // =========================================================

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // =========================================================
  // PREVIOUS PAGE
  // =========================================================

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // =========================================================
  // GO TO PAGE
  // =========================================================

  const goToPage = (page) => {
    setCurrentPage(page);
  };

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (timestamp) => {
    if (!timestamp) {
      return "Unknown";
    }

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return timestamp;
    }

    return date.toLocaleString();
  };

  // =========================================================
  // STATUS CLASS
  // =========================================================

  const getStatusClass = (status) => {
    const normalized =
      status?.toLowerCase();

    if (normalized === "safe") {
      return "safe";
    }

    if (normalized === "unsafe") {
      return "unsafe";
    }

    if (normalized === "warning") {
      return "warning";
    }

    return "unknown";
  };

  // =========================================================
  // STATUS ICON
  // =========================================================

  const getStatusIcon = (status) => {
    const normalized =
      status?.toLowerCase();

    if (normalized === "safe") {
      return <FaCheckCircle />;
    }

    if (normalized === "unsafe") {
      return <FaExclamationTriangle />;
    }

    if (normalized === "warning") {
      return <FaClock />;
    }

    return <FaWater />;
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="flex min-h-screen bg-cyan-50">

      {/* SIDEBAR */}

      <Sidebar
        isOpen={isSidebarOpen}
      />

      {/* MAIN CONTENT */}

      <div className="flex-1 min-w-0">

        {/* NAVBAR */}

        <Navbar
          toggleSidebar={() =>
            setIsSidebarOpen(!isSidebarOpen)
          }
          sidebarOpen={isSidebarOpen}
        />

        <div className="water-container">

          {/* PAGE HEADER */}

          <div className="water-header">

            <div>

              <span className="water-kicker">
                Live Monitoring
              </span>

              <h1 className="page-title">
                Water Quality
              </h1>

              <p className="page-description">
                Monitor real-time water quality readings
                received from connected sensors.
              </p>

            </div>

            <button
              type="button"
              className="refresh-button"
              onClick={fetchReadings}
              disabled={loading}
            >

              <FaSyncAlt
                className={
                  loading
                    ? "spin"
                    : ""
                }
              />

              {loading
                ? "Refreshing..."
                : "Refresh"}

            </button>

          </div>

          {/* SUMMARY CARDS */}

          <div className="water-summary-grid">

            <div className="water-summary-card">

              <div className="summary-icon total">
                <FaWater />
              </div>

              <div>
                <span>Total Readings</span>

                <strong>
                  {readings.length}
                </strong>
              </div>

            </div>

            <div className="water-summary-card">

              <div className="summary-icon safe">
                <FaCheckCircle />
              </div>

              <div>
                <span>Safe</span>

                <strong>
                  {safeCount}
                </strong>
              </div>

            </div>

            <div className="water-summary-card">

              <div className="summary-icon warning">
                <FaClock />
              </div>

              <div>
                <span>Warning</span>

                <strong>
                  {warningCount}
                </strong>
              </div>

            </div>

            <div className="water-summary-card">

              <div className="summary-icon unsafe">
                <FaExclamationTriangle />
              </div>

              <div>
                <span>Unsafe</span>

                <strong>
                  {unsafeCount}
                </strong>
              </div>

            </div>

          </div>

          {/* ERROR */}

          {error && (

            <div className="water-error">

              <FaExclamationTriangle />

              <span>
                {error}
              </span>

            </div>

          )}

          {/* TABLE CARD */}

          <div className="table-card">

            {/* TABLE HEADER */}

            <div className="table-card-header">

              <div>

                <h2>
                  Water Quality Readings
                </h2>

                <p>
                  Real sensor data from the Django backend.
                </p>

              </div>

              <div className="last-updated">

                <FaClock />

                <span>
                  {lastUpdated
                    ? `Updated ${lastUpdated.toLocaleTimeString()}`
                    : "Not updated yet"}
                </span>

              </div>

            </div>

            {/* SEARCH + FILTER */}

            <div className="water-controls">

              <div className="search-box">

                <FaSearch />

                <input
                  type="text"
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Search readings..."
                />

              </div>

              <div className="filter-buttons">

                {[
                  "All",
                  "Safe",
                  "Warning",
                  "Unsafe",
                ].map((status) => (

                  <button
                    key={status}
                    type="button"
                    className={
                      filterStatus === status
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      setFilterStatus(status)
                    }
                  >
                    {status}
                  </button>

                ))}

              </div>

            </div>

            {/* LOADING */}

            {loading && readings.length === 0 ? (

              <div className="water-loading">

                <FaSyncAlt className="spin" />

                <p>
                  Loading real sensor readings...
                </p>

              </div>

            ) : (

              <>

                {/* TABLE */}

                <div className="table-responsive">

                  <table className="water-table">

                    <thead>

                      <tr>

                        <th>#</th>

                        <th>Source</th>

                        <th>pH</th>

                        <th>TDS</th>

                        <th>Turbidity</th>

                        <th>Temperature</th>

                        <th>Date & Time</th>

                        <th>Status</th>

                      </tr>

                    </thead>

                    <tbody>

                      {currentRows.length > 0 ? (

                        currentRows.map(
                          (item, index) => {

                            const status =
                              getStatus(item);

                            return (

                              <tr
                                key={
                                  item.id ||
                                  `${item.timestamp}-${index}`
                                }
                              >

                                <td>

                                  {indexOfFirstRow +
                                    index +
                                    1}

                                </td>

                                <td>

                                  <strong>

                                    {item.well?.name ||
                                      item.well_name ||
                                      "Unknown Source"}

                                  </strong>

                                </td>

                                <td>

                                  {item.ph ??
                                    "—"}

                                </td>

                                <td>

                                  {item.tds ??
                                    "—"}

                                  {" "}
                                  ppm

                                </td>

                                <td>

                                  {item.turbidity ??
                                    "—"}

                                  {" "}
                                  NTU

                                </td>

                                <td>

                                  {item.temperature ??
                                    "—"}

                                  {" "}
                                  °C

                                </td>

                                <td>

                                  {formatDate(
                                    item.timestamp
                                  )}

                                </td>

                                <td>

                                  <span
                                    className={`status ${getStatusClass(
                                      status
                                    )}`}
                                  >

                                    {getStatusIcon(
                                      status
                                    )}

                                    {status}

                                  </span>

                                </td>

                              </tr>

                            );
                          }
                        )

                      ) : (

                        <tr>

                          <td
                            colSpan="8"
                            className="empty-row"
                          >

                            <FaWater />

                            <strong>
                              No readings found
                            </strong>

                            <span>
                              No sensor readings match
                              your search or filter.
                            </span>

                          </td>

                        </tr>

                      )}

                    </tbody>

                  </table>

                </div>

                {/* PAGINATION */}

                {filteredReadings.length > 0 && (

                  <div className="pagination">

                    <div className="pagination-left">

                      Showing

                      <strong>
                        {" "}
                        {indexOfFirstRow + 1}
                        {" - "}
                        {Math.min(
                          indexOfLastRow,
                          filteredReadings.length
                        )}
                        {" "}
                      </strong>

                      of

                      <strong>
                        {" "}
                        {filteredReadings.length}
                        {" "}
                      </strong>

                      records

                    </div>

                    <div className="pagination-right">

                      <button
                        className="page-btn"
                        disabled={
                          currentPage === 1
                        }
                        onClick={prevPage}
                      >

                        ❮

                      </button>

                      {[...Array(totalPages)].map(
                        (_, index) => (

                          <button
                            key={index}
                            onClick={() =>
                              goToPage(index + 1)
                            }
                            className={
                              currentPage ===
                              index + 1
                                ? "page-btn active"
                                : "page-btn"
                            }
                          >

                            {index + 1}

                          </button>

                        )
                      )}

                      <button
                        className="page-btn"
                        disabled={
                          currentPage ===
                          totalPages
                        }
                        onClick={nextPage}
                      >

                        ❯

                      </button>

                    </div>

                  </div>

                )}

              </>

            )}

          </div>

        </div>

      </div>

    </div>
  );
}
