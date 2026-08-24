import { useState } from "react";
import "../../css/WaterSources.css";
import {
    FaArrowUp,
    FaChevronLeft,
    FaChevronRight,
    FaClock,
    FaExclamationTriangle,
    FaFilter,
    FaMapMarkerAlt,
    FaSearch,
    FaShieldAlt,
    FaTint,
    FaWater
} from "react-icons/fa";

export default function MyWaterSources({ variant = "full" }) {

    const [currentPage, setCurrentPage] = useState(1);
    const sourcesPerPage = 1;

    const sources = [
        {
            id:1,
            name:"Kisima Cha Nyumbani",
            location:"Mtaa wa Kati",
            date:"22 Jun 2026, 09:00 AM",
            status:"Good",
            type:"Private Well",
            ph:7.2,
            turbidity:"1.8 NTU",
            tds:"318 ppm",
            trend:"+4%"
        },
        
        {
            id:3,
            name:"Community Tap",
            location:"Market Road",
            date:"21 Jun 2026, 06:10 PM",
            status:"Good",
            type:"Public Tap",
            ph:7.4,
            turbidity:"1.2 NTU",
            tds:"286 ppm",
            trend:"+2%"
        },
        
    ];

    const healthySources = sources.filter((item) => item.status === "Good").length;
    const attentionSources = sources.length - healthySources;
    const latestSource = sources[0];
    const isCompact = variant === "compact";
    const totalPages = Math.ceil(sources.length / sourcesPerPage);
    const startIndex = (currentPage - 1) * sourcesPerPage;
    const paginatedSources = sources.slice(startIndex, startIndex + sourcesPerPage);
    const visibleSources = isCompact ? sources.slice(0, 3) : paginatedSources;

    const goToPage = (page) => {
        const nextPage = Math.min(Math.max(page, 1), totalPages);
        setCurrentPage(nextPage);
    };

    return (

        <section className={`water-sources ${isCompact ? "compact" : "full"}`}>

            {!isCompact && (
                <>
                    <div className="sources-hero">

                        <div>

                            <span className="sources-kicker">Resident monitoring</span>

                            <h1>My Water Sources</h1>

                            <p>
                                Track each water point, compare quality readings, and spot the sources that need quick attention.
                            </p>

                        </div>

                        <div className="hero-quality-card">
                            <span>Latest safe reading</span>
                            <strong>{latestSource.ph} pH</strong>
                            <p>{latestSource.name}</p>
                        </div>

                    </div>

                    <div className="sources-summary-grid">

                        <div className="source-summary-card">
                            <FaWater />
                            <span>Total Sources</span>
                            <strong>{sources.length}</strong>
                        </div>

                        <div className="source-summary-card good">
                            <FaShieldAlt />
                            <span>Safe Today</span>
                            <strong>{healthySources}</strong>
                        </div>

                        <div className="source-summary-card warning">
                            <FaExclamationTriangle />
                            <span>Need Attention</span>
                            <strong>{attentionSources}</strong>
                        </div>

                        <div className="source-summary-card">
                            <FaClock />
                            <span>Last Update</span>
                            <strong>09:00</strong>
                        </div>

                    </div>

                    <div className="sources-toolbar">

                        <div className="sources-search">
                            <FaSearch />
                            <input
                                type="search"
                                placeholder="Search water sources"
                            />
                        </div>

                        <button className="sources-filter-btn" type="button">
                            <FaFilter />
                            Filters
                        </button>

                    </div>
                </>
            )}

            <div className="source-list">

                {visibleSources.map((item)=>(

                    <article
                        className="source-item"
                        key={item.id}
                    >

                        <div className="source-main">

                            <div className="source-icon">
                                <FaTint/>
                            </div>

                            <div className="source-info">

                                <div className="source-title-row">
                                    <h3>{item.name}</h3>
                                    <span className={`status ${item.status.toLowerCase()}`}>
                                        {item.status}
                                    </span>
                                </div>

                                <div className="source-meta">
                                    <span><FaMapMarkerAlt />{item.location}</span>
                                    <span><FaClock />{item.date}</span>
                                </div>

                            </div>

                        </div>

                        {!isCompact && (
                            <div className="source-metrics">
                                <div>
                                    <span>Type</span>
                                    <strong>{item.type}</strong>
                                </div>
                                <div>
                                    <span>pH</span>
                                    <strong>{item.ph}</strong>
                                </div>
                                <div>
                                    <span>Turbidity</span>
                                    <strong>{item.turbidity}</strong>
                                </div>
                                <div>
                                    <span>TDS</span>
                                    <strong>{item.tds}</strong>
                                </div>
                            </div>
                        )}

                        <div className="source-action">
                            {!isCompact && (
                                <span className="source-trend">
                                    <FaArrowUp />
                                    {item.trend}
                                </span>
                            )}
                            <button className="source-open-btn" type="button" aria-label={`Open ${item.name}`}>
                                <FaChevronRight />
                            </button>
                        </div>

                    </article>

                ))}

            </div>

            {!isCompact && totalPages > 1 && (
                <div className="sources-pagination">

                    <span>
                        Showing {startIndex + 1}-{Math.min(startIndex + sourcesPerPage, sources.length)} of {sources.length} sources
                    </span>

                    <div className="pagination-controls">

                        <button
                            type="button"
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage === 1}
                            aria-label="Previous page"
                        >
                            <FaChevronLeft />
                        </button>

                        {Array.from({ length: totalPages }, (_, index) => {
                            const page = index + 1;

                            return (
                                <button
                                    className={currentPage === page ? "active" : ""}
                                    key={page}
                                    type="button"
                                    onClick={() => goToPage(page)}
                                    aria-label={`Page ${page}`}
                                >
                                    {page}
                                </button>
                            );
                        })}

                        <button
                            type="button"
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            aria-label="Next page"
                        >
                            <FaChevronRight />
                        </button>

                    </div>

                </div>
            )}

            <button className="view-btn" type="button">
                {isCompact ? "View All Water Sources" : "Download Full Reading Report"}
            </button>

        </section>

    );

}
