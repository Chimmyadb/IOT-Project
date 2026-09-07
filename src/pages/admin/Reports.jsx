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
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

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

      const list = Array.isArray(data) ? data : data.results || [];

      const normalized = list.map((r) => ({
        ...r,
        title:
          r.title ||
          r.name ||
          r.report_name ||
          r.file_name ||
          r.filename ||
          (r.document && r.document.name) ||
          null,
        date:
          r.date ||
          r.created_at ||
          r.created ||
          r.timestamp ||
          r.date_created ||
          null,
        status: r.status || r.status_display || r.state || r.report_status || null,
      }));

      setReports(normalized);
    } catch (err) {
      console.error("Error fetching reports:", err);
      setError(
        "Failed to load reports from the server. Please make sure Django is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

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

      const clientNormalized = {
        ...newReport,
        title:
          data.title ||
          newReport.title ||
          newReport.name ||
          newReport.report_name ||
          null,
        type: data.type || newReport.type || newReport.report_type || null,
        date:
          newReport.date ||
          newReport.created_at ||
          newReport.created ||
          newReport.timestamp ||
          new Date().toISOString(),
        status: newReport.status || newReport.status_display || "Generated",
      };

      setReports((prev) => [...prev, clientNormalized]);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error generating report:", err);
      alert("Failed to generate report. Please check the Django server.");
    }
  };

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

      setReports((prev) => prev.filter((report) => report.id !== id));
    } catch (err) {
      console.error("Delete report error:", err);
      alert("Failed to delete report.");
    }
  };

  const downloadReport = async (report) => {
    try {
      const token = localStorage.getItem("access");

      if (!token) {
        alert("Please login first.");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const urlCandidates = [
        report && (report.file || report.file_url || report.url || report.report_file),
        report &&
          (report.document && (report.document.url || report.document.file)),
      ].flat().filter(Boolean);

      if (urlCandidates.length > 0) {
        const fileUrl = urlCandidates[0];
        const response = await fetch(fileUrl, { headers });

        if (!response.ok) {
          throw new Error(`Failed to download file: ${response.status}`);
        }

        const blob = await response.blob();
        const filename = (fileUrl.split("/").pop() || "report.pdf").split("?")[0];
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        return;
      }

      const genUrl =
        report && report.id
          ? `http://127.0.0.1:8000/water_quality/generate-report/?report_id=${report.id}`
          : `http://127.0.0.1:8000/water_quality/generate-report/`;

      const response = await fetch(genUrl, {
        method: "GET",
        headers,
      });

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
      alert("Failed to download PDF report. Please check the Django server.");
    }
  };

  const totalReports = Array.isArray(reports) ? reports.length : 0;

  const extractTypeString = (report) => {
    if (!report) return "";

    const parts = [];

    if (report.type) {
      if (typeof report.type === "string") parts.push(report.type);
      else if (typeof report.type === "object") {
        parts.push(
          report.type.name ||
            report.type.type ||
            report.type.label ||
            report.type.value ||
            ""
        );
      }
    }

    if (report.report_type) parts.push(report.report_type);
    if (report.status) parts.push(report.status);
    if (report.title) parts.push(report.title);
    if (report.description) parts.push(report.description);

    try {
      parts.push(JSON.stringify(report));
    } catch (e) {
      // ignore circular
    }

    return parts.filter(Boolean).join(" ").toLowerCase();
  };

  const monthlyReports = reports.filter((report) => {
    const t = extractTypeString(report);
    return t.includes("month");
  }).length;

  const weeklyReports = reports.filter((report) => {
    const t = extractTypeString(report);
    return t.includes("week");
  }).length;

  const dailyReports = reports.filter((report) => {
    const t = extractTypeString(report);
    return t.includes("day");
  }).length;

  if (!loading) {
    console.log("Report counts:", {
      totalReports,
      monthlyReports,
      weeklyReports,
      dailyReports,
    });

    reports.slice(0, 10).forEach((r, idx) => {
      console.log(`report[${idx}] id=${r.id}`, extractTypeString(r));
    });
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isOpen={isSidebarOpen} />

      <div className={`flex-1 flex flex-col ${isSidebarOpen ? "main-with-sidebar" : ""}`}>
        <Navbar
          toggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          sidebarOpen={isSidebarOpen}
        />

        <div className="flex-1 overflow-y-auto p-3 md:p-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
            <div className="flex items-center gap-3">
              <FaFilePdf className="text-cyan-600 text-3xl" />
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <FaPlus />
              Generate
            </button>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 flex items-center gap-3">
              <FaExclamationCircle />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-3 rounded-lg shadow">
              <p className="text-gray-500">Total Reports</p>
              <h2 className="text-2xl font-bold text-cyan-600">
                {loading ? <FaSpinner className="animate-spin" /> : totalReports}
              </h2>
            </div>

            <div className="bg-white p-3 rounded-lg shadow">
              <p className="text-gray-500">Monthly Reports</p>
              <h2 className="text-2xl font-bold text-blue-600">
                {loading ? <FaSpinner className="animate-spin" /> : monthlyReports}
              </h2>
            </div>

            <div className="bg-white p-3 rounded-lg shadow">
              <p className="text-gray-500">Weekly Reports</p>
              <h2 className="text-2xl font-bold text-green-600">
                {loading ? <FaSpinner className="animate-spin" /> : weeklyReports}
              </h2>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                <FaSpinner className="text-3xl animate-spin mb-3 text-cyan-600" />
                <p>Loading reports...</p>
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

      <GenerateReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onGenerate={generateReport}
      />
    </div>
  );
}
