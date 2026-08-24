import { useEffect, useState } from "react";
import { AlertTriangle, Droplets, Clock } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import axios from "axios";

export default function Alerts() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatestAlert();
  }, []);

  const fetchLatestAlert = async () => {
    try {
      const token = localStorage.getItem("access");

      const response = await axios.get(
        "http://127.0.0.1:8000/water_quality/alerts/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Alerts from backend:", response.data);

      if (response.data.length > 0) {
        setAlert(response.data[0]);
      }

    } catch (error) {
      console.error("Failed to fetch alerts:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-cyan-50">

      <Sidebar isOpen={isSidebarOpen} />

      <div className="flex-1">

        <Navbar
          toggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          sidebarOpen={isSidebarOpen}
        />

        <div className="p-8">

          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Water Quality Alerts
          </h1>

          {/* Loading */}
          {loading && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              Loading latest alert...
            </div>
          )}

          {/* No Alert */}
          {!loading && !alert && (
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <Droplets className="mx-auto text-cyan-600 w-12 h-12 mb-3" />

              <h2 className="text-xl font-bold text-gray-700">
                No Water Quality Alerts
              </h2>

              <p className="text-gray-500 mt-2">
                No water quality problems have been detected.
              </p>
            </div>
          )}

          {/* Alert Card */}
          {!loading && alert && (
            <div className="bg-white rounded-2xl shadow-lg border-l-8 border-red-500 overflow-hidden">

              <div className="bg-red-50 p-5 flex justify-between items-center">

                <div className="flex items-center gap-3">

                  <AlertTriangle className="text-red-600 w-8 h-8" />

                  <div>

                    <h2 className="text-xl font-bold text-red-700">
                      Unsafe Water Detected
                    </h2>

                    <p className="text-gray-600 text-sm">
                      Immediate attention required
                    </p>

                  </div>

                </div>

                <span className="bg-red-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  High Risk
                </span>

              </div>

              <div className="p-6 space-y-4">

                <div className="flex items-center gap-3">

                  <Droplets className="text-cyan-600" />

                  <span className="font-medium">
                    Location:
                  </span>

                  <span>
                    {alert.classification?.reading?.well?.name ||
                      "Unknown Well"}
                  </span>

                </div>

                <div className="flex items-center gap-3">

                  <Clock className="text-gray-500" />

                  <span className="font-medium">
                    Detected:
                  </span>

                  <span>
                    {new Date(alert.created_at).toLocaleString()}
                  </span>

                </div>

                <div className="bg-red-100 text-red-700 rounded-lg p-4">

                  {alert.message}

                </div>

                <div className="flex gap-4 mt-4">

                  <button
                    className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg transition"
                    onClick={() =>
                      console.log("Alert details:", alert)
                    }
                  >
                    View Details
                  </button>

                  <button
                    className="bg-cyan-600 hover:bg-cyan-700 text-white px-5 py-2 rounded-lg transition"
                    onClick={() =>
                      console.log("Alert reviewed:", alert.id)
                    }
                  >
                    Mark as Reviewed
                  </button>

                </div>

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}