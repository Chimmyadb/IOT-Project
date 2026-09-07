import { useEffect, useMemo, useState } from "react";
import {
    FaCheckCircle,
    FaEnvelope,
    FaMapMarkerAlt,
    FaPhone,
    FaSave,
    FaShieldAlt,
    FaUndo,
    FaUser
} from "react-icons/fa";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/axios";

export default function Profile() {

    const [sidebarOpen, setSidebarOpen] = useState(true);

    //USER FROM LOCAL STORAGE 

    const savedUser = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || {};
        } catch {
            return {};
        }
    }, []);

    // ================= DEFAULT PROFILE =================

    const defaultProfile = {
        fullName: savedUser.username || "Admin User",
        email: savedUser.email || "admin@example.com",
        phone: "",
        location: "",
        role: savedUser.role || "Admin"
    };

    const [profile, setProfile] = useState(defaultProfile);

    const [initialProfile, setInitialProfile] =
        useState(defaultProfile);

    const [savedMessage, setSavedMessage] = useState("");

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);


    // HANDLE PROFILE CHANG

    const handleProfileChange = (event) => {

        const { name, value } = event.target;

        setProfile((currentProfile) => ({
            ...currentProfile,
            [name]: value
        }));

        // Remove old success message when editing
        setSavedMessage("");
    };


    // FETCH PROFILE 

    const fetchProfile = async () => {

        if (!savedUser.id) {

            setLoading(false);

            return;
        }

        try {

            const response = await api.get(
                `/water_quality/user/${savedUser.id}/`
            );

            const userData = response.data;

            const loadedProfile = {

                fullName:
                    userData.username ||
                    defaultProfile.fullName,

                email:
                    userData.email ||
                    defaultProfile.email,

                phone:
                    userData.phone ||
                    defaultProfile.phone,

                location:
                    userData.location ||
                    defaultProfile.location,

                role:
                    userData.role ||
                    defaultProfile.role
            };

            setProfile(loadedProfile);

            setInitialProfile(loadedProfile);

        } catch (error) {

            console.error(
                "Failed to fetch profile:",
                error.response || error
            );

        } finally {

            setLoading(false);

        }
    };


    // ================= LOAD PROFILE =================

    useEffect(() => {

        fetchProfile();

    }, [savedUser.id]);


    // ================= SAVE PROFILE =================

    const saveProfile = async (event) => {

        event.preventDefault();

        if (!savedUser.id) {

            setSavedMessage(
                "Unable to save profile without a valid user."
            );

            return;
        }

        setSaving(true);

        setSavedMessage("");

        try {

            const response = await api.put(
                `/water_quality/user/${savedUser.id}/`,
                {
                    username: profile.fullName,
                    email: profile.email,
                    phone: profile.phone,
                    location: profile.location,
                    role: profile.role
                }
            );

            const savedProfile = {
                fullName: response.data.username,
                email: response.data.email,
                phone: response.data.phone || "",
                location: response.data.location || "",
                role: response.data.role
            };

            // ================= UPDATE LOCAL STORAGE =================

            const updatedUser = {

                ...savedUser,

                username: savedProfile.fullName,

                email: savedProfile.email,

                phone: savedProfile.phone,

                location: savedProfile.location,

                role: savedProfile.role
            };

            localStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );


            setProfile(savedProfile);

            setInitialProfile(savedProfile);

            setSavedMessage(
                "Profile saved successfully."
            );

        } catch (error) {

            console.error(
                "Failed to save profile:",
                error.response || error
            );

            setSavedMessage(
                "Unable to save profile. Please try again."
            );

        } finally {

            setSaving(false);

        }
    };


    // ================= RESET PROFILE =================

    const resetProfile = () => {

        setProfile(initialProfile);

        setSavedMessage("");

    };


    // ================= LOADING =================

    if (loading) {

        return (

            <div className="flex min-h-screen bg-cyan-50">

                <Sidebar
                    isOpen={sidebarOpen}
                    onNavigate={() => setSidebarOpen(false)}
                />

                <div className="flex-1">

                    <Navbar
                        toggleSidebar={() =>
                            setSidebarOpen(!sidebarOpen)
                        }
                        sidebarOpen={sidebarOpen}
                    />

                    <main className="p-8">

                        <section className="profile-page">

                            <div className="profile-hero">

                                <h2>
                                    Loading profile...
                                </h2>

                            </div>

                        </section>

                    </main>

                </div>

            </div>

        );
    }


    // ================= MAIN PAGE =================

    return (

        <div className="flex min-h-screen bg-cyan-50">

            {/* ================= SIDEBAR ================= */}

            <Sidebar
                isOpen={sidebarOpen}
                onNavigate={() => setSidebarOpen(false)}
            />


            {/* ================= CONTENT ================= */}

            <div className={`flex-1 ${sidebarOpen ? 'main-with-sidebar' : ''}`}>

                {/* ================= NAVBAR ================= */}

                <Navbar
                    toggleSidebar={() =>
                        setSidebarOpen(!sidebarOpen)
                    }
                    sidebarOpen={sidebarOpen}
                />


                {/* ================= MAIN ================= */}

                <main className="p-8">

                    <section className="profile-page">


                        {/* ================= PROFILE HERO ================= */}

                        <div className="profile-hero">

                            {/* AVATAR */}

                            <div className="profile-avatar">

                                {profile.fullName
                                    ? profile.fullName
                                        .charAt(0)
                                        .toUpperCase()
                                    : "U"}

                            </div>


                            {/* PROFILE INFORMATION */}

                            <div>

                                <span className="profile-kicker">
                                    Profile Settings
                                </span>

                                <h1>
                                    {profile.fullName}
                                </h1>

                                <p>
                                    Manage your personal information
                                    and account details.
                                </p>

                            </div>


                            {/* ACCOUNT STATUS */}

                            <div className="profile-hero-card">

                                <span>

                                    <FaShieldAlt />

                                    Account Status

                                </span>

                                <strong>
                                    Active
                                </strong>

                                <p>
                                    Your Admin account is active.
                                </p>

                            </div>

                        </div>


                        {/* PROFILE GRID */}

                        <div className="profile-grid">


                            {/* PERSONAL INFORMATION*/}

                            <form
                                className="profile-panel"
                                onSubmit={saveProfile}
                            >

                                <div className="profile-panel-header">

                                    <div>

                                        <h2>
                                            Personal Information
                                        </h2>

                                        <p>
                                            Update the information
                                            associated with your account.
                                        </p>

                                    </div>

                                </div>


                                {/*FORM */}

                                <div className="profile-form-grid">


                                    {/* USERNAME */}

                                    <label>

                                        <span>

                                            <FaUser />

                                            Username

                                        </span>

                                        <input
                                            name="fullName"
                                            type="text"
                                            value={profile.fullName}
                                            onChange={
                                                handleProfileChange
                                            }
                                            placeholder="Enter username"
                                            required
                                        />

                                    </label>


                                    {/* EMAIL */}

                                    <label>

                                        <span>

                                            <FaEnvelope />

                                            Email

                                        </span>

                                        <input
                                            name="email"
                                            type="email"
                                            value={profile.email}
                                            onChange={
                                                handleProfileChange
                                            }
                                            placeholder="Enter email"
                                            required
                                        />

                                    </label>


                                    {/* PHONE */}

                                    <label>

                                        <span>

                                            <FaPhone />

                                            Phone

                                        </span>

                                        <input
                                            name="phone"
                                            type="text"
                                            value={profile.phone}
                                            onChange={
                                                handleProfileChange
                                            }
                                            placeholder="Enter phone number"
                                        />

                                    </label>


                                    {/* LOCATION */}

                                    <label>

                                        <span>

                                            <FaMapMarkerAlt />

                                            Location

                                        </span>

                                        <input
                                            name="location"
                                            type="text"
                                            value={profile.location}
                                            onChange={
                                                handleProfileChange
                                            }
                                            placeholder="Enter location"
                                        />

                                    </label>


                                    {/* ROLE */}

                                    <label>

                                        <span>

                                            <FaShieldAlt />

                                            Role

                                        </span>

                                        <input
                                            type="text"
                                            value={profile.role}
                                            readOnly
                                        />

                                    </label>

                                </div>


                                {/* ================= MESSAGE ================= */}

                                {savedMessage && (

                                    <div
                                        className={`profile-success ${
                                            savedMessage.includes(
                                                "Unable"
                                            )
                                                ? "error"
                                                : ""
                                        }`}
                                    >

                                        <FaCheckCircle />

                                        {savedMessage}

                                    </div>

                                )}


                                {/* ================= ACTIONS ================= */}

                                <div className="profile-actions">


                                    {/* SAVE */}

                                    <button
                                        type="submit"
                                        disabled={saving}
                                    >

                                        <FaSave />

                                        {saving
                                            ? "Saving..."
                                            : "Save Changes"}

                                    </button>


                                    {/* RESET */}

                                    <button
                                        type="button"
                                        onClick={resetProfile}
                                        disabled={saving}
                                    >

                                        <FaUndo />

                                        Reset

                                    </button>

                                </div>

                            </form>


                            {/* ================= ACCOUNT SUMMARY ================= */}

                            <aside className="profile-panel">

                                <div className="profile-panel-header">

                                    <div>

                                        <h2>
                                            Account Information
                                        </h2>

                                        <p>
                                            Information about your
                                            resident account.
                                        </p>

                                    </div>

                                </div>


                                <div className="profile-summary-list">


                                    {/* ACCOUNT ROLE */}

                                    <div className="profile-summary">

                                        <FaShieldAlt />

                                        <div>

                                            <strong>
                                                Account Role
                                            </strong>

                                            <p>
                                                {profile.role}
                                            </p>

                                        </div>

                                    </div>


                                    {/* EMAIL */}

                                    <div className="profile-summary">

                                        <FaEnvelope />

                                        <div>

                                            <strong>
                                                Email Address
                                            </strong>

                                            <p>
                                                {profile.email}
                                            </p>

                                        </div>

                                    </div>


                                    {/* PHONE */}

                                    <div className="profile-summary">

                                        <FaPhone />

                                        <div>

                                            <strong>
                                                Phone Number
                                            </strong>

                                            <p>
                                                {profile.phone ||
                                                    "Not provided"}
                                            </p>

                                        </div>

                                    </div>


                                    {/* LOCATION */}

                                    <div className="profile-summary">

                                        <FaMapMarkerAlt />

                                        <div>

                                            <strong>
                                                Location
                                            </strong>

                                            <p>
                                                {profile.location ||
                                                    "Not provided"}
                                            </p>

                                        </div>

                                    </div>


                                    {/* STATUS */}

                                    <div className="profile-summary">

                                        <FaCheckCircle />

                                        <div>

                                            <strong>
                                                Account Status
                                            </strong>

                                            <p>
                                                Active
                                            </p>

                                        </div>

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
