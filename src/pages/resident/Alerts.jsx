import "../../css/Alerts.css";

import {
    FaExclamationTriangle,
    FaBell,
    FaCheckCircle
} from "react-icons/fa";

export default function RecentAlerts() {

    const alerts = [

        {
            id: 1,
            type: "danger",
            title: "High Turbidity Detected",
            message: "Water is not clear in your area.",
            time: "2 mins ago"
        },

        {
            id: 2,
            type: "warning",
            title: "Maintenance Notice",
            message: "System maintenance scheduled tomorrow.",
            time: "1 hour ago"
        },

        {
            id: 3,
            type: "success",
            title: "Water Quality Stable",
            message: "Water is safe and stable today.",
            time: "Today"
        }

    ];

    const getIcon = (type) => {

        if (type === "danger") return <FaExclamationTriangle />;
        if (type === "warning") return <FaBell />;
        return <FaCheckCircle />;
    };

    return (

        <div className="alerts-card">

            <h2>Recent Alerts</h2>

            <div className="alerts-list">

                {alerts.map((alert) => (

                    <div key={alert.id} className={`alert-item ${alert.type}`}>

                        <div className="alert-icon">
                            {getIcon(alert.type)}
                        </div>

                        <div className="alert-content">

                            <h4>{alert.title}</h4>

                            <p>{alert.message}</p>

                            <span>{alert.time}</span>

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );
}