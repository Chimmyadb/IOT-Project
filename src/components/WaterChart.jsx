import { useEffect, useState } from "react";

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer
} from "recharts";

import api from "../services/axios";


export default function WaterChart() {

    // =========================================================
    // DATA
    // =========================================================

    const [data, setData] = useState([]);


    // =========================================================
    // LOADING
    // =========================================================

    const [loading, setLoading] = useState(true);


    // =========================================================
    // ERROR
    // =========================================================

    const [error, setError] = useState("");


    // =========================================================
    // FETCH SENSOR READINGS
    // =========================================================

    const fetchReadings = async () => {

        try {

            setError("");

            const response = await api.get(
                "/water_quality/readings/"
            );


            // =====================================================
            // HANDLE NORMAL ARRAY OR PAGINATED RESPONSE
            // =====================================================

            const readings = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];


            // =====================================================
            // CONVERT BACKEND DATA FOR CHART
            // =====================================================

            const chartData = readings
                .slice(-20)
                .map((reading, index) => {

                    let date = "";

                    if (reading.timestamp) {

                        date = new Date(
                            reading.timestamp
                        ).toLocaleDateString(
                            "en-US",
                            {
                                month: "short",
                                day: "numeric"
                            }
                        );

                    } else {

                        date = `Reading ${index + 1}`;

                    }


                    return {

                        day: date,

                        ph: Number(reading.ph),

                        turbidity: Number(
                            reading.turbidity
                        )

                    };

                });


            setData(chartData);


        } catch (err) {

            console.error(
                "Failed to fetch water readings:",
                err.response || err
            );

            setError(
                "Unable to load water quality data."
            );

        } finally {

            setLoading(false);

        }

    };


    // =========================================================
    // LOAD DATA
    // =========================================================

    useEffect(() => {

        fetchReadings();


        // =====================================================
        // AUTOMATIC REFRESH EVERY 30 SECONDS
        // =====================================================

        const interval = setInterval(() => {

            fetchReadings();

        }, 30000);


        return () => {

            clearInterval(interval);

        };

    }, []);


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <div className="bg-white p-6 rounded-2xl shadow">


            {/* =================================================
                TITLE
            ================================================= */}

            <div className="flex justify-between items-center mb-5">

                <div>

                    <h2 className="text-2xl font-bold text-gray-800">

                        Water Quality Chart

                    </h2>

                    <p className="text-sm text-gray-500">

                        Real sensor pH readings

                    </p>

                </div>

            </div>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

                <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">

                    {error}

                </div>

            )}


            {/* =================================================
                LOADING
            ================================================= */}

            {loading ? (

                <div className="h-[300px] flex items-center justify-center">

                    <p className="text-gray-500">

                        Loading water quality data...

                    </p>

                </div>

            ) : data.length === 0 ? (

                /* =============================================
                   NO DATA
                ============================================= */

                <div className="h-[300px] flex items-center justify-center">

                    <div className="text-center">

                        <p className="text-gray-500 font-medium">

                            No sensor readings available.

                        </p>

                        <p className="text-gray-400 text-sm mt-1">

                            The chart will appear when readings
                            are received from the sensors.

                        </p>

                    </div>

                </div>

            ) : (

                /* =============================================
                   CHART
                ============================================= */

                <ResponsiveContainer
                    width="100%"
                    height={300}
                >

                    <LineChart
                        data={data}
                        margin={{
                            top: 10,
                            right: 20,
                            left: 0,
                            bottom: 10
                        }}
                    >

                        <CartesianGrid
                            strokeDasharray="3 3"
                        />


                        <XAxis
                            dataKey="day"
                        />


                        <YAxis
                            domain={[0, 14]}
                            label={{
                                value: "pH",
                                angle: -90,
                                position: "insideLeft"
                            }}
                        />


                        <Tooltip
                            formatter={(value) => [
                                value,
                                "pH"
                            ]}
                        />


                        <Line
                            type="monotone"
                            dataKey="ph"
                            stroke="#0891b2"
                            strokeWidth={3}
                            dot={{
                                r: 4
                            }}
                            activeDot={{
                                r: 7
                            }}
                        />

                    </LineChart>

                </ResponsiveContainer>

            )}

        </div>

    );

}