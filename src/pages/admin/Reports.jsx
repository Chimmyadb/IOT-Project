import { useEffect, useState } from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import ReportTable from "../../components/ReportTable";
import GenerateReportModal from "../../components/GenerateReport";

import {
  FaPlus,
  FaFilePdf,
  FaSpinner,
  FaExclamationCircle,
} from "react-icons/fa";

export default function Reports() {
  // ================= SIDEBAR =================
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // ================= REPORTS =================
  const [reports, setReports] = useState([]);

  // ================= LOADING =================
  const [loading, setLoading] = useState(true);

  // ================= ERROR =================
  const [error, setError] = useState("");

  // ================= MODAL =================
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ================= GET REPORTS FROM DJANGO =================
  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access");

      if (!token) {
        setError("You are not logged in.");
        return;
      }

      const response = await fetch(
        "http://127.0.0.1:8000/water_quality/reports/",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch reports: ${response.status}`);
      }

      const data = await response.json();

      console.log("Reports from backend:", data);

      setReports(data);
    } catch (err) {
      console.error("Error fetching reports:", err);

      setError(
        "Failed to load reports from the server. Please make sure Django is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // ================= LOAD REPORTS =================
  useEffect(() => {
    fetchReports();
  }, []);

  // ================= GENERATE REPORT =================
  const generateReport = async (data) => {
    try {
      const token = localStorage.getItem("access");

      if (!token) {
        alert("Please login first.");
        return;
      }

      const response = await fetch(
        "http://127.0.0.1:8000/water_quality/reports/",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: data.title,
            type: data.type,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        console.error("Generate report error:", errorData);

        throw new Error("Failed to generate report.");
      }

      const newReport = await response.json();

      console.log("New report:", newReport);

      // Add newly created report to the table
      setReports((prev) => [...prev, newReport]);

      // Close modal
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error generating report:", err);

      alert(
        "Failed to generate report. Please check the Django server."
      );
    }
  };

  // ================= DELETE REPORT =================
  const deleteReport = async (id) => {
    try {
      const token = localStorage.getItem("access");

      if (!token) {
        alert("Please login first.");
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:8000/water_quality/reports/${id}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete report.");
      }

      // Remove from frontend after successful deletion
      setReports((prev) =>
        prev.filter((report) => report.id !== id)
      );
    } catch (err) {
      console.error("Delete report error:", err);

      alert("Failed to delete report.");
    }
  };

  // ================= DOWNLOAD PDF =================
  const downloadReport = async () => {
    try {
      const token = localStorage.getItem("access");

      if (!token) {
        alert("Please login first.");
        return;
      }

      const response = await fetch(
        "http://127.0.0.1:8000/water_quality/generate-report/",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to download report.");
      }

      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = "Water_Quality_Report.pdf";

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);

      alert(
        "Failed to download PDF report. Please check the Django server."
      );
    }
  };

  // ================= STATS =================

  const totalReports = reports.length;

  const monthlyReports = reports.filter(
    (report) =>
      String(report.type || report.status).toLowerCase() ===
      "monthly"
  ).length;

  const dailyReports = reports.filter(
    (report) =>
      String(report.type || report.status).toLowerCase() ===
      "daily"
  ).length;

  return (
    <div className="flex h-screen bg-gray-50">

      {/* ================= SIDEBAR ================= */}

      <Sidebar isOpen={isSidebarOpen} />

      {/* ================= MAIN ================= */}

      <div className="flex-1 flex flex-col">

        {/* ================= NAVBAR ================= */}

        <Navbar
          toggleSidebar={() =>
            setIsSidebarOpen((prev) => !prev)
          }
          sidebarOpen={isSidebarOpen}
        />

        {/* ================= CONTENT ================= */}

        <div className="flex-1 overflow-y-auto p-4 md:p-6">

          {/* ================= HEADER ================= */}

          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">

            <div className="flex items-center gap-3">

              <FaFilePdf className="text-cyan-600 text-3xl" />

              <div>

                <h1 className="text-xl md:text-2xl font-bold text-gray-800">
                  Reports Center
                </h1>

                <p className="text-gray-500 text-sm">
                  Generate and manage water quality reports
                </p>

              </div>

            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <FaPlus />

              Generate
            </button>

          </div>

          {/* ================= ERROR ================= */}

          {error && (

            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 flex items-center gap-3">

              <FaExclamationCircle />

              <span>{error}</span>

            </div>

          )}

          {/* ================= STATS ================= */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

            {/* TOTAL */}

            <div className="bg-white p-4 rounded-lg shadow">

              <p className="text-gray-500">
                Total Reports
              </p>

              <h2 className="text-2xl font-bold text-cyan-600">

                {loading ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  totalReports
                )}

              </h2>

            </div>

            {/* MONTHLY */}

            <div className="bg-white p-4 rounded-lg shadow">

              <p className="text-gray-500">
                Monthly Reports
              </p>

              <h2 className="text-2xl font-bold text-blue-600">

                {loading ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  monthlyReports
                )}

              </h2>

            </div>

            {/* DAILY */}

            <div className="bg-white p-4 rounded-lg shadow">

              <p className="text-gray-500">
                Daily Reports
              </p>

              <h2 className="text-2xl font-bold text-green-600">

                {loading ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  dailyReports
                )}

              </h2>

            </div>

          </div>

          {/* ================= TABLE ================= */}

          <div className="bg-white rounded-xl shadow p-4">

            {loading ? (

              <div className="flex flex-col items-center justify-center py-16 text-gray-500">

                <FaSpinner className="text-3xl animate-spin mb-3 text-cyan-600" />

                <p>
                  Loading reports...
                </p>

              </div>

            ) : reports.length === 0 ? (

              <div className="flex flex-col items-center justify-center py-16 text-gray-500">

                <FaFilePdf className="text-5xl mb-4 text-gray-300" />

                <h3 className="text-lg font-semibold text-gray-700">
                  No reports available
                </h3>

                <p className="text-sm mt-1">
                  Generate your first water quality report.
                </p>

              </div>

            ) : (

              <ReportTable
                reports={reports}
                deleteReport={deleteReport}
                downloadReport={downloadReport}
              />

            )}

          </div>

        </div>

      </div>

      {/* ================= MODAL ================= */}

      <GenerateReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onGenerate={generateReport}
      />

    </div>
  );
}