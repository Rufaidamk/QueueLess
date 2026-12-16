import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import socket from "../services/socket";
import {
  LayoutDashboard,
  Stethoscope,
  CalendarDays,
  Users,
  LogOut,
  Plus,
  Search,
  RefreshCw,
  IndianRupee,
  Clock3,
  CheckCircle2,
  XCircle,
  Activity,
  Building2,
  BriefcaseMedical,
  UserRound,
  Mail,
  LockKeyhole,
  ShieldCheck,
  Menu,
  X,
  Download,
  CalendarCheck,
  ClipboardList,
  ArrowUpRight,
  Trash2,
} from "lucide-react";

const initialDoctorData = {
  name: "",
  email: "",
  password: "",
  specialization: "",
  experience: "",
  consultationFee: "",
  hospitalName: "",
};

const inputClass =
  "w-full rounded-xl border border-[#DCEAE7] bg-white px-4 py-3.5 text-sm text-[#123C43] outline-none transition placeholder:text-[#9BAFB0] focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10";

const AdminDashboard = () => {
  const navigate = useNavigate();

  // STATES
  const [doctorData, setDoctorData] = useState(initialDoctorData);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [globalSearch, setGlobalSearch] = useState("");
  const [doctorSearch, setDoctorSearch] = useState("");
  const [appointmentSearch, setAppointmentSearch] = useState("");
  const [appointmentFilter, setAppointmentFilter] = useState("all");

  const [isAddingDoctor, setIsAddingDoctor] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const globalSearchTerm = globalSearch.trim().toLowerCase();

  // FETCH DOCTORS
  const fetchDoctors = async () => {
    try {
      const response = await API.get("/doctor/all");
      setDoctors(response.data.doctors || []);
    } catch (error) {
      console.error("Error fetching doctors:", error);
    }
  };

  // FETCH APPOINTMENTS
  const fetchAppointments = async () => {
    try {
      const response = await API.get("/appointment/all");
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    }
  };

  // REFRESH DASHBOARD
  const refreshDashboard = async () => {
    setIsLoading(true);

    try {
      await Promise.all([fetchDoctors(), fetchAppointments()]);
    } finally {
      setIsLoading(false);
    }
  };

  // INITIAL LOAD AND SOCKET
  useEffect(() => {
    fetchDoctors();
    fetchAppointments();

    const handleQueueUpdate = () => {
      fetchAppointments();
    };

    socket.on("queueUpdated", handleQueueUpdate);
    socket.connect();

    return () => {
      socket.off("queueUpdated", handleQueueUpdate);
      socket.disconnect();
    };
  }, []);

  // NAVIGATION
  const handleNavigation = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    setMobileMenuOpen(false);
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  // DOCTOR FORM
  const handleChange = (e) => {
    const { name, value } = e.target;

    setDoctorData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsAddingDoctor(true);

    try {
      const response = await API.post("/doctor/add", {
        ...doctorData,
        experience: Number(doctorData.experience),
        consultationFee: Number(doctorData.consultationFee),
      });

      alert(response.data.message || "Doctor added successfully!");

      setDoctorData(initialDoctorData);
      await fetchDoctors();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add doctor");
    } finally {
      setIsAddingDoctor(false);
    }
  };

  // DELETE DOCTOR
  const handleDeleteDoctor = async (doctorId, doctorName) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${doctorName}? Their doctor profile and login account will also be removed.`,
    );

    if (!confirmed) return;

    try {
      const response = await API.delete(`/doctor/${doctorId}`);

      alert(response.data.message || "Doctor removed successfully");

      await fetchDoctors();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to remove doctor. Please try again.",
      );
    }
  };

  // SEARCH HELPERS
  const getDoctorText = (doctor) =>
    [doctor.name, doctor.email, doctor.specialization, doctor.hospitalName]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

  const getAppointmentText = (appointment) =>
    [
      appointment.patientId?.name,
      appointment.patientId?.email,
      appointment.doctorId?.name,
      appointment.doctorId?.specialization,
      appointment.status,
      appointment.tokenNumber,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

  // GLOBAL SEARCH RESULTS
  const globalDoctorResults = globalSearchTerm
    ? doctors.filter((doctor) =>
        getDoctorText(doctor).includes(globalSearchTerm),
      )
    : [];

  const globalAppointmentResults = globalSearchTerm
    ? appointments.filter((appointment) =>
        getAppointmentText(appointment).includes(globalSearchTerm),
      )
    : [];

  // REGISTERED DOCTORS FILTER
  const filteredDoctors = doctors.filter((doctor) => {
    const individualSearch = doctorSearch.trim().toLowerCase();
    const doctorText = getDoctorText(doctor);

    return (
      doctorText.includes(individualSearch) &&
      doctorText.includes(globalSearchTerm)
    );
  });

  // APPOINTMENT FILTER
  const filteredAppointments = appointments
    .filter((appointment) => {
      const individualSearch = appointmentSearch.trim().toLowerCase();
      const appointmentText = getAppointmentText(appointment);

      const matchesSearch =
        appointmentText.includes(individualSearch) &&
        appointmentText.includes(globalSearchTerm);

      const matchesStatus =
        appointmentFilter === "all" || appointment.status === appointmentFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));

  // STATISTICS
  const bookedCount = appointments.filter(
    (item) => item.status === "booked",
  ).length;

  const completedCount = appointments.filter(
    (item) => item.status === "completed",
  ).length;

  const cancelledCount = appointments.filter(
    (item) => item.status === "cancelled",
  ).length;

  const today = new Date().toDateString();

  const todayAppointments = appointments.filter(
    (item) =>
      item.appointmentDate &&
      new Date(item.appointmentDate).toDateString() === today,
  ).length;

  const todayBooked = appointments.filter(
    (item) =>
      item.status === "booked" &&
      item.appointmentDate &&
      new Date(item.appointmentDate).toDateString() === today,
  ).length;

  // APPOINTMENT STATUS STYLE
  const getAppointmentStyle = (status) => {
    if (status === "completed") {
      return "bg-[#E5F5F2] text-[#147D80]";
    }

    if (status === "cancelled") {
      return "bg-red-50 text-red-600";
    }

    return "bg-blue-50 text-blue-700";
  };

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // RECENT ACTIVITY
  const recentActivity = [...appointments]
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || b.appointmentDate) -
        new Date(a.updatedAt || a.createdAt || a.appointmentDate),
    )
    .slice(0, 6);

  // EXPORT APPOINTMENTS
  const exportAppointments = () => {
    if (appointments.length === 0) {
      alert("There are no appointments to export.");
      return;
    }

    const headers = [
      "Patient Name",
      "Patient Email",
      "Doctor Name",
      "Specialization",
      "Appointment Date",
      "Token Number",
      "Status",
    ];

    const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = appointments.map((appointment) => [
      appointment.patientId?.name || "Unknown patient",
      appointment.patientId?.email || "",
      appointment.doctorId?.name || "Unknown doctor",
      appointment.doctorId?.specialization || "",
      formatDate(appointment.appointmentDate),
      appointment.tokenNumber ?? "",
      appointment.status || "",
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `QueueLess-Appointments-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // NAVIGATION ITEMS
  const navItems = [
    { label: "Overview", id: "overview", icon: LayoutDashboard },
    { label: "Add Doctor", id: "add-doctor", icon: Plus },
    { label: "Registered Doctors", id: "doctors", icon: Users },
    { label: "Appointments", id: "appointments", icon: CalendarDays },
    { label: "Search", id: "search", icon: Search },
    { label: "Activity", id: "activity", icon: Activity },
  ];

  // DASHBOARD CARDS
  const stats = [
    {
      title: "Total Doctors",
      value: doctors.length,
      description: "Registered specialists",
      icon: Stethoscope,
    },
    {
      title: "Total Appointments",
      value: appointments.length,
      description: "All patient bookings",
      icon: CalendarDays,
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
  ];

  return (
    <div className="min-h-screen bg-[#F2FAF9] text-[#123C43]">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#DCEAE7] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 md:px-10">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              <span className="text-black">Queue</span>
              <span className="text-[#147D80]">Less</span>
              <span className="text-[#20A5A1]">.</span>
            </h1>

            <p className="mt-0.5 text-xs text-[#789194]">
              Hospital Administration
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-[#E5F5F2] px-4 py-2 sm:flex">
              <ShieldCheck size={16} className="text-[#147D80]" />
              <span className="text-xs font-bold text-[#147D80]">
                Administrator
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-red-100 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Logout</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl border border-[#DCEAE7] p-2.5 text-[#147D80] lg:hidden"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {/* DESKTOP NAVIGATION */}
        <div className="border-t border-[#EDF3F2]">
          <nav className="mx-auto hidden max-w-[1600px] items-center gap-1 overflow-x-auto px-50 py-2.5 lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.id)}
                  className="flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-[#527477] transition hover:bg-[#E5F5F2] hover:text-[#147D80]"
                >
                  <Icon size={17} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* MOBILE NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />

          {/* Drawer */}
          <aside className="fixed right-0 top-0 z-50 flex h-full w-72 max-w-[85vw] flex-col bg-[#123C43] text-white shadow-2xl lg:hidden">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
              <div>
                <h2 className="text-xl font-extrabold">
                  <span className="text-white">Queue</span>
                  <span className="text-[#20A5A1]">Less.</span>
                </h2>
                <p className="mt-1 text-xs text-white/60">
                  Hospital Administration
                </p>
              </div>

              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-2 text-white/80 transition hover:bg-white/10"
                aria-label="Close navigation"
              >
                <X size={21} />
              </button>
            </div>

            {/* Administrator Info */}
            <div className="border-b border-white/10 px-5 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#147D80]">
                  <ShieldCheck size={22} />
                </div>

                <div>
                  <p className="text-sm font-bold">Administrator</p>
                  <p className="mt-1 text-xs text-white/60">Manage QueueLess</p>
                </div>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-5">
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigation(item.id)}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
                  >
                    <Icon size={19} />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Drawer Footer */}
            <div className="border-t border-white/10 p-4">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
              >
                <LogOut size={19} />
                Logout
              </button>
            </div>
          </aside>
        </>
      )}
      <main className="mx-auto max-w-[1600px] space-y-9 px-5 py-8 md:px-10 md:py-10">
        {/* OVERVIEW */}
        <section
          id="overview"
          className="scroll-mt-40 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#147D80]">
              ADMINISTRATION OVERVIEW
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#123C43] md:text-4xl">
              Admin Dashboard
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#789194] md:text-base">
              Manage your hospital, registered doctors and patient appointments
              from one place.
            </p>
          </div>

          <button
            onClick={refreshDashboard}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#DCEAE7] bg-white px-5 py-3 text-sm font-semibold text-[#527477] shadow-sm transition hover:bg-[#E5F5F2] disabled:opacity-60 md:self-auto"
          >
            <RefreshCw size={17} className={isLoading ? "animate-spin" : ""} />
            Refresh dashboard
          </button>
        </section>

        {/* STATISTICS */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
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
        </section>

        {/* TODAY'S ACTIVITY */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-[#DCEAE7] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#789194]">
                Today's appointments
              </p>
              <CalendarCheck size={21} className="text-[#147D80]" />
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#123C43]">
              {todayAppointments}
            </p>
            <p className="mt-1 text-xs text-[#789194]">
              All appointments scheduled today
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCEAE7] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#789194]">
                Today's booked
              </p>
              <Clock3 size={21} className="text-blue-600" />
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#123C43]">
              {todayBooked}
            </p>
            <p className="mt-1 text-xs text-[#789194]">
              Awaiting consultation today
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCEAE7] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#789194]">
                Cancelled appointments
              </p>
              <XCircle size={21} className="text-red-500" />
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#123C43]">
              {cancelledCount}
            </p>
            <p className="mt-1 text-xs text-[#789194]">
              Total cancelled bookings
            </p>
          </div>
        </section>

        {/* HOSPITAL STATUS */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C6E9E3] bg-[#E5F5F2] p-5 md:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#147D80]">
              <Activity size={23} />
            </div>

            <div>
              <p className="font-bold text-[#123C43]">
                Hospital Management System
              </p>
              <p className="mt-1 text-sm text-[#527477]">
                Administration dashboard is active.
              </p>
            </div>
          </div>

          <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#147D80]">
            <span className="h-2 w-2 rounded-full bg-[#20A5A1]" />
            Active
          </span>
        </section>

        {/* GLOBAL SEARCH */}
        <section
          id="search"
          className="scroll-mt-40 rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm md:p-8"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
              <Search size={21} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#123C43]">
                Search QueueLess
              </h2>
              <p className="mt-1 text-sm text-[#789194]">
                Find doctors, patients and appointments instantly.
              </p>
            </div>
          </div>

          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
            />

            <input
              type="text"
              placeholder="Search doctor, patient, email or specialization..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              className={`${inputClass} pl-12 pr-16`}
            />

            {globalSearch && (
              <button
                onClick={() => setGlobalSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#147D80]"
              >
                Clear
              </button>
            )}
          </div>

          {globalSearchTerm ? (
            <div className="mt-5 space-y-5">
              {/* DOCTOR RESULTS */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#123C43]">Doctors</h3>
                  <span className="text-xs text-[#789194]">
                    {globalDoctorResults.length} results
                  </span>
                </div>

                {globalDoctorResults.length > 0 ? (
                  globalDoctorResults.slice(0, 5).map((doctor) => (
                    <button
                      key={doctor._id}
                      onClick={() => handleNavigation("doctors")}
                      className="mb-2 flex w-full items-center justify-between rounded-xl border border-[#E8F0EF] p-3 text-left transition hover:bg-[#F2FAF9]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                          <Stethoscope size={19} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#123C43]">
                            {doctor.name}
                          </p>
                          <p className="text-xs text-[#789194]">
                            {doctor.specialization || "Specialist"}
                          </p>
                        </div>
                      </div>

                      <ArrowUpRight size={17} className="text-[#147D80]" />
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-[#789194]">No matching doctors.</p>
                )}
              </div>

              {/* APPOINTMENT RESULTS */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#123C43]">
                    Appointments
                  </h3>
                  <span className="text-xs text-[#789194]">
                    {globalAppointmentResults.length} results
                  </span>
                </div>

                {globalAppointmentResults.length > 0 ? (
                  globalAppointmentResults.slice(0, 5).map((appointment) => (
                    <button
                      key={appointment._id}
                      onClick={() => handleNavigation("appointments")}
                      className="mb-2 flex w-full items-center justify-between rounded-xl border border-[#E8F0EF] p-3 text-left transition hover:bg-[#F2FAF9]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                          <CalendarDays size={19} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#123C43]">
                            {appointment.patientId?.name || "Unknown patient"}
                          </p>
                          <p className="text-xs text-[#789194]">
                            Dr. {appointment.doctorId?.name || "Unknown"} ·
                            Token #{appointment.tokenNumber ?? "N/A"}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-semibold capitalize text-[#147D80]">
                        {appointment.status}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-[#789194]">
                    No matching appointments.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-[#789194]">
              Start typing to search doctors, patients and appointments.
            </p>
          )}
        </section>

        {/* ADD DOCTOR */}
        <section
          id="add-doctor"
          className="scroll-mt-40 rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm md:p-8"
        >
          <div className="mb-7 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
              <Plus size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#123C43]">
                Add New Doctor
              </h2>
              <p className="mt-1 text-sm text-[#789194]">
                Register a new medical professional in your hospital.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-wider text-[#147D80]">
                Personal information
              </p>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Doctor name
                  </label>
                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
                    />
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter doctor name"
                      value={doctorData.name}
                      onChange={handleChange}
                      required
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="doctor@example.com"
                      value={doctorData.email}
                      onChange={handleChange}
                      required
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold">
                    Temporary password
                  </label>
                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
                    />
                    <input
                      type="password"
                      name="password"
                      placeholder="Create a temporary password"
                      value={doctorData.password}
                      onChange={handleChange}
                      required
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-[#E8F0EF] pt-6">
              <p className="mb-4 text-xs font-bold uppercase tracking-wider text-[#147D80]">
                Professional information
              </p>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Specialization
                  </label>
                  <div className="relative">
                    <Stethoscope
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
                    />
                    <input
                      type="text"
                      name="specialization"
                      placeholder="e.g. Cardiology"
                      value={doctorData.specialization}
                      onChange={handleChange}
                      required
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Hospital name
                  </label>
                  <div className="relative">
                    <Building2
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
                    />
                    <input
                      type="text"
                      name="hospitalName"
                      placeholder="Enter hospital name"
                      value={doctorData.hospitalName}
                      onChange={handleChange}
                      required
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Experience (years)
                  </label>
                  <div className="relative">
                    <BriefcaseMedical
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
                    />
                    <input
                      type="number"
                      name="experience"
                      placeholder="Years of experience"
                      value={doctorData.experience}
                      onChange={handleChange}
                      required
                      min="0"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Consultation fee (₹)
                  </label>
                  <div className="relative">
                    <IndianRupee
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
                    />
                    <input
                      type="number"
                      name="consultationFee"
                      placeholder="Enter consultation fee"
                      value={doctorData.consultationFee}
                      onChange={handleChange}
                      required
                      min="0"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[#E8F0EF] pt-6">
              <button
                type="submit"
                disabled={isAddingDoctor}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#147D80] px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#123C43] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus size={18} />
                {isAddingDoctor ? "Adding doctor..." : "Add doctor"}
              </button>

              <p className="text-xs text-[#789194]">
                The doctor will be registered in QueueLess.
              </p>
            </div>
          </form>
        </section>

        {/* REGISTERED DOCTORS */}
        <section
          id="doctors"
          className="scroll-mt-40 rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm md:p-8"
        >
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-[#123C43]">
                  Registered Doctors
                </h2>

                <span className="rounded-full bg-[#E5F5F2] px-3 py-1 text-xs font-bold text-[#147D80]">
                  {filteredDoctors.length}
                </span>
              </div>

              <p className="mt-1 text-sm text-[#789194]">
                View the doctors registered in your hospital.
              </p>
            </div>

            <div className="relative w-full md:max-w-xs">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
              />
              <input
                type="text"
                placeholder="Search doctors..."
                value={doctorSearch}
                onChange={(e) => setDoctorSearch(e.target.value)}
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          {filteredDoctors.length === 0 ? (
            <div className="py-12 text-center">
              <Stethoscope size={36} className="mx-auto text-[#147D80]" />
              <p className="mt-4 font-semibold text-[#123C43]">
                {doctors.length === 0
                  ? "No doctors registered yet"
                  : "No matching doctors"}
              </p>
              <p className="mt-1 text-sm text-[#789194]">
                {doctors.length === 0
                  ? "Add your first doctor using the form above."
                  : "Try another search term."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead>
                  <tr className="border-b border-[#DCEAE7] text-xs uppercase tracking-wider text-[#789194]">
                    <th className="px-4 py-4 font-semibold">Doctor</th>
                    <th className="px-4 py-4 font-semibold">Specialization</th>
                    <th className="px-4 py-4 font-semibold">Experience</th>
                    <th className="px-4 py-4 font-semibold">
                      Consultation fee
                    </th>
                    <th className="px-4 py-4 font-semibold">Hospital</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDoctors.map((doctor) => (
                    <tr
                      key={doctor._id}
                      className="border-b border-[#E8F0EF] transition hover:bg-[#F8FCFB]"
                    >
                      <td className="px-4 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E5F5F2] text-[#147D80]">
                            {doctor.profilePicture?.url ? (
                              <img
                                src={doctor.profilePicture.url}
                                alt={doctor.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <UserRound size={19} />
                            )}
                          </div>

                          <div>
                            <p className="font-semibold text-[#123C43]">
                              {doctor.name}
                            </p>
                            <p className="mt-1 text-xs text-[#789194]">
                              {doctor.email || "Doctor"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-5 text-sm text-[#527477]">
                        {doctor.specialization || "N/A"}
                      </td>

                      <td className="px-4 py-5 text-sm text-[#527477]">
                        {doctor.experience ?? 0} years
                      </td>

                      <td className="px-4 py-5 text-sm font-semibold text-[#147D80]">
                        ₹{doctor.consultationFee ?? 0}
                      </td>

                      <td className="px-4 py-5 text-sm text-[#527477]">
                        {doctor.hospitalName || "N/A"}
                      </td>

                      {/* DELETE DOCTOR BUTTON */}
                      <td className="px-4 py-5">
                        <button
                          onClick={() =>
                            handleDeleteDoctor(doctor._id, doctor.name)
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ALL APPOINTMENTS */}
        <section
          id="appointments"
          className="scroll-mt-40 rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm md:p-8"
        >
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-[#123C43]">
                  All Appointments
                </h2>

                <span className="rounded-full bg-[#E5F5F2] px-3 py-1 text-xs font-bold text-[#147D80]">
                  {filteredAppointments.length}
                </span>
              </div>

              <p className="mt-1 text-sm text-[#789194]">
                Monitor patient bookings and consultation status.
              </p>
            </div>

            <button
              onClick={exportAppointments}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#C6E9E3] bg-[#E5F5F2] px-4 py-3 text-sm font-bold text-[#147D80] transition hover:bg-[#D7EFEB]"
            >
              <Download size={17} />
              Export CSV
            </button>
          </div>

          <div className="mb-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
              />
              <input
                type="text"
                placeholder="Search patient or doctor..."
                value={appointmentSearch}
                onChange={(e) => setAppointmentSearch(e.target.value)}
                className={`${inputClass} pl-11`}
              />
            </div>

            <select
              value={appointmentFilter}
              onChange={(e) => setAppointmentFilter(e.target.value)}
              className={`${inputClass} sm:w-52`}
            >
              <option value="all">All appointments</option>
              <option value="booked">Booked</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="mb-5 flex flex-wrap gap-3">
            <span className="flex items-center gap-2 rounded-lg bg-[#F2FAF9] px-3 py-2 text-xs font-semibold text-[#527477]">
              <Clock3 size={15} className="text-blue-600" />
              Booked: {bookedCount}
            </span>

            <span className="flex items-center gap-2 rounded-lg bg-[#F2FAF9] px-3 py-2 text-xs font-semibold text-[#527477]">
              <CheckCircle2 size={15} className="text-[#147D80]" />
              Completed: {completedCount}
            </span>

            <span className="flex items-center gap-2 rounded-lg bg-[#F2FAF9] px-3 py-2 text-xs font-semibold text-[#527477]">
              <XCircle size={15} className="text-red-500" />
              Cancelled: {cancelledCount}
            </span>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="py-14 text-center">
              <CalendarDays size={36} className="mx-auto text-[#147D80]" />
              <p className="mt-4 font-semibold text-[#123C43]">
                No matching appointments
              </p>
              <p className="mt-1 text-sm text-[#789194]">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-b border-[#DCEAE7] text-xs uppercase tracking-wider text-[#789194]">
                    <th className="px-4 py-4 font-semibold">Patient</th>
                    <th className="px-4 py-4 font-semibold">Doctor</th>
                    <th className="px-4 py-4 font-semibold">Date & time</th>
                    <th className="px-4 py-4 font-semibold">Token</th>
                    <th className="px-4 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAppointments.map((appointment) => (
                    <tr
                      key={appointment._id}
                      className="border-b border-[#E8F0EF] transition hover:bg-[#F8FCFB]"
                    >
                      <td className="px-4 py-5">
                        <p className="font-semibold text-[#123C43]">
                          {appointment.patientId?.name || "Unknown patient"}
                        </p>
                        <p className="mt-1 text-xs text-[#789194]">
                          {appointment.patientId?.email || "No email"}
                        </p>
                      </td>

                      <td className="px-4 py-5">
                        <p className="font-semibold text-[#123C43]">
                          {appointment.doctorId?.name || "Unknown doctor"}
                        </p>
                        <p className="mt-1 text-xs text-[#789194]">
                          {appointment.doctorId?.specialization || "N/A"}
                        </p>
                      </td>

                      <td className="px-4 py-5 text-sm text-[#527477]">
                        {formatDate(appointment.appointmentDate)}
                      </td>

                      <td className="px-4 py-5 font-bold text-[#147D80]">
                        #{appointment.tokenNumber ?? "N/A"}
                      </td>

                      <td className="px-4 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getAppointmentStyle(
                            appointment.status,
                          )}`}
                        >
                          {appointment.status || "Unknown"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* RECENT ACTIVITY */}
        <section
          id="activity"
          className="scroll-mt-40 rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm md:p-8"
        >
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
              <Activity size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#123C43]">
                Recent Activity
              </h2>
              <p className="mt-1 text-sm text-[#789194]">
                Latest appointment records in QueueLess.
              </p>
            </div>
          </div>

          {recentActivity.length === 0 ? (
            <div className="py-10 text-center">
              <ClipboardList size={35} className="mx-auto text-[#147D80]" />
              <p className="mt-3 font-semibold text-[#123C43]">
                No recent activity
              </p>
              <p className="mt-1 text-sm text-[#789194]">
                Appointment activity will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((appointment) => {
                const isCompleted = appointment.status === "completed";
                const isCancelled = appointment.status === "cancelled";

                const Icon = isCompleted
                  ? CheckCircle2
                  : isCancelled
                    ? XCircle
                    : CalendarCheck;

                const activityText = isCompleted
                  ? "Appointment completed"
                  : isCancelled
                    ? "Appointment cancelled"
                    : "Appointment booked";

                return (
                  <div
                    key={appointment._id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#E8F0EF] p-4 transition hover:bg-[#F8FCFB] sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                        <Icon size={19} />
                      </div>

                      <div>
                        <p className="font-semibold text-[#123C43]">
                          {activityText}
                        </p>

                        <p className="mt-1 text-sm text-[#527477]">
                          {appointment.patientId?.name || "Unknown patient"}
                          {" with "}
                          {appointment.doctorId?.name || "Unknown doctor"}
                        </p>

                        <p className="mt-1 text-xs text-[#789194]">
                          Token #{appointment.tokenNumber ?? "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-[52px] text-xs text-[#789194] sm:pl-0">
                      <Clock3 size={14} />
                      {formatDate(
                        appointment.updatedAt ||
                          appointment.createdAt ||
                          appointment.appointmentDate,
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="border-t border-[#DCEAE7] py-7 text-center">
          <p className="text-lg font-extrabold tracking-tight">
            <span className="text-black">Queue</span>
            <span className="text-[#147D80]">Less</span>
            <span className="text-[#20A5A1]">.</span>
          </p>

          <p className="mt-2 text-xs text-[#789194]">
            Better care. Less waiting.
          </p>
        </footer>
      </main>
    </div>
  );
};

export default AdminDashboard;
