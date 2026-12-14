import { useState, useEffect } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [currentStatus, setCurrentStatus] = useState("available");
  const [statusMessage, setStatusMessage] = useState("");
  const [expectedReturnTime, setExpectedReturnTime] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [profilePicture, setProfilePicture] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");

  const [profileForm, setProfileForm] = useState({
    name: "",
    qualifications: "",
    specialization: "",
    experience: "",
    hospitalName: "",
    consultationFee: "",
  });

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const displayName = (user?.name || "").replace(/^Dr\.?\s+/i, "");

  const fetchAppointments = async () => {
    try {
      const response = await API.get("/appointment/doctor");
      setAppointments(response.data.appointments);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchDoctorProfile = async () => {
    try {
      const response = await API.get("/doctor/me");
      const doctor = response.data.doctor;

      setDoctorProfile(doctor);
      setCurrentStatus(doctor.currentStatus || "available");
      setStatusMessage(doctor.statusMessage || "");

      setExpectedReturnTime(
        doctor.expectedReturnTime
          ? new Date(doctor.expectedReturnTime).toISOString().slice(0, 16)
          : "",
      );
    } catch (error) {
      console.log(error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleEditProfile = () => {
    setProfileForm({
      name: doctorProfile?.name || "",
      qualifications: doctorProfile?.qualifications?.join(", ") || "",
      specialization: doctorProfile?.specialization || "",
      experience: doctorProfile?.experience ?? "",
      hospitalName: doctorProfile?.hospitalName || "",
      consultationFee: doctorProfile?.consultationFee ?? "",
    });

    setIsEditingProfile(true);
  };
  // save profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    try {
      const updatedData = {
        ...profileForm,
        qualifications: profileForm.qualifications
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item !== ""),
        experience: Number(profileForm.experience),
        consultationFee: Number(profileForm.consultationFee),
      };

      const formData = new FormData();

      Object.entries(updatedData).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (profilePicture) {
        formData.append("profilePicture", profilePicture);
      }

      const response = await API.patch("/doctor/profile", formData);

      setDoctorProfile(response.data.doctor);

      setIsEditingProfile(false);

      alert("Profile updated successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update profile");
    }
  };
  // profile changing
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCompleteAppointment = async (appointmentId) => {
    try {
      const response = await API.patch("/appointment/complete", {
        appointmentId,
      });

      alert(response.data.message);
      fetchAppointments();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to complete appointment");
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();

    try {
      const response = await API.patch("/doctor/status", {
        currentStatus,
        statusMessage,
        expectedReturnTime: expectedReturnTime || null,
      });

      setDoctorProfile(response.data.doctor);
      alert(response.data.message);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update status");
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchDoctorProfile();
  }, []);

  useEffect(() => {
    if (!doctorProfile?._id) return;

    const socket = io("http://localhost:5000");

    socket.on("queueUpdated", (data) => {
      if (String(data.doctorId) === String(doctorProfile._id)) {
        API.get("/appointment/doctor")
          .then((response) => {
            setAppointments(response.data.appointments);
          })
          .catch((error) => {
            console.log(error);
          });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [doctorProfile?._id]);

  const bookedCount = appointments.filter(
    (item) => item.status === "booked",
  ).length;

  const completedCount = appointments.filter(
    (item) => item.status === "completed",
  ).length;

  const cancelledCount = appointments.filter(
    (item) => item.status === "cancelled",
  ).length;

  const filteredAppointments = appointments.filter((appointment) => {
    const patientName = appointment.patientId?.name || "";
    const patientEmail = appointment.patientId?.email || "";

    const matchesSearch =
      patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patientEmail.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || appointment.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const statusLabels = {
    available: "Available",
    in_ot: "In Operation Theatre",
    in_labour_room: "In Labour Room",
    emergency: "Emergency",
    on_break: "On Break",
    unavailable: "Unavailable",
  };

  const statusColor =
    currentStatus === "available"
      ? "bg-[#DDF8F8] text-[#087E87]"
      : currentStatus === "emergency"
        ? "bg-red-100 text-red-700"
        : "bg-[#FFF4D6] text-[#956500]";

  const getAppointmentColor = (status) => {
    if (status === "completed") return "bg-[#DDF8F8] text-[#087E87]";
    if (status === "cancelled") return "bg-red-100 text-red-700";
    return "bg-[#E8EDFF] text-[#253B7A]";
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] md:flex">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-blue-950 text-white md:min-h-screen md:fixed md:inset-y-0 md:left-0 flex flex-col">
        <div className="px-7 py-7 border-b border-blue-900">
          <h1 className="text-2xl font-bold tracking-wide">
            Queue<span className="text-cyan-400">Less</span>
          </h1>
          <p className="text-blue-300 text-xs mt-1">
            Hospital Management System
          </p>
        </div>

        <div className="p-6 border-b border-blue-900">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-cyan-500 flex items-center justify-center text-xl font-bold text-blue-950">
            {doctorProfile?.profilePicture?.url ? (
              <img
                src={doctorProfile.profilePicture.url}
                alt="Doctor Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || "D"
            )}
          </div>
          <h3 className="font-semibold mt-3">Dr. {displayName}</h3>
          <p className="text-xs text-blue-300 mt-1">
            {doctorProfile?.specialization || "Doctor"}
          </p>
        </div>
        <nav className="p-4 space-y-2 flex-1">
          <button
            onClick={() => setActiveSection("overview")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${
              activeSection === "overview"
                ? "bg-blue-800 text-white font-medium"
                : "text-blue-200 hover:bg-blue-900 hover:text-white"
            }`}
          >
            <span>▦</span> Dashboard
          </button>

          <button
            onClick={() => setActiveSection("appointments")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${
              activeSection === "appointments"
                ? "bg-blue-800 text-white font-medium"
                : "text-blue-200 hover:bg-blue-900 hover:text-white"
            }`}
          >
            <span>▤</span> Appointments
          </button>

          <button
            onClick={() => setActiveSection("status")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${
              activeSection === "status"
                ? "bg-blue-800 text-white font-medium"
                : "text-blue-200 hover:bg-blue-900 hover:text-white"
            }`}
          >
            <span>◉</span> Manage Status
          </button>

          <button
            onClick={() => setActiveSection("profile")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${
              activeSection === "profile"
                ? "bg-blue-800 text-white font-medium"
                : "text-blue-200 hover:bg-blue-900 hover:text-white"
            }`}
          >
            <span>♙</span> My Profile
          </button>
        </nav>

        <div className="p-4 border-t border-blue-900">
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-3 rounded-lg text-red-300 hover:bg-red-950"
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 min-w-0 bg-[#F4F7FC]">
        {/* Topbar */}
        <header className="bg-white border-b border-[#E5EAF3] px-5 md:px-10 py-5 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Doctor Dashboard
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage your appointments and availability
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`text-xs md:text-sm px-3 py-2 rounded-full font-semibold ${statusColor}`}
            >
              {statusLabels[currentStatus] || currentStatus}
            </span>
            <div className="hidden sm:flex w-10 h-10 rounded-full overflow-hidden bg-blue-100 text-blue-950 items-center justify-center font-bold">
              {doctorProfile?.profilePicture?.url ? (
                <img
                  src={doctorProfile.profilePicture.url}
                  alt="Doctor Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "D"
              )}
            </div>
          </div>
        </header>

        <div className="p-5 md:p-10 space-y-8">
          {activeSection === "overview" && (
            <div>
              {/* Overview */}
              <section id="overview">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-800">
                    Welcome back, Dr. {displayName}
                  </h2>
                  <p className="text-slate-500 mt-1">
                    Here's an overview of your appointments.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <p className="text-sm text-slate-500">Total Appointments</p>
                    <h3 className="text-3xl font-bold text-slate-800 mt-3">
                      {appointments.length}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2">
                      All appointments
                    </p>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <p className="text-sm text-slate-500">Booked</p>
                    <h3 className="text-3xl font-bold text-blue-700 mt-3">
                      {bookedCount}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2">
                      Awaiting consultation
                    </p>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <p className="text-sm text-slate-500">Completed</p>
                    <h3 className="text-3xl font-bold text-green-700 mt-3">
                      {completedCount}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2">
                      Consultations completed
                    </p>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <p className="text-sm text-slate-500">Cancelled</p>
                    <h3 className="text-3xl font-bold text-red-600 mt-3">
                      {cancelledCount}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2">
                      Cancelled appointments
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* appointment */}
          {activeSection === "appointments" && (
            <section
              id="appointments"
              className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-7"
            >
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    My Appointments
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    View and manage your patient appointments
                  </p>
                </div>

                <button
                  onClick={fetchAppointments}
                  className="border border-slate-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50"
                >
                  ↻ Refresh
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <input
                  type="text"
                  placeholder="Search patient name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 border border-slate-300 rounded-lg px-4 py-3"
                />

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="border border-slate-300 rounded-lg px-4 py-3"
                >
                  <option value="all">All Appointments</option>
                  <option value="booked">Booked</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-slate-500">
                    No matching appointments found.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-4 px-3">Patient</th>
                        <th className="py-4 px-3">Token</th>
                        <th className="py-4 px-3">Appointment Date</th>
                        <th className="py-4 px-3">Status</th>
                        <th className="py-4 px-3">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredAppointments.map((appointment) => (
                        <tr
                          key={appointment._id}
                          className="border-b border-slate-100"
                        >
                          <td className="py-4 px-3">
                            <p className="font-semibold text-slate-800">
                              {appointment.patientId?.name || "Patient"}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              {appointment.patientId?.email || "No email"}
                            </p>
                          </td>

                          <td className="py-4 px-3 font-semibold text-blue-950">
                            #{appointment.tokenNumber}
                          </td>

                          <td className="py-4 px-3 text-sm text-slate-600">
                            {new Date(
                              appointment.appointmentDate,
                            ).toLocaleString()}
                          </td>

                          <td className="py-4 px-3">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${getAppointmentColor(appointment.status)}`}
                            >
                              {appointment.status}
                            </span>
                          </td>

                          <td className="py-4 px-3">
                            {appointment.status === "booked" ? (
                              <button
                                onClick={() =>
                                  handleCompleteAppointment(appointment._id)
                                }
                                className="bg-green-700 text-white text-xs px-3 py-2 rounded-lg"
                              >
                                Complete
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">
                                No action
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeSection === "status" && (
            <>
              {/* Manage Status */}
              <section
                id="status"
                className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-7"
              >
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-slate-800">
                    Manage Availability
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Let patients know your current availability.
                  </p>
                </div>

                <form
                  onSubmit={handleUpdateStatus}
                  className="space-y-5 max-w-2xl"
                >
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Current Status
                    </label>

                    <select
                      value={currentStatus}
                      onChange={(e) => setCurrentStatus(e.target.value)}
                      className="w-full border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="available">Available</option>
                      <option value="in_ot">In Operation Theatre</option>
                      <option value="in_labour_room">In Labour Room</option>
                      <option value="emergency">Emergency</option>
                      <option value="on_break">On Break</option>
                      <option value="unavailable">Unavailable</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Status Message
                    </label>

                    <input
                      type="text"
                      value={statusMessage}
                      onChange={(e) => setStatusMessage(e.target.value)}
                      placeholder="Example: Attending an emergency"
                      className="w-full border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Expected Return Time
                    </label>

                    <input
                      type="datetime-local"
                      value={expectedReturnTime}
                      onChange={(e) => setExpectedReturnTime(e.target.value)}
                      className="w-full border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-blue-950 hover:bg-blue-900 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    Save Availability
                  </button>
                </form>
              </section>
            </>
          )}

          {activeSection === "profile" && (
            <div>
              {/* Doctor Profile */}

              <section
                id="profile"
                className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-7"
              >
                <h2 className="text-xl font-bold text-slate-800 mb-5">
                  My Profile
                </h2>

                {isEditingProfile ? (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    {/* Profile Picture Upload */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Change Profile Picture
                      </label>

                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setProfilePicture(e.target.files[0])}
                        className="w-full border rounded-lg p-3"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Doctor Name
                      </label>
                      <input
                        name="name"
                        value={profileForm.name}
                        onChange={handleProfileChange}
                        className="w-full border rounded-lg p-3"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Qualifications
                      </label>
                      <input
                        name="qualifications"
                        value={profileForm.qualifications}
                        onChange={handleProfileChange}
                        placeholder="MBBS, DNB, MD"
                        className="w-full border rounded-lg p-3"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Specialization
                      </label>
                      <input
                        name="specialization"
                        value={profileForm.specialization}
                        onChange={handleProfileChange}
                        className="w-full border rounded-lg p-3"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Experience (Years)
                      </label>
                      <input
                        type="number"
                        name="experience"
                        value={profileForm.experience}
                        onChange={handleProfileChange}
                        className="w-full border rounded-lg p-3"
                        min="0"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Hospital Name
                      </label>
                      <input
                        name="hospitalName"
                        value={profileForm.hospitalName}
                        onChange={handleProfileChange}
                        className="w-full border rounded-lg p-3"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Consultation Fee (₹)
                      </label>
                      <input
                        type="number"
                        name="consultationFee"
                        value={profileForm.consultationFee}
                        onChange={handleProfileChange}
                        className="w-full border rounded-lg p-3"
                        min="0"
                        required
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="bg-blue-950 text-white px-6 py-3 rounded-lg font-semibold"
                      >
                        Save Changes
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="border border-slate-300 px-6 py-3 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center">
                        {doctorProfile?.profilePicture?.url ? (
                          <img
                            src={doctorProfile.profilePicture.url}
                            alt="Doctor Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-2xl font-bold text-blue-950">
                            {user?.name?.charAt(0)?.toUpperCase() || "D"}
                          </span>
                        )}
                      </div>

                      <div>
                        <p className="font-bold text-lg text-slate-800">
                          Dr. {displayName}
                        </p>
                        <p className="text-sm text-slate-500">
                          {doctorProfile?.specialization || "Doctor"}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <p className="text-xs text-slate-500 uppercase">
                          Doctor Name
                        </p>
                        <p className="font-semibold mt-1">Dr. {displayName}</p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 uppercase">
                          Qualifications
                        </p>
                        <p className="font-semibold mt-1">
                          {doctorProfile?.qualifications?.join(", ") ||
                            "Not added"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 uppercase">
                          Specialization
                        </p>
                        <p className="font-semibold mt-1">
                          {doctorProfile?.specialization || "Not available"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 uppercase">
                          Experience
                        </p>
                        <p className="font-semibold mt-1">
                          {doctorProfile?.experience ?? 0} years
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 uppercase">
                          Hospital
                        </p>
                        <p className="font-semibold mt-1">
                          {doctorProfile?.hospitalName || "Not available"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 uppercase">
                          Consultation Fee
                        </p>
                        <p className="font-semibold mt-1">
                          {doctorProfile?.consultationFee != null
                            ? `₹${doctorProfile.consultationFee}`
                            : "Not available"}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleEditProfile}
                      className="mt-6 bg-blue-950 hover:bg-blue-900 text-white px-6 py-3 rounded-lg font-semibold"
                    >
                      Edit Profile
                    </button>
                  </>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default DoctorDashboard;
