import { useState, useEffect } from "react";
import Swal from "sweetalert2";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/axios";

import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaTimes
} from "react-icons/fa";

export default function Residents() {

  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination (client-side)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);


  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    phone: "",
    role: "resident",
  });

  useEffect(() => {
    fetchResidents();
  }, []);

  const fetchResidents = async () => {
    try {

      const response = await api.get("/water_quality/user/");

      setResidents(response.data);
      setCurrentPage(1);

    } catch (error) {


    console.log(error);

    console.log("STATUS:", error.response?.status);

    console.log("DATA:", error.response?.data);

    Swal.fire({
        icon:"error",
        title:"Error",
        text: JSON.stringify(error.response?.data)
    });

    } finally {

      setLoading(false);

    }

  };

  const openAddModal = () => {

    setIsEditing(false);

    setFormData({
      username: "",
      email: "",
      password: "",
      phone: "",
      role: "resident",
    });

    setShowModal(true);

  };

  const openEditModal = (resident) => {

    setIsEditing(true);

    setSelectedId(resident.id);

    setFormData({
      username: resident.username,
      email: resident.email,
      password: "",
      phone: resident.phone,
      role: resident.role,
    });

    setShowModal(true);

  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      if (isEditing) {

        await api.put(
          `/water_quality/user/${selectedId}/`,
          formData
        );

        Swal.fire({
          icon: "success",
          title: "Updated",
          text: "Resident updated successfully",
        });

      } else {

        await api.post(
          "/water_quality/user/",
          formData
        );

        Swal.fire({
          icon: "success",
          title: "Created",
          text: "Resident added successfully",
        });

      }

      fetchResidents();
      closeModal();

    } catch (error) {

      console.log("FULL ERROR:", error.response);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Operation failed",
      });

    }

  };

  const handleDelete = async (id) => {

    const result = await Swal.fire({
      title: "Delete Resident?",
      text: "This action cannot be undone",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Delete",
    });

    if (!result.isConfirmed) return;

    try {

      await api.delete(`/water_quality/user/${id}/`);

      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Resident removed successfully",
      });

      fetchResidents();

    } catch (error) {

      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Delete failed",
      });

    }

  };

  const totalPages = Math.max(1, Math.ceil(residents.length / itemsPerPage));

  const currentResidents = residents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  if (loading) {


    return (
      <div className="flex justify-center items-center h-screen">
        <h1 className="text-2xl font-bold text-cyan-700">
          Loading Residents...
        </h1>
      </div>
    );

  }

  return (

    <div className="flex min-h-screen bg-cyan-50">

      <Sidebar isOpen={isSidebarOpen} onNavigate={() => setIsSidebarOpen(false)} />

      <div className={`flex-1 ${isSidebarOpen ? 'main-with-sidebar' : ''}`}>

        <Navbar
          toggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          sidebarOpen={isSidebarOpen}
        />

        <div className="p-8">

          <div className="flex justify-between items-center mb-8">

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white px-5 py-3 rounded-xl shadow-lg"
            >
              <FaPlus />
              Add Resident
            </button>

          </div>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">

            <table className="w-full">
              <thead className="bg-cyan-700 text-white">
                <tr>
                  <th className="p-4 text-left">Name</th>
                  <th className="text-left">Email</th>
                  <th className="text-left">Phone</th>
                  <th className="text-left">Role</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>

              <tbody>

                {currentResidents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-gray-500">
                      No residents found.
                    </td>
                  </tr>
                )}


                {currentResidents.map((resident) => (



                  <tr
                    key={resident.id}
                    className="border-b hover:bg-cyan-50 transition"
                  >

                    <td className="p-4">
                      {resident.username}
                    </td>

                    <td>
                      {resident.email}
                    </td>

                    <td>
                      {resident.phone}
                    </td>

                    <td>

                      <span className={`px-3 py-1 rounded-full text-sm font-semibold
                        ${
                          resident.role === "admin"
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                        }
                      `}>

                        {resident.role}

                      </span>

                    </td>

                    <td>

                      <div className="flex justify-center gap-3">

                        <button
                          onClick={() => openEditModal(resident)}
                          className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg"
                        >
                          <FaEdit />
                        </button>

                        <button
                          onClick={() => handleDelete(resident.id)}
                          className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg"
                        >
                          <FaTrash />
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            {/* Bottom pagination (always visible) */}
            <div className="p-4 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Page{" "}
                <span className="font-semibold">{currentPage}</span>{" "}
                of{" "}
                <span className="font-semibold">{totalPages}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-lg bg-cyan-600 text-white disabled:opacity-50"
                >
                  Prev
                </button>

                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-lg bg-cyan-600 text-white disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>

          </div>


        </div>

      </div>

      {showModal && (

        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white w-full max-w-md rounded-2xl p-8 shadow-2xl relative">

            <button
              onClick={closeModal}
              className="absolute right-4 top-4 text-gray-500 hover:text-red-500"
            >
              <FaTimes />
            </button>

            <h2 className="text-2xl font-bold text-cyan-800 mb-6">

              {isEditing
                ? "Edit Resident"
                : "Add Resident"}

            </h2>

            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >

              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Username"
                className="w-full border rounded-xl px-4 py-3"
              />

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
                className="w-full border rounded-xl px-4 py-3"
              />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                className="w-full border rounded-xl px-4 py-3"
              />

              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone"
                className="w-full border rounded-xl px-4 py-3"
              />

              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full border rounded-xl px-4 py-3"
              >
                <option value="resident">
                  Resident
                </option>

                <option value="admin">
                  Admin
                </option>
              </select>

              <div className="flex items-center justify-between gap-4">

                <button
                  type="button"
                  onClick={closeModal}
                  className="bg-orange-600 hover:bg-orange-700 text-gray-800 py-3 px-6 rounded-xl"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-xl"
                >
                  {isEditing ? "Update" : "Save"}
                </button>
              </div>

            </form>

          </div>

        </div>

      )}

    </div>

  );

}
