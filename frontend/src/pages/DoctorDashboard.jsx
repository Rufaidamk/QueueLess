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
  Menu,
  ChevronLeft,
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
  const [removeProfilePicture, setRemoveProfilePicture] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const [isSavingPicture, setIsSavingPicture] = useState(false);
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);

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
    setRemoveProfilePicture(false);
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

      formData.append("removeProfilePicture", removeProfilePicture);

      if (profilePicture) {
        formData.append("profilePicture", profilePicture);
      }

      const response = await API.patch("/doctor/profile", formData);

      setDoctorProfile(response.data.doctor);
      setProfilePicture(null);
      setRemoveProfilePicture(false);
      setIsEditingProfile(false);

      alert("Profile updated successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Change or remove the photo straight from the profile card
  const updatePicture = async ({ file = null, remove = false }) => {
    setShowPhotoMenu(false);
    if (remove && !window.confirm("Remove your profile photo?")) return;

    setIsSavingPicture(true);

    try {
      const formData = new FormData();
      formData.append("name", doctorProfile?.name || "");
      formData.append(
        "qualifications",
        (doctorProfile?.qualifications || []).join(", "),
      );
      formData.append("specialization", doctorProfile?.specialization || "");
      formData.append("experience", doctorProfile?.experience ?? 0);
      formData.append("hospitalName", doctorProfile?.hospitalName || "");
      formData.append("consultationFee", doctorProfile?.consultationFee ?? 0);
      formData.append("removeProfilePicture", remove);

      if (file) {
        formData.append("profilePicture", file);
      }

      const response = await API.patch("/doctor/profile", formData);
      setDoctorProfile(response.data.doctor);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update photo");
    } finally {
      setIsSavingPicture(false);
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

  const handleMissed = async (appointmentId) => {
    if (!window.confirm("Mark this patient as did not arrive?")) return;

    try {
      await API.patch("/appointment/missed", { appointmentId });
      fetchAppointments();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update appointment");
    }
  };

  const handleToggleBreak = async () => {
    const goingOnBreak = currentStatus === "available";

    try {
      const response = await API.patch("/doctor/status", {
        currentStatus: goingOnBreak ? "on_break" : "available",
        statusMessage: goingOnBreak ? "On a short break" : "",
        expectedReturnTime: null,
      });

      const doctor = response.data.doctor;
      setDoctorProfile(doctor);
      setCurrentStatus(doctor.currentStatus);
      setStatusMessage(doctor.statusMessage || "");
      setExpectedReturnTime("");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update status");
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

    const socket = io(import.meta.env.VITE_API_URL.replace("/api", ""));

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

  // Today's queue, in token order
  const todays = appointments.filter(
    (item) =>
      new Date(item.appointmentDate).toDateString() ===
      new Date().toDateString(),
  );
  const [currentPatient, ...upNext] = todays
    .filter((item) => item.status === "booked")
    .sort(
      (a, b) =>
        a.tokenNumber - b.tokenNumber ||
        new Date(a.appointmentDate) - new Date(b.appointmentDate),
    );

  const clinicStats = [
    [upNext.length, "Waiting"],
    [todays.filter((item) => item.status === "completed").length, "Seen today"],
    ["15 min", "Average consultation"],
    [
      todays.filter((item) => item.status === "missed").length,
      "Did not arrive",
    ],
  ];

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

   return "bg-[#E5F5F2] text-[#147D80]";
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

      {/* Desktop Sidebar */}
      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:w-64 md:flex-col bg-[#123C43] text-white">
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
            <h3 className="truncate text-sm font-bold">Dr. {displayName}</h3>
            <p className="mt-1 truncate text-xs text-[#B8D5D2]">
              {doctorProfile?.specialization || "Doctor"}
            </p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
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

        <div className="border-t border-white/10 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-200 hover:bg-red-500/10 hover:text-white"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#DCEAE7] bg-white px-5 py-4 md:hidden">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            <span className="text-[#123C43]">Queue</span>
            <span className="text-[#147D80]">Less</span>
            <span className="text-[#20A5A1]">.</span>
          </h1>
          <p className="text-[10px] text-[#789194]">Doctor Dashboard</p>
        </div>

        <button
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={isMobileMenuOpen}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]"
        >
          {isMobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            aria-label="Close navigation"
            onClick={() => setIsMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

          <aside className="absolute right-0 top-0 flex h-full w-[82%] max-w-xs flex-col bg-[#123C43] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold">
                  <span>Queue</span>
                  <span className="text-[#8DD8CE]">Less</span>
                  <span className="text-[#20A5A1]">.</span>
                </h2>
                <p className="mt-1 text-xs text-[#B8D5D2]">Navigation</p>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-2 text-[#B8D5D2] hover:bg-white/10"
              >
                <X size={22} />
              </button>
            </div>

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
                <p className="truncate text-sm font-bold">Dr. {displayName}</p>
                <p className="truncate text-xs text-[#B8D5D2]">
                  {doctorProfile?.specialization || "Doctor"}
                </p>
              </div>
            </div>

            <nav className="flex-1 space-y-2 overflow-y-auto p-4">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSection(item.id);
                      setIsMobileMenuOpen(false);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                      activeSection === item.id
                        ? "bg-[#20A5A1] text-white"
                        : "text-[#C6E9E3] hover:bg-white/10"
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-white/10 p-4">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-200 hover:bg-red-500/10"
              >
                <LogOut size={19} />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1 md:ml-64">
        {/* Main Topbar */}
        <header className="sticky top-0 z-30 hidden items-center justify-between border-b border-[#DCEAE7] bg-white/95 px-5 py-5 backdrop-blur-md md:flex md:px-10">
          <div>
            <h2 className="text-xl font-bold text-[#123C43]">
              {menuItems.find((item) => item.id === activeSection)?.label}
            </h2>
            <p className="mt-1 text-sm text-[#789194]">
              Manage your practice and patient appointments
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-2 text-xs font-bold ${getStatusStyle(currentStatus)}`}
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

              {/* Today's clinic */}
              <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="text-3xl font-bold text-[#123C43] md:text-4xl">
                    Today's clinic
                  </h1>
                  <button
                    onClick={handleToggleBreak}
                    className="rounded-full border-2 border-[#147D80] bg-white px-6 py-3 text-sm font-bold text-[#147D80] transition hover:bg-[#E5F5F2]"
                  >
                    {currentStatus === "available"
                      ? "Pause for a break"
                      : "Resume queue"}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {clinicStats.map(([value, label]) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-[#DCEAE7] bg-white p-5 text-[#123C43]"
                    >
                      <p className="text-4xl font-semibold">{value}</p>
                      <p className="mt-1 text-[#789194]">{label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-[#CDEAE4] p-8 text-[#123C43]">
                  <div>
                    <p className="font-semibold text-[#147D80]">With you now</p>
                    <p className="text-3xl font-bold md:text-4xl">
                      {currentPatient
                        ? `#${currentPatient.tokenNumber} · ${currentPatient.patientId?.name || "Patient"}`
                        : "No patient waiting"}
                    </p>
                    {currentPatient && (
                      <p className="mt-2 text-[#527477]">
                        Booked for{" "}
                        {new Date(
                          currentPatient.appointmentDate,
                        ).toLocaleTimeString("en-IN", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                  </div>

                  {currentPatient && (
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() =>
                          handleCompleteAppointment(currentPatient._id)
                        }
                        className="rounded-full bg-[#147D80] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#123C43]"
                      >
                        Complete and call next
                      </button>
                      <button
                        onClick={() => handleMissed(currentPatient._id)}
                        className="rounded-full border-2 border-[#147D80] bg-white px-6 py-3 text-sm font-bold text-[#147D80] transition hover:bg-[#F2FAF9]"
                      >
                        Did not arrive
                      </button>
                    </div>
                  )}
                </div>

                <div className="rounded-3xl border border-[#DCEAE7] bg-white p-6">
                  <h2 className="mb-3 text-xl font-bold text-[#123C43]">
                    Up next
                  </h2>

                  {upNext.length === 0 ? (
                    <p className="text-[#789194]">No one else is waiting.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[520px] text-left text-[#123C43]">
                        <thead>
                          <tr className="border-b border-[#DCEAE7]">
                            <th className="p-3">Token</th>
                            <th className="p-3">Patient</th>
                            <th className="p-3">Time</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {upNext.map((item) => (
                            <tr
                              key={item._id}
                              className="border-b border-[#E8F0EF]"
                            >
                              <td className="p-3 font-bold">
                                #{item.tokenNumber}
                              </td>
                              <td className="p-3">
                                {item.patientId?.name || "Patient"}
                              </td>
                              <td className="p-3">
                                {new Date(
                                  item.appointmentDate,
                                ).toLocaleTimeString("en-IN", {
                                  hour: "numeric",
                                  minute: "2-digit",
                                })}
                              </td>
                              <td className="p-3">
                                <span className="rounded-full bg-[#E5F5F2] px-4 py-1 text-sm font-semibold text-[#147D80]">
                                  Booked
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>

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
                        setRemoveProfilePicture(false);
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
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowPhotoMenu((open) => !open)}
                        aria-label="Profile photo options"
                        className="group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-[#DCEAE7] text-[#147D80]"
                      >
                        {doctorProfile?.profilePicture?.url ? (
                          <img
                            src={doctorProfile.profilePicture.url}
                            alt="Doctor profile"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound size={42} />
                        )}
                        <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                          <Camera size={24} className="text-white" />
                        </span>
                      </button>

                      <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#147D80] text-white shadow">
                        <Camera size={15} />
                      </span>

                      {showPhotoMenu && (
                        <>
                          <button
                            type="button"
                            aria-label="Close menu"
                            className="fixed inset-0 z-40 cursor-default"
                            onClick={() => setShowPhotoMenu(false)}
                          />
                          <div className="absolute left-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-xl border border-[#DCEAE7] bg-white py-2 shadow-lg">
                            {doctorProfile?.profilePicture?.url && (
                              <button
                                type="button"
                                onClick={() => {
                                  window.open(
                                    doctorProfile.profilePicture.url,
                                    "_blank",
                                  );
                                  setShowPhotoMenu(false);
                                }}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-[#123C43] hover:bg-[#F2FAF9]"
                              >
                                <UserRound size={17} />
                                View photo
                              </button>
                            )}

                            <label className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm font-medium text-[#123C43] hover:bg-[#F2FAF9]">
                              <Camera size={17} />
                              Choose image
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  e.target.value = "";
                                  if (file) updatePicture({ file });
                                }}
                              />
                            </label>

                            {doctorProfile?.profilePicture?.url && (
                              <button
                                type="button"
                                onClick={() => updatePicture({ remove: true })}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                              >
                                <X size={17} />
                                Remove photo
                              </button>
                            )}
                          </div>
                        </>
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

                      {isSavingPicture && (
                        <p className="mt-3 text-sm text-[#789194]">
                          Saving photo...
                        </p>
                      )}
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
