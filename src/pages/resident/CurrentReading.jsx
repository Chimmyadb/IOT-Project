import { useEffect, useState } from "react";
import "../../css/CurrentReading.css";
import api from "../../services/axios";

const getList = (data) => Array.isArray(data) ? data : data.results || [];

export default function CurrentWaterQuality() {
    const [reading, setReading] = useState(null);
    const [status, setStatus] = useState("No data");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCurrentReading = async () => {
            try {
                setError("");
                const [readingsResponse, classificationsResponse] = await Promise.all([
                    api.get("/water_quality/readings/"),
                    api.get("/water_quality/classifications/")
                ]);
                const readings = getList(readingsResponse.data);
                const latestReading = readings
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
                const classifications = getList(classificationsResponse.data);
                const classification = classifications.find(
                    (item) => item.reading === latestReading?.id
                );

                setReading(latestReading || null);
                setStatus(classification?.status || "Pending");
            } catch (requestError) {
                console.error("Failed to load current water reading:", requestError.response || requestError);
                setError("Unable to load the latest reading.");
            } finally {
                setLoading(false);
            }
        };

        fetchCurrentReading();
        const interval = setInterval(fetchCurrentReading, 30000);

        return () => clearInterval(interval);
    }, []);

    const isSafe = status.toLowerCase() === "safe";

    return (
        <div className="quality-card">
            <div className="quality-header">
                <h2>Current Water Quality</h2>
                <span className="live-badge">Live</span>
            </div>

            {loading ? (
                <p>Loading latest reading...</p>
            ) : error ? (
                <p className="text-red-600">{error}</p>
            ) : !reading ? (
                <p>No sensor readings available yet.</p>
            ) : (
                <>
                    <div className="quality-grid">
                        <div className="q-item"><h4>pH</h4><p>{reading.ph}</p><span>{status}</span></div>
                        <div className="q-item"><h4>TDS (ppm)</h4><p>{reading.tds}</p><span>{status}</span></div>
                        <div className="q-item"><h4>Turbidity</h4><p>{reading.turbidity}</p><span>{status}</span></div>
                        <div className="q-item"><h4>Temperature</h4><p>{reading.temperature}°C</p><span>{status}</span></div>
                    </div>

                    <div className="status-box">
                        <h3>{isSafe ? "Water is Safe to Drink" : `Water Status: ${status}`}</h3>
                        <p>
                            {isSafe
                                ? "The latest classification shows the water is safe."
                                : "Waiting for, or displaying, the latest backend classification."}
                        </p>
                    </div>
                </>
            )}
        </div>
    );
}
