import { useState, useEffect } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import {
  LayoutDashboard,
  CalendarDays,
  Clock3,
  UserRound,
  LogOut,
  Stethoscope,
  Users,
  CheckCircle2,
  XCircle,
  Activity,
  RefreshCw,
  Search,
  IndianRupee,
  ArrowRight,
  Camera,
  Save,
  X,
  BriefcaseMedical,
  Building2,
  GraduationCap,
  CalendarCheck,
  Settings2,
} from "lucide-react";

const normalizeDoctorName = (name = "") => {
  return name.replace(/^(?:Dr\.?\s*)+/i, "").trim();
};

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
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingStatus, setIsSavingStatus] = useState(false);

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
  const displayName = normalizeDoctorName(
    doctorProfile?.name || user?.name || "",
  );

  const fetchAppointments = async () => {
    try {
      const response = await API.get("/appointment/doctor");
      setAppointments(response.data.appointments || []);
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

      if (doctor.expectedReturnTime) {
        const date = new Date(doctor.expectedReturnTime);
        const localDate = new Date(
          date.getTime() - date.getTimezoneOffset() * 60000,
        );
        setExpectedReturnTime(localDate.toISOString().slice(0, 16));
      } else {
        setExpectedReturnTime("");
      }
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
      name: normalizeDoctorName(doctorProfile?.name || ""),
      qualifications: doctorProfile?.qualifications?.join(", ") || "",
      specialization: doctorProfile?.specialization || "",
      experience: doctorProfile?.experience ?? "",
      hospitalName: doctorProfile?.hospitalName || "",
      consultationFee: doctorProfile?.consultationFee ?? "",
    });

    setProfilePicture(null);
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);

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
      setProfilePicture(null);
      setIsEditingProfile(false);

      alert("Profile updated successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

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
    setIsSavingStatus(true);

    try {
      const response = await API.patch("/doctor/status", {
        currentStatus,
        statusMessage,
        expectedReturnTime: expectedReturnTime
          ? new Date(expectedReturnTime).toISOString()
          : null,
      });

      setDoctorProfile(response.data.doctor);
      alert(response.data.message || "Availability updated successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update status");
    } finally {
      setIsSavingStatus(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchDoctorProfile();
  }, []);

  useEffect(() => {
    if (!doctorProfile?._id) return;

    const socket = io("http://localhost:5000");

    const handleQueueUpdate = (data) => {
      if (String(data.doctorId) === String(doctorProfile._id)) {
        fetchAppointments();
      }
    };

    socket.on("queueUpdated", handleQueueUpdate);

    return () => {
      socket.off("queueUpdated", handleQueueUpdate);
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

  const filteredAppointments = appointments
    .filter((appointment) => {
      const patientName = appointment.patientId?.name || "";
      const patientEmail = appointment.patientId?.email || "";

      const matchesSearch =
        patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patientEmail.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        filterStatus === "all" || appointment.status === filterStatus;

      return matchesSearch && matchesStatus;
    })
    .sort(
      (a, b) =>
        new Date(b.appointmentDate).getTime() -
        new Date(a.appointmentDate).getTime(),
    );

  const statusLabels = {
    available: "Available",
    in_ot: "In Operation Theatre",
    in_labour_room: "In Labour Room",
    emergency: "Emergency",
    on_break: "On Break",
    unavailable: "Unavailable",
  };

  const getStatusStyle = (status) => {
    if (status === "available") {
      return "bg-[#E5F5F2] text-[#147D80]";
    }

    if (status === "emergency") {
      return "bg-red-50 text-red-600";
    }

    if (status === "on_break") {
      return "bg-amber-50 text-amber-700";
    }

    return "bg-gray-100 text-gray-600";
  };

  const getAppointmentColor = (status) => {
    if (status === "completed") {
      return "bg-[#E5F5F2] text-[#147D80]";
    }

    if (status === "cancelled") {
      return "bg-red-50 text-red-600";
    }

    return "bg-blue-50 text-blue-700";
  };

  const menuItems = [
    {
      id: "overview",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "appointments",
      label: "Appointments",
      icon: CalendarDays,
    },
    {
      id: "status",
      label: "Manage Status",
      icon: Activity,
    },
    {
      id: "profile",
      label: "My Profile",
      icon: UserRound,
    },
  ];

  const stats = [
    {
      title: "Total Appointments",
      value: appointments.length,
      description: "All appointments",
      icon: CalendarCheck,
    },
    {
      title: "Booked",
      value: bookedCount,
      description: "Awaiting consultation",
      icon: Clock3,
    },
    {
      title: "Completed",
      value: completedCount,
      description: "Consultations completed",
      icon: CheckCircle2,
    },
    {
      title: "Cancelled",
      value: cancelledCount,
      description: "Cancelled appointments",
      icon: XCircle,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F2FAF9] text-[#123C43] md:flex">
      {/* Sidebar */}
      <aside className="flex w-full flex-col bg-[#123C43] text-white md:fixed md:inset-y-0 md:left-0 md:w-64">
        {/* Brand */}
        <div className="border-b border-white/10 px-7 py-7">
          <h1 className="text-2xl font-extrabold tracking-tight">
            <span className="text-white">Queue</span>
            <span className="text-[#8DD8CE]">Less</span>
            <span className="text-[#20A5A1]">.</span>
          </h1>
          <p className="mt-1 text-xs text-[#B8D5D2]">
            Hospital Management System
          </p>
        </div>

        {/* Doctor Identity */}
        <div className="flex items-center gap-3 border-b border-white/10 p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#20A5A1] text-lg font-bold text-[#123C43]">
            {doctorProfile?.profilePicture?.url ? (
              <img
                src={doctorProfile.profilePicture.url}
                alt="Doctor profile"
                className="h-full w-full object-cover"
              />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || "D"
            )}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold">{displayName}</h3>
            <p className="mt-1 truncate text-xs text-[#B8D5D2]">
              {doctorProfile?.specialization || "Doctor"}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 gap-2 overflow-x-auto p-4 md:flex-col">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  activeSection === item.id
                    ? "bg-[#20A5A1] text-white shadow-sm"
                    : "text-[#C6E9E3] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/10 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-200 transition hover:bg-red-500/10 hover:text-white"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="min-w-0 flex-1 md:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#DCEAE7] bg-white/95 px-5 py-5 backdrop-blur-md md:px-10">
          <div>
            <h2 className="text-xl font-bold text-[#123C43]">
              {menuItems.find((item) => item.id === activeSection)?.label}
            </h2>
            <p className="mt-1 text-xs text-[#789194] md:text-sm">
              Manage your practice and patient appointments
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-2 text-xs font-bold ${getStatusStyle(
                currentStatus,
              )}`}
            >
              {statusLabels[currentStatus] || currentStatus}
            </span>

            <div className="hidden h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#E5F5F2] font-bold text-[#147D80] sm:flex">
              {doctorProfile?.profilePicture?.url ? (
                <img
                  src={doctorProfile.profilePicture.url}
                  alt="Doctor"
                  className="h-full w-full object-cover"
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "D"
              )}
            </div>
          </div>
        </header>

        <div className="space-y-8 p-5 md:p-10">
          {/* OVERVIEW */}
          {activeSection === "overview" && (
            <>
              <section>
                <div className="mb-7">
                  <p className="mb-2 text-sm font-semibold text-[#147D80]">
                    YOUR PRACTICE AT A GLANCE
                  </p>

                  <h1 className="text-3xl font-extrabold tracking-tight text-[#123C43] md:text-4xl">
                    Welcome back, Dr. {displayName}.
                  </h1>

                  <p className="mt-3 text-sm text-[#789194] md:text-base">
                    Here's what's happening with your appointments today.
                  </p>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div
                        key={stat.title}
                        className="rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm transition hover:shadow-md"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-[#789194]">
                            {stat.title}
                          </p>

                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                            <Icon size={21} />
                          </div>
                        </div>

                        <h3 className="mt-5 text-3xl font-extrabold text-[#123C43]">
                          {stat.value}
                        </h3>

                        <p className="mt-2 text-xs text-[#789194]">
                          {stat.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Quick Actions */}
              <section>
                <div className="mb-5">
                  <h2 className="text-xl font-bold text-[#123C43]">
                    Quick actions
                  </h2>
                  <p className="mt-1 text-sm text-[#789194]">
                    Manage your daily work from here.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <button
                    onClick={() => setActiveSection("appointments")}
                    className="group flex items-center justify-between rounded-2xl border border-[#DCEAE7] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                        <CalendarDays size={22} />
                      </div>
                      <div>
                        <p className="font-bold text-[#123C43]">
                          View appointments
                        </p>
                        <p className="mt-1 text-xs text-[#789194]">
                          Manage your patients
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      size={19}
                      className="text-[#789194] transition group-hover:translate-x-1 group-hover:text-[#147D80]"
                    />
                  </button>

                  <button
                    onClick={() => setActiveSection("status")}
                    className="group flex items-center justify-between rounded-2xl border border-[#DCEAE7] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                        <Activity size={22} />
                      </div>
                      <div>
                        <p className="font-bold text-[#123C43]">
                          Update availability
                        </p>
                        <p className="mt-1 text-xs text-[#789194]">
                          Change your current status
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      size={19}
                      className="text-[#789194] transition group-hover:translate-x-1 group-hover:text-[#147D80]"
                    />
                  </button>

                  <button
                    onClick={() => setActiveSection("profile")}
                    className="group flex items-center justify-between rounded-2xl border border-[#DCEAE7] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                        <UserRound size={22} />
                      </div>
                      <div>
                        <p className="font-bold text-[#123C43]">
                          Manage profile
                        </p>
                        <p className="mt-1 text-xs text-[#789194]">
                          Update your information
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      size={19}
                      className="text-[#789194] transition group-hover:translate-x-1 group-hover:text-[#147D80]"
                    />
                  </button>
                </div>
              </section>

              {/* Recent Appointments */}
              <section className="rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-[#123C43]">
                      Recent appointments
                    </h2>
                    <p className="mt-1 text-sm text-[#789194]">
                      Your latest patient bookings.
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveSection("appointments")}
                    className="flex items-center gap-2 text-sm font-semibold text-[#147D80] hover:text-[#123C43]"
                  >
                    View all <ArrowRight size={16} />
                  </button>
                </div>

                {appointments.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#789194]">
                    No appointments available yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {[...appointments]
                      .sort(
                        (a, b) =>
                          new Date(b.appointmentDate) -
                          new Date(a.appointmentDate),
                      )
                      .slice(0, 4)
                      .map((appointment) => (
                        <div
                          key={appointment._id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F2FAF9] p-4"
                        >
                          <div>
                            <p className="font-semibold text-[#123C43]">
                              {appointment.patientId?.name || "Patient"}
                            </p>
                            <p className="mt-1 text-xs text-[#789194]">
                              Token #{appointment.tokenNumber} ·{" "}
                              {new Date(
                                appointment.appointmentDate,
                              ).toLocaleString("en-IN")}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-bold ${getAppointmentColor(
                              appointment.status,
                            )}`}
                          >
                            {appointment.status}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* APPOINTMENTS */}
          {activeSection === "appointments" && (
            <section className="rounded-2xl border border-[#DCEAE7] bg-white p-5 shadow-sm md:p-7">
              <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <h2 className="text-xl font-bold text-[#123C43]">
                    My appointments
                  </h2>
                  <p className="mt-1 text-sm text-[#789194]">
                    View and manage your patient appointments.
                  </p>
                </div>

                <button
                  onClick={fetchAppointments}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#DCEAE7] px-4 py-2.5 text-sm font-semibold text-[#527477] transition hover:bg-[#F2FAF9]"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>

              {/* Search and Filter */}
              <div className="mb-6 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
                  />
                  <input
                    type="text"
                    placeholder="Search patient name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-xl border border-[#DCEAE7] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
                  />
                </div>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="rounded-xl border border-[#DCEAE7] bg-white px-4 py-3 text-sm text-[#527477] outline-none focus:border-[#147D80]"
                >
                  <option value="all">All appointments</option>
                  <option value="booked">Booked</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className="py-14 text-center">
                  <CalendarDays size={36} className="mx-auto text-[#147D80]" />
                  <p className="mt-4 font-semibold text-[#123C43]">
                    No matching appointments
                  </p>
                  <p className="mt-1 text-sm text-[#789194]">
                    Try changing your search or filter.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left">
                    <thead>
                      <tr className="border-b border-[#DCEAE7] text-xs uppercase tracking-wider text-[#789194]">
                        <th className="px-3 py-4 font-semibold">Patient</th>
                        <th className="px-3 py-4 font-semibold">Token</th>
                        <th className="px-3 py-4 font-semibold">Date</th>
                        <th className="px-3 py-4 font-semibold">Status</th>
                        <th className="px-3 py-4 font-semibold">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredAppointments.map((appointment) => (
                        <tr
                          key={appointment._id}
                          className="border-b border-[#E8F0EF] transition hover:bg-[#F8FCFB]"
                        >
                          <td className="px-3 py-5">
                            <p className="font-semibold text-[#123C43]">
                              {appointment.patientId?.name || "Patient"}
                            </p>
                            <p className="mt-1 text-xs text-[#789194]">
                              {appointment.patientId?.email || "No email"}
                            </p>
                          </td>

                          <td className="px-3 py-5 font-bold text-[#147D80]">
                            #{appointment.tokenNumber}
                          </td>

                          <td className="px-3 py-5 text-sm text-[#527477]">
                            {new Date(
                              appointment.appointmentDate,
                            ).toLocaleString("en-IN")}
                          </td>

                          <td className="px-3 py-5">
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-bold ${getAppointmentColor(
                                appointment.status,
                              )}`}
                            >
                              {appointment.status}
                            </span>
                          </td>

                          <td className="px-3 py-5">
                            {appointment.status === "booked" ? (
                              <button
                                onClick={() =>
                                  handleCompleteAppointment(appointment._id)
                                }
                                className="rounded-lg bg-[#147D80] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#123C43]"
                              >
                                Complete
                              </button>
                            ) : (
                              <span className="text-xs text-[#789194]">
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

          {/* MANAGE STATUS */}
          {activeSection === "status" && (
            <section className="max-w-3xl rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm md:p-8">
              <div className="mb-7">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                  <Activity size={23} />
                </div>

                <h2 className="text-2xl font-bold text-[#123C43]">
                  Manage availability
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#789194]">
                  Keep patients informed about your availability and expected
                  return time.
                </p>
              </div>

              <div className="mb-7 flex items-center justify-between rounded-xl bg-[#F2FAF9] p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#789194]">
                    Current status
                  </p>
                  <p className="mt-1 font-bold text-[#123C43]">
                    {statusLabels[currentStatus] || currentStatus}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-2 text-xs font-bold ${getStatusStyle(
                    currentStatus,
                  )}`}
                >
                  {currentStatus === "available"
                    ? "AVAILABLE"
                    : "STATUS UPDATED"}
                </span>
              </div>

              <form onSubmit={handleUpdateStatus} className="space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                    Current status
                  </label>

                  <select
                    value={currentStatus}
                    onChange={(e) => {
                      setCurrentStatus(e.target.value);
                      setExpectedReturnTime("");
                    }}
                    className="w-full rounded-xl border border-[#DCEAE7] bg-white p-3.5 text-sm outline-none transition focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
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
                  <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                    Status message
                  </label>

                  <input
                    type="text"
                    value={statusMessage}
                    onChange={(e) => setStatusMessage(e.target.value)}
                    placeholder="Example: Attending an emergency"
                    className="w-full rounded-xl border border-[#DCEAE7] p-3.5 text-sm outline-none transition focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
                  />

                  <p className="mt-2 text-xs text-[#789194]">
                    This message helps patients understand your current status.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                    Expected return time
                  </label>

                  <input
                    type="datetime-local"
                    value={expectedReturnTime}
                    onChange={(e) => setExpectedReturnTime(e.target.value)}
                    className="w-full rounded-xl border border-[#DCEAE7] p-3.5 text-sm outline-none transition focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSavingStatus}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#147D80] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#123C43] disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
                >
                  <Save size={17} />
                  {isSavingStatus ? "Saving..." : "Save availability"}
                </button>
              </form>
            </section>
          )}

          {/* MY PROFILE */}
          {activeSection === "profile" && (
            <section className="max-w-4xl rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm md:p-8">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#123C43]">
                    My profile
                  </h2>
                  <p className="mt-2 text-sm text-[#789194]">
                    Manage your professional information.
                  </p>
                </div>

                {!isEditingProfile && (
                  <button
                    onClick={handleEditProfile}
                    className="flex items-center gap-2 rounded-xl bg-[#147D80] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#123C43]"
                  >
                    <Settings2 size={17} />
                    Edit profile
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  {/* Picture Upload */}
                  <div className="rounded-2xl bg-[#F2FAF9] p-5">
                    <div className="flex flex-wrap items-center gap-5">
                      <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-[#DCEAE7] text-[#147D80]">
                        {profilePicture ? (
                          <img
                            src={URL.createObjectURL(profilePicture)}
                            alt="Selected profile"
                            className="h-full w-full object-cover"
                          />
                        ) : doctorProfile?.profilePicture?.url ? (
                          <img
                            src={doctorProfile.profilePicture.url}
                            alt="Doctor profile"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound size={35} />
                        )}
                      </div>

                      <div className="flex-1">
                        <p className="font-bold text-[#123C43]">
                          Profile picture
                        </p>
                        <p className="mt-1 text-xs text-[#789194]">
                          Choose an image to update your profile photo.
                        </p>

                        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#C6E9E3] bg-white px-4 py-2 text-sm font-semibold text-[#147D80] transition hover:bg-[#E5F5F2]">
                          <Camera size={16} />
                          Choose image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              setProfilePicture(e.target.files?.[0] || null)
                            }
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                        Doctor name
                      </label>
                      <input
                        name="name"
                        value={profileForm.name}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-[#DCEAE7] p-3.5 text-sm outline-none focus:border-[#147D80]"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                        Qualifications
                      </label>
                      <input
                        name="qualifications"
                        value={profileForm.qualifications}
                        onChange={handleProfileChange}
                        placeholder="MBBS, DNB, MD"
                        className="w-full rounded-xl border border-[#DCEAE7] p-3.5 text-sm outline-none focus:border-[#147D80]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                        Specialization
                      </label>
                      <input
                        name="specialization"
                        value={profileForm.specialization}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-[#DCEAE7] p-3.5 text-sm outline-none focus:border-[#147D80]"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                        Experience (years)
                      </label>
                      <input
                        type="number"
                        name="experience"
                        value={profileForm.experience}
                        onChange={handleProfileChange}
                        min="0"
                        className="w-full rounded-xl border border-[#DCEAE7] p-3.5 text-sm outline-none focus:border-[#147D80]"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                        Hospital name
                      </label>
                      <input
                        name="hospitalName"
                        value={profileForm.hospitalName}
                        onChange={handleProfileChange}
                        className="w-full rounded-xl border border-[#DCEAE7] p-3.5 text-sm outline-none focus:border-[#147D80]"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                        Consultation fee (₹)
                      </label>
                      <input
                        type="number"
                        name="consultationFee"
                        value={profileForm.consultationFee}
                        onChange={handleProfileChange}
                        min="0"
                        className="w-full rounded-xl border border-[#DCEAE7] p-3.5 text-sm outline-none focus:border-[#147D80]"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 border-t border-[#E8F0EF] pt-5">
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="flex items-center gap-2 rounded-xl bg-[#147D80] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#123C43] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Save size={17} />
                      {isSavingProfile ? "Saving..." : "Save changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingProfile(false);
                        setProfilePicture(null);
                      }}
                      className="flex items-center gap-2 rounded-xl border border-[#DCEAE7] px-6 py-3 text-sm font-semibold text-[#527477] transition hover:bg-[#F2FAF9]"
                    >
                      <X size={17} />
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* Profile identity */}
                  <div className="mb-8 flex flex-wrap items-center gap-5 rounded-2xl bg-[#F2FAF9] p-5">
                    <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-[#DCEAE7] text-[#147D80]">
                      {doctorProfile?.profilePicture?.url ? (
                        <img
                          src={doctorProfile.profilePicture.url}
                          alt="Doctor profile"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound size={42} />
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-[#123C43]">
                        Dr. {displayName}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[#147D80]">
                        {doctorProfile?.specialization || "Doctor"}
                      </p>
                      <p className="mt-2 text-xs text-[#789194]">
                        {doctorProfile?.hospitalName || "Hospital not added"}
                      </p>
                    </div>
                  </div>

                  {/* Profile Details */}
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="rounded-xl border border-[#E8F0EF] p-5">
                      <div className="flex items-center gap-2 text-[#147D80]">
                        <UserRound size={18} />
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#789194]">
                          Doctor name
                        </p>
                      </div>
                      <p className="mt-3 font-bold text-[#123C43]">
                        Dr. {displayName}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E8F0EF] p-5">
                      <div className="flex items-center gap-2 text-[#147D80]">
                        <GraduationCap size={18} />
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#789194]">
                          Qualifications
                        </p>
                      </div>
                      <p className="mt-3 font-bold text-[#123C43]">
                        {doctorProfile?.qualifications?.join(", ") ||
                          "Not added"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E8F0EF] p-5">
                      <div className="flex items-center gap-2 text-[#147D80]">
                        <Stethoscope size={18} />
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#789194]">
                          Specialization
                        </p>
                      </div>
                      <p className="mt-3 font-bold text-[#123C43]">
                        {doctorProfile?.specialization || "Not available"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E8F0EF] p-5">
                      <div className="flex items-center gap-2 text-[#147D80]">
                        <BriefcaseMedical size={18} />
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#789194]">
                          Experience
                        </p>
                      </div>
                      <p className="mt-3 font-bold text-[#123C43]">
                        {doctorProfile?.experience ?? 0} years
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E8F0EF] p-5">
                      <div className="flex items-center gap-2 text-[#147D80]">
                        <Building2 size={18} />
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#789194]">
                          Hospital
                        </p>
                      </div>
                      <p className="mt-3 font-bold text-[#123C43]">
                        {doctorProfile?.hospitalName || "Not available"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E8F0EF] p-5">
                      <div className="flex items-center gap-2 text-[#147D80]">
                        <IndianRupee size={18} />
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#789194]">
                          Consultation fee
                        </p>
                      </div>
                      <p className="mt-3 font-bold text-[#123C43]">
                        {doctorProfile?.consultationFee != null
                          ? `₹${doctorProfile.consultationFee}`
                          : "Not available"}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* Footer */}
          <footer className="border-t border-[#DCEAE7] pt-7 text-center">
            <p className="text-lg font-extrabold tracking-tight">
              <span className="text-black">Queue</span>
              <span className="text-[#147D80]">Less</span>
              <span className="text-[#20A5A1]">.</span>
            </p>
            <p className="mt-2 text-xs text-[#789194]">
              Better care. Less waiting.
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default DoctorDashboard;
