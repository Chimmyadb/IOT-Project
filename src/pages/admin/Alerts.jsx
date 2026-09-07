import { useEffect, useState } from "react";
import { AlertTriangle, Droplets, Clock, CheckCircle, Mail, Send, Users } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import axios from "axios";

export default function Alerts() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState(null); // Tracking email resend status

  // 1. Fetch alerts kutoka Backend
  const fetchAlerts = async () => {
    try {
      const token = localStorage.getItem("access") || localStorage.getItem("token");

      const response = await axios.get(
        "http://127.0.0.1:8000/water_quality/alerts/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Alerts from backend:", response.data);
      setAlerts(response.data);
    } catch (error) {
      console.error("Failed to fetch alerts:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Kitufe cha kutuma Email Manual (kama admin anataka kuituma tena)
  const handleResendEmail = async (alertId) => {
    setSendingId(alertId);
    try {
      const token = localStorage.getItem("access") || localStorage.getItem("token");
      await axios.post(
        `http://127.0.0.1:8000/water_quality/alerts/${alertId}/send-email/`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Email alert sent successfully to registered residents!");
      fetchAlerts(); // Re-fetch update
    } catch (err) {
      console.error("Failed to trigger email alert:", err);
      const backendMessage =
        err.response?.data?.error ||
        "Failed to send email alert. Please check backend configuration.";
      alert(backendMessage);
    } finally {
      setSendingId(null);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000); // Polling kila sekunde 5
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-cyan-50">
      <Sidebar
        isOpen={isSidebarOpen}
        onNavigate={() => setIsSidebarOpen(false)}
      />

      <div className={`flex-1 ${isSidebarOpen ? "main-with-sidebar" : ""}`}>
        <Navbar
          toggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          sidebarOpen={isSidebarOpen}
        />

        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-sm text-gray-600 mt-1">
                Real-time water contamination alerts & email dispatch status.
              </p>
            </div>
          </div>

          {/* Loading */}
          {loading && alerts.length === 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              Loading emergency alerts...
            </div>
          )}

          {/* Hakuna Alert */}
          {!loading && alerts.length === 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <Droplets className="mx-auto text-cyan-600 w-12 h-12 mb-3" />
              <h2 className="text-xl font-bold text-gray-700">
                No Emergency Alerts Recorded
              </h2>
              <p className="text-gray-500 mt-2">
                All water quality sensors are reporting normal and safe levels.
              </p>
            </div>
          )}

          {/* Orodha ya Alerts */}
          <div className="space-y-4">
            {alerts.map((alertItem) => {
              const isDanger = alertItem.alert_type === "danger" || alertItem.status === "UNSAFE";
              const wellName =
                alertItem.well_name ||
                alertItem.wellName ||
                alertItem.well?.name ||
                alertItem.classification?.reading?.well?.name ||
                "Unknown Well";

              const emailSent = alertItem.email_sent || alertItem.is_notified;

              return (
                <div
                  key={alertItem.id}
                  className={`bg-white rounded-2xl shadow-lg border-l-8 ${
                    isDanger ? "border-red-500" : "border-green-500"
                  } overflow-hidden`}
                >
                  {/* Header ya Alert */}
                  <div
                    className={`p-4 flex justify-between items-center ${
                      isDanger ? "bg-red-50" : "bg-green-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {isDanger ? (
                        <AlertTriangle className="text-red-600 w-7 h-7" />
                      ) : (
                        <CheckCircle className="text-green-600 w-7 h-7" />
                      )}

                      <div>
                        <h2
                          className={`text-lg font-bold ${
                            isDanger ? "text-red-700" : "text-green-700"
                          }`}
                        >
                          {isDanger
                            ? "CRITICAL: Unsafe Water Alert"
                            : "Normal Safe Water Status"}
                        </h2>
                        <p className="text-gray-600 text-xs">
                          {isDanger
                            ? "Emergency email notifications activated"
                            : "Water parameters within permissible limits"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Email Status Badge */}
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
                          emailSent
                            ? "bg-blue-100 text-blue-700 border border-blue-300"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {emailSent ? "Email Sent" : "Email Pending"}
                      </span>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                          isDanger
                            ? "bg-red-600 text-white"
                            : "bg-green-600 text-white"
                        }`}
                      >
                        {alertItem.alert_type || (isDanger ? "DANGER" : "SAFE")}
                      </span>
                    </div>
                  </div>

                  {/* Body ya Alert Details */}
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Droplets className="text-cyan-600 w-5 h-5" />
                        <span className="font-semibold">Location / Well:</span>
                        <span className="font-medium text-gray-900">{wellName}</span>
                      </div>

                      {alertItem.created_at && (
                        <div className="flex items-center gap-2 text-gray-700">
                          <Clock className="text-gray-500 w-5 h-5" />
                          <span className="font-semibold">Detected At:</span>
                          <span>
                            {new Date(alertItem.created_at).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Alert Message */}
                    <div
                      className={`rounded-xl p-4 text-sm font-medium ${
                        isDanger
                          ? "bg-red-100 text-red-900 border border-red-200"
                          : "bg-green-100 text-green-900 border border-green-200"
                      }`}
                    >
                      {alertItem.message || "Water quality anomaly detected."}
                    </div>

                    {/* Email Recipients / Trigger Info */}
                    {isDanger && (
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2 border-t border-gray-100 text-xs text-gray-500 gap-3">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-cyan-600" />
                          <span>
                            Notification dispatched to residents registered under{" "}
                            <strong>{wellName}</strong>
                          </span>
                        </div>

                        {/* Optional Manual Resend Button */}
                        <button
                          type="button"
                          onClick={() => handleResendEmail(alertItem.id)}
                          disabled={sendingId === alertItem.id}
                          className="flex items-center gap-1 bg-cyan-700 hover:bg-cyan-800 text-white px-3 py-1.5 rounded-lg text-xs transition disabled:opacity-50"
                        >
                          <Send className="w-3 h-3" />
                          {sendingId === alertItem.id ? "Sending Email..." : "Resend Email Notification"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}