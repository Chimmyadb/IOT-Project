import { FaUsers, FaBell, FaTint } from "react-icons/fa";
import StatCard from "./StatCard";

export default function DashboardCards() {

    // Hizi baadaye zitatoka backend
    const stats = {
        residents: 120,
        alerts: 14,
        quality: "Good",
    };

    return (

        <div className="cards-grid">

            <StatCard
                title="Residents"
                value={stats.residents}
                icon={<FaUsers />}
                color="blue"
            />

            <StatCard
                title="Alerts"
                value={stats.alerts}
                icon={<FaBell />}
                color="orange"
            />

            <StatCard
                title="Water Quality"
                value={stats.quality}
                icon={<FaTint />}
                color="green"
            />

        </div>

    );

}