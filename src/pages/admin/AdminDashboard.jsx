import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import StatCard from "../../components/StatCard";
import WaterChart from "../../components/WaterChart";

export default function AdminDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [residents, setResidents] = useState(0);
  const [alerts, setAlerts] = useState(0);
  const [waterQuality, setWaterQuality] = useState("Loading...");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem("access");

    try {
      // ================= RESIDENTS =================
      const usersResponse = await fetch(
        "http://127.0.0.1:8000/water_quality/user/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (usersResponse.ok) {
        const usersData = await usersResponse.json();

        console.log("Users API:", usersData);

        // Handle normal array response
        const users = Array.isArray(usersData)
          ? usersData
          : usersData.results || [];

        const residentUsers = users.filter(
          (user) =>
            String(user.role || "").toLowerCase() === "resident"
        );

        setResidents(residentUsers.length);
      }

      // ================= ALERTS =================
      const alertsResponse = await fetch(
        "http://127.0.0.1:8000/water_quality/alerts/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (alertsResponse.ok) {
        const alertsData = await alertsResponse.json();

        console.log("Alerts API:", alertsData);

        const alertsList = Array.isArray(alertsData)
          ? alertsData
          : alertsData.results || [];

        setAlerts(alertsList.length);
      }

      // ================= WATER QUALITY =================
      const classificationResponse = await fetch(
        "http://127.0.0.1:8000/water_quality/classifications/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (classificationResponse.ok) {
        const classificationData =
          await classificationResponse.json();

        console.log(
          "Classification API:",
          classificationData
        );

        const classifications = Array.isArray(classificationData)
          ? classificationData
          : classificationData.results || [];

        if (classifications.length === 0) {
          setWaterQuality("No Data");
        } else {
          // Get latest classification
          const latest =
            classifications[classifications.length - 1];

          const status = String(
            latest.status || ""
          ).toLowerCase();

          if (status === "safe") {
            setWaterQuality("Good");
          } else if (status === "unsafe") {
            setWaterQuality("Unsafe");
          } else {
            setWaterQuality(latest.status || "Unknown");
          }
        }
      }
    } catch (error) {
      console.error(
        "Dashboard data error:",
        error
      );

      setResidents(0);
      setAlerts(0);
      setWaterQuality("Unavailable");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-cyan-50">

      {/* ================= SIDEBAR ================= */}
      <Sidebar isOpen={isSidebarOpen} />

      {/* ================= MAIN ================= */}
      <div className={`flex-1 ${isSidebarOpen ? 'main-with-sidebar' : ''}`}>

        <Navbar
          toggleSidebar={() =>
            setIsSidebarOpen((prev) => !prev)
          }
          sidebarOpen={isSidebarOpen}
        />

        <div className="p-8">

          {/* ================= STAT CARDS ================= */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <StatCard
              title="Residents"
              value={
                loading
                  ? "..."
                  : residents
              }
            />

            <StatCard
              title="Alerts"
              value={
                loading
                  ? "..."
                  : alerts
              }
            />

            <StatCard
              title="Water Quality"
              value={
                loading
                  ? "..."
                  : waterQuality
              }
            />

          </div>

          {/* ================= CHART ================= */}
          <div className="mt-10">

            <WaterChart />

          </div>

        </div>

      </div>

    </div>
  );
}
