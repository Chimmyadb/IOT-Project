import "../css/StatCard.css";

export default function StatCard({
  title,
  value,
  icon,
  color = "cyan",
}) {

  return (

    <div className={`stat-card ${color}`}>

      <div className="stat-top"></div>

      <div className="stat-content">

        <div>

          <h4>{title}</h4>

          <h2>{value}</h2>

        </div>

        <div className="stat-icon">

          {icon}

        </div>

      </div>

      <div className="stat-circle"></div>

    </div>

  );

}