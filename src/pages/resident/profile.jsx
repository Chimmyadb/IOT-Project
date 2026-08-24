import { useEffect, useMemo, useState } from "react";
import {
    FaBell,
    FaCheckCircle,
    FaEnvelope,
    FaMapMarkerAlt,
    FaPhone,
    FaSave,
    FaShieldAlt,
    FaUndo,
    FaUser
} from "react-icons/fa";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import api from "../../services/axios";
import "../../css/Profile.css";

export default function Profile() {

    const [sidebarOpen, setSidebarOpen] = useState(true);
    const savedUser = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || {};
        } catch {
            return {};
        }
    }, []);

    const defaultProfile = {
        fullName: savedUser.username || "Resident User",
        email: savedUser.email || "resident@example.com",
        phone: "+255 700 123 456",
        location: "Mtaa wa Kati",
        role: savedUser.role || "Resident"
    };

    const [profile, setProfile] = useState(defaultProfile);
    const [initialProfile, setInitialProfile] = useState(defaultProfile);
    const [settings, setSettings] = useState({
        smsAlerts: true,
        emailReports: true,
        criticalOnly: false
    });
    const [savedMessage, setSavedMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const handleProfileChange = (event) => {
        const { name, value } = event.target;

        setProfile((currentProfile) => ({
            ...currentProfile,
            [name]:value
        }));
    };

    const handleSettingChange = (event) => {
        const { name, checked } = event.target;

        setSettings((currentSettings) => ({
            ...currentSettings,
            [name]: checked
        }));
    };

    const fetchProfile = async () => {
        if (!savedUser.id) {
            setLoading(false);
            return;
        }

        try {
            const response = await api.get(`/water_quality/user/${savedUser.id}/`);
            const userData = response.data;
            const loadedProfile = {
                fullName: userData.username || defaultProfile.fullName,
                email: userData.email || defaultProfile.email,
                phone: userData.phone || defaultProfile.phone,
                location: userData.location || defaultProfile.location,
                role: userData.role || defaultProfile.role
            };

            setProfile(loadedProfile);
            setInitialProfile(loadedProfile);

            if (userData.smsAlerts !== undefined || userData.emailReports !== undefined || userData.criticalOnly !== undefined) {
                setSettings({
                    smsAlerts: Boolean(userData.smsAlerts),
                    emailReports: Boolean(userData.emailReports),
                    criticalOnly: Boolean(userData.criticalOnly)
                });
            }
        } catch (error) {
            console.error("Failed to fetch profile:", error.response || error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [savedUser.id]);

    const saveProfile = async (event) => {
        event.preventDefault();

        if (!savedUser.id) {
            setSavedMessage("Unable to save profile without a valid user.");
            return;
        }

        try {
            await api.put(`/water_quality/user/${savedUser.id}/`, {
                username: profile.fullName,
                email: profile.email,
                phone: profile.phone,
                location: profile.location,
                role: profile.role,
                smsAlerts: settings.smsAlerts,
                emailReports: settings.emailReports,
                criticalOnly: settings.criticalOnly
            });

            const updatedUser = {
                ...savedUser,
                username: profile.fullName,
                email: profile.email,
                role: profile.role
            };

            localStorage.setItem("user", JSON.stringify(updatedUser));
            setSavedMessage("Profile saved successfully.");
            setInitialProfile(profile);
        } catch (error) {
            console.error("Failed to save profile:", error.response || error);
            setSavedMessage("Unable to save profile. Please try again.");
        }
    };

    const resetProfile = () => {
        setProfile(initialProfile);
        setSavedMessage("");
    };

    if (loading) {
        return (
            <div className="dashboard">
                <Sidebar isOpen={sidebarOpen} />

                <div className={`dashboard-content ${sidebarOpen ? "" : "expanded"}`}>
                    <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
                    <main className="dashboard-body">
                        <section className="profile-page">
                            <div className="profile-hero">
                                <h2>Loading profile...</h2>
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        );
    }

    return (

        <div className="dashboard">

            <Sidebar
                isOpen={sidebarOpen}
            />

            <div
                className={`dashboard-content ${
                    sidebarOpen ? "" : "expanded"
                }`}
            >

                <Navbar
                    toggleSidebar={() =>
                        setSidebarOpen(!sidebarOpen)
                    }
                />

                <main className="dashboard-body">

                    <section className="profile-page">

                        <div className="profile-hero">

                            <div className="profile-avatar">
                                {profile.fullName.charAt(0).toUpperCase()}
                            </div>

                            <div>
                                <span className="profile-kicker">Profile settings</span>
                                <h1>{profile.fullName}</h1>
                                <p>
                                    Manage your contact details and alert preferences for water quality updates.
                                </p>
                            </div>

                            <div className="profile-hero-card">
                                <span><FaShieldAlt /> Account status</span>
                                <strong>Verified</strong>
                                <p>Your resident profile is active.</p>
                            </div>

                        </div>

                        <div className="profile-grid">

                            <form className="profile-panel" onSubmit={saveProfile}>

                                <div className="profile-panel-header">
                                    <div>
                                        <h2>Personal Information</h2>
                                        <p>Update the information used for notifications.</p>
                                    </div>
                                </div>

                                <div className="profile-form-grid">

                                    <label>
                                        <span><FaUser /> Full Name</span>
                                        <input
                                            name="fullName"
                                            value={profile.fullName}
                                            onChange={handleProfileChange}
                                        />
                                    </label>

                                    <label>
                                        <span><FaEnvelope /> Email</span>
                                        <input
                                            name="email"
                                            type="email"
                                            value={profile.email}
                                            onChange={handleProfileChange}
                                        />
                                    </label>

                                    <label>
                                        <span><FaPhone /> Phone</span>
                                        <input
                                            name="phone"
                                            value={profile.phone}
                                            onChange={handleProfileChange}
                                        />
                                    </label>

                                    <label>
                                        <span><FaMapMarkerAlt /> Location</span>
                                        <input
                                            name="location"
                                            value={profile.location}
                                            onChange={handleProfileChange}
                                        />
                                    </label>

                                </div>

                                {savedMessage && (
                                    <div className="profile-success">
                                        <FaCheckCircle />
                                        {savedMessage}
                                    </div>
                                )}

                                <div className="profile-actions">
                                    <button type="submit">
                                        <FaSave />
                                        Save Changes
                                    </button>

                                    <button type="button" onClick={resetProfile}>
                                        <FaUndo />
                                        Reset
                                    </button>
                                </div>

                            </form>

                            <aside className="profile-panel">

                                <div className="profile-panel-header">
                                    <div>
                                        <h2>Alert Preferences</h2>
                                        <p>Choose how the system should notify you.</p>
                                    </div>
                                </div>

                                <div className="settings-list">

                                    <label className="setting-item">
                                        <div>
                                            <strong>SMS Alerts</strong>
                                            <span>Receive urgent water alerts by phone.</span>
                                        </div>
                                        <input
                                            name="smsAlerts"
                                            type="checkbox"
                                            checked={settings.smsAlerts}
                                            onChange={handleSettingChange}
                                        />
                                    </label>

                                    <label className="setting-item">
                                        <div>
                                            <strong>Email Reports</strong>
                                            <span>Get reading summaries in your email.</span>
                                        </div>
                                        <input
                                            name="emailReports"
                                            type="checkbox"
                                            checked={settings.emailReports}
                                            onChange={handleSettingChange}
                                        />
                                    </label>

                                    <label className="setting-item">
                                        <div>
                                            <strong>Critical Only</strong>
                                            <span>Notify only when readings need action.</span>
                                        </div>
                                        <input
                                            name="criticalOnly"
                                            type="checkbox"
                                            checked={settings.criticalOnly}
                                            onChange={handleSettingChange}
                                        />
                                    </label>

                                </div>

                                <div className="profile-summary">
                                    <FaBell />
                                    <div>
                                        <strong>Notification setup</strong>
                                        <p>
                                            {settings.criticalOnly
                                                ? "Only critical alerts are enabled."
                                                : "Regular water quality updates are enabled."}
                                        </p>
                                    </div>
                                </div>

                            </aside>

                        </div>

                    </section>

                </main>

            </div>

        </div>

    );

}
