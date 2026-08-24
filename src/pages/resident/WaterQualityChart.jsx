import { useEffect, useState } from "react";
import {
    Chart as ChartJS,
    LineElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Tooltip,
    Legend
} from "chart.js";
import { Line } from "react-chartjs-2";
import api from "../../services/axios";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

export default function WaterQualityChart() {
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchReadings = async () => {
            try {
                setError("");
                const response = await api.get("/water_quality/readings/");
                const list = Array.isArray(response.data)
                    ? response.data
                    : response.data.results || [];

                setReadings(
                    list
                        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
                        .slice(-7)
                );
            } catch (requestError) {
                console.error("Failed to load chart readings:", requestError.response || requestError);
                setError("Unable to load water quality data.");
            } finally {
                setLoading(false);
            }
        };

        fetchReadings();
        const interval = setInterval(fetchReadings, 30000);

        return () => clearInterval(interval);
    }, []);

    const data = {
        labels: readings.map((reading) =>
            reading.timestamp
                ? new Date(reading.timestamp).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric"
                })
                : `Reading ${reading.id}`
        ),
        datasets: [
            {
                label: "pH Level",
                data: readings.map((reading) => Number(reading.ph)),
                borderColor: "#2563eb",
                backgroundColor: "rgba(37,99,235,0.2)",
                tension: 0.4
            },
            {
                label: "TDS (ppm)",
                data: readings.map((reading) => Number(reading.tds)),
                borderColor: "#16a34a",
                backgroundColor: "rgba(22,163,74,0.2)",
                tension: 0.4
            },
            {
                label: "Turbidity",
                data: readings.map((reading) => Number(reading.turbidity)),
                borderColor: "#f59e0b",
                backgroundColor: "rgba(245,158,11,0.2)",
                tension: 0.4
            }
        ]
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg">
            <h2 className="text-xl font-bold text-cyan-800 mb-4">
                Water Quality Overview
            </h2>

            {loading ? (
                <p className="py-16 text-center text-gray-500">Loading water quality data...</p>
            ) : error ? (
                <p className="py-16 text-center text-red-600">{error}</p>
            ) : readings.length === 0 ? (
                <p className="py-16 text-center text-gray-500">No sensor readings available yet.</p>
            ) : (
                <Line data={data} options={{ responsive: true, plugins: { legend: { position: "top" } } }} />
            )}
        </div>
    );
}
