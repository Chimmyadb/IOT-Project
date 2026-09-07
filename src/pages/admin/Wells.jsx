import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
    FaEdit,
    FaMapMarkerAlt,
    FaPlus,
    FaChevronLeft,
    FaChevronRight,
    FaSave,
    FaSyncAlt,
    FaTimes,
    FaUserPlus,
    FaUsers,
} from "react-icons/fa";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/axios";
import "../../css/Wells.css";

const initialForm = {
    name: "",
    location: "",
    description: "",
};

const initialResidentAssignForm = {
    user_id: "",
    email: "",
    well: "",
};

const listFromResponse = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    if (Array.isArray(data?.data)) return data.data;
    return [];
};

export default function Wells() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [wells, setWells] = useState([]);
    const [formData, setFormData] = useState(initialForm);
    const [editingWell, setEditingWell] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const wellsPerPage = 5;

    // State za ku-assign residents
    const [registeredResidents, setRegisteredResidents] = useState([]);
    const [showResidentModal, setShowResidentModal] = useState(false);
    const [residentAssignData, setResidentAssignData] = useState(initialResidentAssignForm);
    const [savingResident, setSavingResident] = useState(false);
    const [loadingResidents, setLoadingResidents] = useState(false);

    // 1. Fetch Wells kutoka Backend
    const fetchWells = async () => {
        setError("");
        setLoading(true);
        try {
            // Unapata access token kutoka localStorage kama ipo
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

            const response = await api.get("/water_quality/wells/", config);
            const dataList = listFromResponse(response.data);
            setWells(dataList);
            setCurrentPage(1);
        } catch (requestError) {
            console.error("Failed to load wells details:", requestError.response || requestError);
            const msg = requestError.response?.data?.detail 
                || requestError.message 
                || "Unable to load wells. Please check the server connection.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    // 2. Fetch Watumiaji/Residents wote kutoka Backend
    const fetchRegisteredResidents = async () => {
        setLoadingResidents(true);
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

            let response;
            try {
                response = await api.get("/water_quality/users/residents/", config);
            } catch (err) {
                response = await api.get("/water_quality/users/", config);
            }

            const data = listFromResponse(response.data);
            setRegisteredResidents(data);
        } catch (err) {
            console.error("Failed to fetch registered residents:", err);
        } finally {
            setLoadingResidents(false);
        }
    };

    const totalPages = Math.max(1, Math.ceil(wells.length / wellsPerPage));
    const visibleWells = wells.slice(
        (currentPage - 1) * wellsPerPage,
        currentPage * wellsPerPage
    );

    const goToPage = (page) => {
        setCurrentPage(Math.min(Math.max(page, 1), totalPages));
    };

    useEffect(() => {
        fetchWells();
        fetchRegisteredResidents();
    }, []);

    const startEditing = (well) => {
        setEditingWell(well);
        setFormData({
            name: well.name || "",
            location: well.location || "",
            description: well.description || "",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const resetForm = () => {
        setEditingWell(null);
        setFormData(initialForm);
    };

    const handleChange = (event) => {
        setFormData((current) => ({
            ...current,
            [event.target.name]: event.target.value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);

        try {
            if (editingWell) {
                await api.put(`/water_quality/wells/${editingWell.id}/`, formData);
            } else {
                await api.post("/water_quality/wells/", formData);
            }

            await fetchWells();
            resetForm();

            Swal.fire({
                icon: "success",
                title: editingWell ? "Well updated" : "Well registered",
                text: editingWell
                    ? "The well details have been updated."
                    : "The new well is now visible in the directory.",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (requestError) {
            console.error("Failed to save well:", requestError.response || requestError);
            const detail = requestError.response?.data?.detail;

            Swal.fire({
                icon: "error",
                title: "Could not save well",
                text: detail || "Please review the details and try again.",
            });
        } finally {
            setSaving(false);
        }
    };

    // Modal Handlers
    const openAddResidentModal = (wellId) => {
        setResidentAssignData({ ...initialResidentAssignForm, well: wellId });
        setShowResidentModal(true);
        fetchRegisteredResidents();
    };

    const handleSelectResident = (e) => {
        const selectedUserId = e.target.value;
        const selectedUser = registeredResidents.find(
            (u) => String(u.id) === String(selectedUserId)
        );

        setResidentAssignData((prev) => ({
            ...prev,
            user_id: selectedUserId,
            email: selectedUser ? selectedUser.email : "",
        }));
    };

    const handleAddResidentSubmit = async (e) => {
        e.preventDefault();
        setSavingResident(true);

        try {
            await api.post("/water_quality/assign-resident/", residentAssignData);

            await fetchWells();
            setShowResidentModal(false);
            setResidentAssignData(initialResidentAssignForm);

            Swal.fire({
                icon: "success",
                title: "Resident Assigned",
                text: "Resident has been linked to this well successfully.",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error("Failed to assign resident:", err.response || err);
            Swal.fire({
                icon: "error",
                title: "Could not assign resident",
                text: err.response?.data?.detail || "Check selection details or network.",
            });
        } finally {
            setSavingResident(false);
        }
    };

    return (
        <div className="wells-page">
            <Sidebar isOpen={isSidebarOpen} />

            <main className={`wells-main ${isSidebarOpen ? "main-with-sidebar" : ""}`}>
                <Navbar
                    toggleSidebar={() => setIsSidebarOpen((current) => !current)}
                    sidebarOpen={isSidebarOpen}
                />

                <div className="wells-container">
                    <header className="wells-header">
                        <div className="wells-count">
                            <FaMapMarkerAlt />
                            <strong>{wells.length}</strong>
                            <span>registered wells</span>
                        </div>
                    </header>

                    <section className="wells-layout">
                        {/* FORM YA KUSAJILI/EDIT WELL */}
                        <form className="well-form" onSubmit={handleSubmit}>
                            <div className="section-heading">
                                <div className="section-icon">
                                    {editingWell ? <FaEdit /> : <FaPlus />}
                                </div>
                                <div>
                                    <h2>{editingWell ? "Edit well" : "Register a well"}</h2>
                                </div>
                            </div>

                            <label htmlFor="well-name">Well name</label>
                            <input
                                id="well-name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. Mlimani Well"
                                required
                            />

                            <label htmlFor="well-location">Location</label>
                            <input
                                id="well-location"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="e.g. Mtaa wa Kati"
                                required
                            />

                            <label htmlFor="well-description">Description <span>(optional)</span></label>
                            <textarea
                                id="well-description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Add a short note about this well"
                                rows="4"
                            />

                            <div className="form-actions">
                                <button className="primary-action" type="submit" disabled={saving}>
                                    {editingWell ? <FaSave /> : <FaPlus />}
                                    {saving ? "Saving..." : editingWell ? "Update well" : "Save well"}
                                </button>
                                {editingWell && (
                                    <button className="cancel-action" type="button" onClick={resetForm}>
                                        <FaTimes />
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>

                        {/* ORODHA YA VISIMA NA WAKAZI WAKE */}
                        <section className="well-list-panel">
                            <div className="list-heading">
                                <div>
                                    <h2>All registered wells & Residents</h2>
                                </div>
                                <button
                                    className="refresh-wells"
                                    type="button"
                                    onClick={fetchWells}
                                    title="Refresh wells"
                                    aria-label="Refresh wells"
                                >
                                    <FaSyncAlt />
                                </button>
                            </div>

                            {loading && <p className="wells-message">Loading wells...</p>}
                            {!loading && error && <p className="wells-message error">{error}</p>}
                            {!loading && !error && wells.length === 0 && (
                                <p className="wells-message">No wells registered yet.</p>
                            )}

                            {!loading && !error && wells.length > 0 && (
                                <div className="well-list">
                                    {visibleWells.map((well) => (
                                        <article className="well-item" key={well.id || `${well.name}-${well.location}`}>
                                            <div className="well-item-icon"><FaMapMarkerAlt /></div>
                                            <div className="well-item-content">
                                                <div className="well-item-title">
                                                    <div>
                                                        <h3>{well.name || "Unnamed well"}</h3>
                                                        <p>{well.location || "Location not provided"}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            className="bg-cyan-600 text-white px-3 py-1 rounded flex items-center gap-1 text-sm hover:bg-cyan-700"
                                                            type="button"
                                                            onClick={() => openAddResidentModal(well.id)}
                                                            title="Assign resident to this well"
                                                        >
                                                            <FaUserPlus /> Assign Resident
                                                        </button>
                                                        <button
                                                            className="edit-well"
                                                            type="button"
                                                            onClick={() => startEditing(well)}
                                                            title={`Edit ${well.name || "well"}`}
                                                        >
                                                            <FaEdit /> Edit
                                                        </button>
                                                    </div>
                                                </div>

                                                {well.description && <span className="block mt-1 text-gray-600">{well.description}</span>}

                                                {/* ORODHA YA WAKAZI WA KISIMA HIKI */}
                                                <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                    <div className="flex items-center gap-2 font-semibold text-xs text-gray-700 uppercase mb-2">
                                                        <FaUsers className="text-cyan-600" />
                                                        Registered Residents ({well.residents ? well.residents.length : 0})
                                                    </div>

                                                    {well.residents && well.residents.length > 0 ? (
                                                        <ul className="text-xs space-y-1 text-gray-600">
                                                            {well.residents.map((res, i) => (
                                                                <li key={i} className="flex justify-between border-b pb-1 last:border-0">
                                                                    <span>👤 {res.username || res.name || "User"}</span>
                                                                    <span className="text-cyan-700 font-mono">✉️ {res.email}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        <p className="text-xs text-gray-400 italic">No residents assigned to receive alerts yet.</p>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}

                            {!loading && !error && wells.length > wellsPerPage && (
                                <div className="wells-pagination">
                                    <button
                                        type="button"
                                        className="pagination-arrow"
                                        onClick={() => goToPage(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        aria-label="Previous page"
                                    >
                                        <FaChevronLeft />
                                    </button>

                                    <div className="pagination-pages">
                                        {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                                            <button
                                                key={page}
                                                type="button"
                                                className={currentPage === page ? "active" : ""}
                                                onClick={() => goToPage(page)}
                                                aria-label={`Go to page ${page}`}
                                            >
                                                {page}
                                            </button>
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        className="pagination-arrow"
                                        onClick={() => goToPage(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        aria-label="Next page"
                                    >
                                        <FaChevronRight />
                                    </button>
                                </div>
                            )}
                        </section>
                    </section>
                </div>
            </main>

            {/* MODAL YA KUCHAGUA RESIDENT ALIYEJISAJILI */}
            {showResidentModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md text-gray-800">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold flex items-center gap-2 text-gray-800">
                                <FaUserPlus className="text-cyan-600" /> Select Registered Resident
                            </h3>
                            <button onClick={() => setShowResidentModal(false)} className="text-gray-500 hover:text-red-500">
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleAddResidentSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">
                                    Select Resident
                                </label>
                                <select
                                    name="user_id"
                                    value={residentAssignData.user_id}
                                    onChange={handleSelectResident}
                                    required
                                    className="w-full p-2 border rounded text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                >
                                    <option value="">
                                        {loadingResidents ? "Loading residents..." : "-- Choose a registered resident --"}
                                    </option>
                                    {registeredResidents.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.username || user.name || user.email} ({user.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">
                                    Selected Resident Email
                                </label>
                                <input
                                    type="email"
                                    value={residentAssignData.email}
                                    readOnly
                                    className="w-full p-2 border rounded text-sm bg-gray-100 text-gray-700 cursor-not-allowed"
                                    placeholder="Select resident above to display email"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowResidentModal(false)}
                                    className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingResident || !residentAssignData.user_id}
                                    className="px-4 py-2 text-sm bg-cyan-600 text-white rounded hover:bg-cyan-700 disabled:opacity-50"
                                >
                                    {savingResident ? "Saving..." : "Save Resident"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}