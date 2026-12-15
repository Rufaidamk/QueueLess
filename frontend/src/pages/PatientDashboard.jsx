
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  CalendarDays,
  Clock3,
  Stethoscope,
  LogOut,
  ArrowRight,
  RefreshCw,
  IndianRupee,
  CheckCircle2,
  XCircle,
  LayoutDashboard,
  CalendarCheck,
  UserRound,
  Filter,
  Search,
} from "lucide-react";

import API from "../services/api";
import socket from "../services/socket";

function PatientDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [queueDetails, setQueueDetails] = useState({});
  const [doctorSelections, setDoctorSelections] = useState({});
  const [appointmentFilter, setAppointmentFilter] = useState("booked");

  const [doctorSearch, setDoctorSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const emptyBooking = { department: "", date: "" };
  const [quickBooking, setQuickBooking] = useState(emptyBooking);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const fetchDoctors = async () => {
    try {
      const response = await API.get("/doctor/all");
      setDoctors(response.data.doctors || []);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await API.get("/appointment/my");
      const updatedAppointments = response.data.appointments || [];

      setAppointments(updatedAppointments);

      const bookedAppointments = updatedAppointments.filter(
        (appointment) => appointment.status === "booked",
      );

      const queueResponses = await Promise.all(
        bookedAppointments.map(async (appointment) => {
          try {
            const queueResponse = await API.get(
              `/appointment/queue/${appointment._id}`,
            );

            return {
              appointmentId: appointment._id,
              queueData: queueResponse.data,
            };
          } catch (error) {
            console.log(error);
            return null;
          }
        }),
      );

      const updatedQueueDetails = {};

      queueResponses.forEach((item) => {
        if (item) {
          updatedQueueDetails[item.appointmentId] = item.queueData;
        }
      });

      setQueueDetails(updatedQueueDetails);
    } catch (error) {
      console.log(error);
    }
  };

  const handleBookAppointment = async (doctorId) => {
    const selection = doctorSelections[doctorId];

    if (!selection?.date || !selection?.time) {
      alert("Please select an appointment date and time");
      return;
    }

    const appointmentDateTime = new Date(
      `${selection.date}T${selection.time}:00`,
    ).toISOString();

    try {
      const response = await API.post("/appointment/book", {
        doctorId,
        appointmentDate: appointmentDateTime,
      });

      alert(response.data.message || "Appointment booked successfully!");

      setDoctorSelections((prev) => ({
        ...prev,
        [doctorId]: { date: "", time: "" },
      }));

      fetchAppointments();
    } catch (error) {
      alert(error.response?.data?.message || "Booking failed");
    }
  };

  const handleQuickBooking = async (event) => {
    event.preventDefault();

    const { department, date } = quickBooking;

    const doctor = doctors.find(
      (item) =>
        item.specialization === department &&
        (item.currentStatus || "available") === "available",
    );

    if (!doctor) {
      alert("No doctor is available in this department right now");
      return;
    }

    const slots = timeSlots
      .map((time) => new Date(`${date}T${time}:00`))
      .filter((dateTime) => dateTime > new Date());

    for (const slot of slots) {
      try {
        const response = await API.post("/appointment/book", {
          doctorId: doctor._id,
          appointmentDate: slot.toISOString(),
        });

        const time = slot.toLocaleTimeString("en-IN", {
          hour: "numeric",
          minute: "2-digit",
        });

        alert(
          `${response.data.message || "Appointment booked!"} Time: ${time}`,
        );

        setQuickBooking(emptyBooking);
        fetchAppointments();
        return;
      } catch (error) {
        const message = error.response?.data?.message || "Booking failed";

        if (!message.toLowerCase().includes("slot is already booked")) {
          alert(message);
          return;
        }
      }
    }

    alert("No time slots left on this date. Please choose another day.");
  };

  const handleCancelAppointment = async (appointmentId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this appointment?",
    );

    if (!confirmCancel) return;

    try {
      const response = await API.patch("/appointment/cancel", {
        appointmentId,
      });

      alert(response.data.message);
      fetchAppointments();
    } catch (error) {
      alert(error.response?.data?.message || "Cancellation failed");
    }
  };

  const fetchQueuePosition = async (appointmentId) => {
    try {
      const response = await API.get(`/appointment/queue/${appointmentId}`);

      setQueueDetails((prev) => ({
        ...prev,
        [appointmentId]: response.data,
      }));
    } catch (error) {
      alert(error.response?.data?.message || "Unable to fetch queue position");
    }
  };

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();

    const handleQueueUpdate = () => {
      fetchAppointments();
    };

    const handleDoctorStatusUpdate = () => {
      fetchDoctors();
    };

    socket.on("queueUpdated", handleQueueUpdate);
    socket.on("doctorStatusUpdated", handleDoctorStatusUpdate);

    socket.connect();

    return () => {
      socket.off("queueUpdated", handleQueueUpdate);
      socket.off("doctorStatusUpdated", handleDoctorStatusUpdate);
      socket.disconnect();
    };
  }, []);

  const activeAppointment = appointments.find(
    (appointment) => appointment.status === "booked",
  );

  const activeQueue = activeAppointment
    ? queueDetails[activeAppointment._id]
    : null;

  const bookedCount = appointments.filter(
    (appointment) => appointment.status === "booked",
  ).length;

  const completedCount = appointments.filter(
    (appointment) => appointment.status === "completed",
  ).length;

  const pastVisits = appointments
    .filter((appointment) => appointment.status === "completed")
    .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
    .slice(0, 5);

  const filteredAppointments = appointments
    .filter((appointment) => {
      if (appointmentFilter === "all") return true;
      return appointment.status === appointmentFilter;
    })
    .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));

  const checklist = [
    "Previous prescriptions",
    "Recent test reports",
    "List of medicines you take",
    "Photo ID",
  ];

  const departments = [
    ...new Set(doctors.map((doctor) => doctor.specialization).filter(Boolean)),
  ];

  // Search and availability filtering
  const filteredDoctors = doctors.filter((doctor) => {
    const search = doctorSearch.toLowerCase().trim();

    const matchesSearch =
      doctor.name?.toLowerCase().includes(search) ||
      doctor.specialization?.toLowerCase().includes(search);

    const isAvailable = (doctor.currentStatus || "available") === "available";

    const matchesAvailability =
      availabilityFilter === "all" ||
      (availabilityFilter === "available" && isAvailable) ||
      (availabilityFilter === "unavailable" && !isAvailable);

    return matchesSearch && matchesAvailability;
  });

  const cardStyle = "rounded-[20px] border border-[#D9DCEF] bg-white p-7";

  const headingStyle = "mb-4 text-[22px] font-bold text-[#1F2347]";

  const fieldStyle =
    "mt-1 block h-11 w-full rounded-[10px] border border-[#8A8FB5] bg-white px-3 text-base text-[#1F2347]";

  const getStatusStyle = (status) => {
    switch (status || "available") {
      case "available":
        return "bg-[#E5F5F2] text-[#147D80]";
      case "emergency":
        return "bg-red-50 text-red-600";
      case "on_break":
        return "bg-amber-50 text-amber-700";
      case "unavailable":
        return "bg-gray-100 text-gray-600";
      default:
        return "bg-orange-50 text-orange-700";
    }
  };

  const timeSlots = Array.from({ length: 15 }, (_, index) => {
    const minutes = 9 * 60 + index * 15;
    const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
    const mm = String(minutes % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  });

  const formatAppointmentDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const formatAppointmentTime = (date) =>
    new Date(date).toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <div className="min-h-screen bg-[#F2FAF9] text-[#123C43]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#DCEAE7] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 md:px-8">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-2xl font-extrabold tracking-tight"
          >
            <span className="text-black">Queue</span>
            <span className="text-[#147D80]">Less</span>
            <span className="text-[#20A5A1]">.</span>
          </button>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#527477] md:flex">
            <a href="#overview" className="transition hover:text-[#147D80]">
              Overview
            </a>
            <a href="#doctors" className="transition hover:text-[#147D80]">
              Find Doctors
            </a>
            <a href="#appointments" className="transition hover:text-[#147D80]">
              My Appointments
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#123C43]">
                {user?.name || "Patient"}
              </p>
              <p className="text-xs text-[#789194]">Patient account</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5F5F2] font-bold text-[#147D80]">
              {user?.name?.charAt(0)?.toUpperCase() || "P"}
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-[#DCEAE7] px-3 py-2 text-sm font-semibold text-[#527477] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="overview"
        className="mx-auto max-w-[1500px] px-5 py-8 md:px-8 md:py-10"
      >
        {/* Welcome */}
        <section className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#147D80]">
              <LayoutDashboard size={17} />
              PATIENT DASHBOARD
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#123C43] md:text-4xl">
              Welcome back, {user?.name?.split(" ")[0] || "there"}.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#789194] md:text-base">
              Your healthcare journey, appointments and queue updates — all in
              one place.
            </p>
          </div>

          <button
            onClick={() =>
              document
                .getElementById("doctors")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="flex w-fit items-center gap-2 rounded-xl bg-[#147D80] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123C43]"
          >
            Find a Doctor
            <ArrowRight size={17} />
          </button>
        </section>

        {/* Statistics */}
        <section className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-[#DCEAE7] bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
              <CalendarCheck size={23} />
            </div>
            <div>
              <p className="text-sm text-[#789194]">Total appointments</p>
              <p className="mt-1 text-2xl font-bold text-[#123C43]">
                {appointments.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#DCEAE7] bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
              <Clock3 size={23} />
            </div>
            <div>
              <p className="text-sm text-[#789194]">Active appointments</p>
              <p className="mt-1 text-2xl font-bold text-[#123C43]">
                {bookedCount}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#DCEAE7] bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
              <CheckCircle2 size={23} />
            </div>
            <div>
              <p className="text-sm text-[#789194]">Completed visits</p>
              <p className="mt-1 text-2xl font-bold text-[#123C43]">
                {completedCount}
              </p>
            </div>
          </div>
        </section>

        {/* Active Appointment */}
        {activeAppointment && (
          <section className="mb-12">
            <div className="mb-5 flex items-center gap-2">
              <Activity size={20} className="text-[#147D80]" />
              <h2 className="text-xl font-bold text-[#123C43]">
                Your active appointment
              </h2>
              <span className="rounded-full bg-[#E5F5F2] px-3 py-1 text-xs font-semibold text-[#147D80]">
                LIVE
              </span>
            </div>

            <div className="overflow-hidden rounded-3xl bg-[#123C43] shadow-lg">
              <div className="grid grid-cols-1 md:grid-cols-[1.4fr_0.8fr]">
                <div className="p-7 md:p-9">
                  <p className="text-sm font-semibold uppercase tracking-widest text-[#8DD8CE]">
                    Appointment details
                  </p>

                  <h3 className="mt-3 text-2xl font-bold text-white">
                    {activeAppointment.doctorId?.name || "Doctor"}
                  </h3>

                  <p className="mt-1 text-sm text-[#B8D5D2]">
                    {activeAppointment.doctorId?.specialization}
                  </p>

                  <div className="mt-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#B8D5D2]">
                      Your token number
                    </p>
                    <p className="mt-1 text-7xl font-extrabold tracking-tight text-white md:text-8xl">
                      <span className="text-[#20A5A1]">#</span>
                      {activeAppointment.tokenNumber}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-2 text-sm text-[#D5E8E5]">
                    <CalendarDays size={17} className="text-[#8DD8CE]" />
                    {new Date(
                      activeAppointment.appointmentDate,
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                    <span className="mx-1 text-[#789194]">|</span>
                    <Clock3 size={16} className="text-[#8DD8CE]" />
                    {formatAppointmentTime(activeAppointment.appointmentDate)}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center border-t border-white/10 bg-white/5 p-7 md:border-l md:border-t-0">
                  <p className="text-sm font-medium text-[#B8D5D2]">
                    Patients ahead of you
                  </p>

                  <div className="mt-4 flex h-36 w-36 flex-col items-center justify-center rounded-full border-[8px] border-[#20A5A1]">
                    <span className="text-5xl font-extrabold text-white">
                      {activeQueue?.patientsAhead ?? "—"}
                    </span>
                    <span className="mt-1 text-xs text-[#B8D5D2]">
                      Patients
                    </span>
                  </div>

                  <p className="mt-5 text-sm text-[#B8D5D2]">
                    Estimated waiting time
                  </p>

                  <p className="mt-1 text-2xl font-bold text-[#8DD8CE]">
                    {activeQueue
                      ? `${activeQueue.estimatedWaitingTime} min`
                      : "Updating..."}
                  </p>

                  <button
                    onClick={() => fetchQueuePosition(activeAppointment._id)}
                    className="mt-5 flex items-center gap-2 rounded-xl bg-[#20A5A1] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#8DD8CE] hover:text-[#123C43]"
                  >
                    <RefreshCw size={16} />
                    Refresh queue
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Book, Checklist, Past Visits */}
        <section className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <form onSubmit={handleQuickBooking} className={cardStyle}>
            <h2 className={headingStyle}>Book an appointment</h2>

            <label className="mb-3 block text-base text-[#1F2347]">
              Department
              <select
                required
                value={quickBooking.department}
                onChange={(e) =>
                  setQuickBooking({
                    ...quickBooking,
                    department: e.target.value,
                  })
                }
                className={fieldStyle}
              >
                <option value="">Select department</option>
                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </label>

            <label className="mb-4 block text-base text-[#1F2347]">
              Date
              <input
                type="date"
                required
                min={new Date().toLocaleDateString("en-CA")}
                value={quickBooking.date}
                onChange={(e) =>
                  setQuickBooking({
                    ...quickBooking,
                    date: e.target.value,
                  })
                }
                className={fieldStyle}
              />
            </label>

            <button
              type="submit"
              className="rounded-xl bg-[#1226A8] px-6 py-3 text-base font-bold text-white transition hover:bg-[#0B1874]"
            >
              Book token
            </button>
          </form>

          <div className={cardStyle}>
            <h2 className={headingStyle}>Before you go in</h2>

            {checklist.map((item) => (
              <label
                key={item}
                className="flex min-h-[44px] cursor-pointer items-center gap-3 text-base text-[#1F2347]"
              >
                <input type="checkbox" className="h-5 w-5 accent-[#1226A8]" />
                {item}
              </label>
            ))}
          </div>

          <div className={cardStyle}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className={headingStyle + " mb-0"}>Past visits</h2>
              <CalendarCheck size={20} className="text-[#147D80]" />
            </div>

            {pastVisits.length === 0 ? (
              <p className="text-base text-[#565A78]">No past visits yet.</p>
            ) : (
              pastVisits.map((visit) => (
                <div
                  key={visit._id}
                  className="mb-3 border-b border-[#E8F0EF] pb-3 last:mb-0 last:border-0 last:pb-0"
                >
                  <p className="text-sm font-bold text-[#123C43]">
                    {new Date(visit.appointmentDate).toLocaleDateString(
                      "en-GB",
                      {
                        day: "2-digit",
                        month: "short",
                      },
                    )}
                    {" · "}
                    {visit.doctorId?.specialization ||
                      visit.doctorId?.name ||
                      "Visit"}
                  </p>
                  <p className="mt-1 text-xs text-[#789194]">
                    {visit.doctorId?.name || "Doctor"} · Completed
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Find Doctors */}
        <section id="doctors" className="mb-14 scroll-mt-24">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#147D80]">
                <Stethoscope size={18} />
                OUR MEDICAL TEAM
              </div>

              <h2 className="text-2xl font-bold text-[#123C43] md:text-3xl">
                Find your doctor
              </h2>

              <p className="mt-2 text-sm text-[#789194]">
                Choose a doctor, select your preferred time and book a visit.
              </p>
            </div>

            <p className="text-sm font-medium text-[#789194]">
              {filteredDoctors.length} doctors found
            </p>
          </div>

          {/* Search and Availability Filter */}
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-[1fr_240px]">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789194]"
              />

              <input
                type="text"
                placeholder="Search by doctor name or specialization..."
                value={doctorSearch}
                onChange={(e) => setDoctorSearch(e.target.value)}
                className="h-12 w-full rounded-xl border border-[#DCEAE7] bg-white pl-12 pr-4 text-sm text-[#123C43] outline-none transition focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
              />
            </div>

            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="h-12 rounded-xl border border-[#DCEAE7] bg-white px-4 text-sm font-semibold text-[#123C43] outline-none transition focus:border-[#147D80]"
            >
              <option value="all">All doctors</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>

          {doctors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C6E9E3] bg-white p-10 text-center">
              <Stethoscope size={35} className="mx-auto text-[#147D80]" />
              <p className="mt-4 font-semibold text-[#123C43]">
                No doctors found
              </p>
              <p className="mt-1 text-sm text-[#789194]">
                Please check again later.
              </p>
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C6E9E3] bg-white p-10 text-center">
              <Stethoscope size={35} className="mx-auto text-[#147D80]" />
              <p className="mt-4 font-semibold text-[#123C43]">
                No matching doctors found
              </p>
              <p className="mt-1 text-sm text-[#789194]">
                Try another search or change the availability filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredDoctors.map((doctor) => {
                const status = doctor.currentStatus || "available";
                const isAvailable = status === "available";
                const selectedDate = doctorSelections[doctor._id]?.date || "";
                const selectedTime = doctorSelections[doctor._id]?.time || "";

                return (
                  <article
                    key={doctor._id}
                    className="overflow-hidden rounded-2xl border border-[#DCEAE7] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#E5F5F2] text-[#147D80]">
                          {doctor.profilePicture?.url ? (
                            <img
                              src={doctor.profilePicture.url}
                              alt={doctor.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <UserRound size={30} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-lg font-bold text-[#123C43]">
                            {doctor.name}
                          </h3>
                          <p className="mt-1 text-sm font-medium text-[#147D80]">
                            {doctor.specialization}
                          </p>
                          <p className="mt-1 text-xs font-medium text-[#789194]">
                            {doctor.qualifications?.length > 0
                              ? doctor.qualifications.join(", ")
                              : "Qualification not added"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                            status,
                          )}`}
                        >
                          {status.replaceAll("_", " ").toUpperCase()}
                        </span>

                        <div className="flex items-center gap-1 text-sm font-semibold text-[#123C43]">
                          <IndianRupee size={15} />
                          {doctor.consultationFee}
                        </div>
                      </div>

                      {doctor.statusMessage && (
                        <div className="mt-4 rounded-xl border border-[#DCEAE7] bg-[#F2FAF9] p-3 text-sm leading-5 text-[#527477]">
                          {doctor.statusMessage}
                        </div>
                      )}

                      {doctor.expectedReturnTime && (
                        <p className="mt-3 flex items-center gap-2 text-xs text-[#789194]">
                          <Clock3 size={14} />
                          Expected return:{" "}
                          {new Date(doctor.expectedReturnTime).toLocaleString(
                            "en-IN",
                          )}
                        </p>
                      )}

                      <div className="mt-6 border-t border-[#E8F0EF] pt-5">
                        <label className="text-sm font-semibold text-[#123C43]">
                          Appointment date
                        </label>

                        <input
                          type="date"
                          value={selectedDate}
                          min={new Date().toLocaleDateString("en-CA")}
                          onChange={(e) =>
                            setDoctorSelections((prev) => ({
                              ...prev,
                              [doctor._id]: {
                                ...prev[doctor._id],
                                date: e.target.value,
                                time: "",
                              },
                            }))
                          }
                          className="mt-2 w-full rounded-xl border border-[#DCEAE7] bg-white p-3 text-sm text-[#123C43] outline-none transition focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
                        />

                        {selectedDate && (
                          <div className="mt-5">
                            <p className="mb-3 text-sm font-semibold text-[#123C43]">
                              Select a time
                            </p>

                            <div className="grid grid-cols-3 gap-2">
                              {timeSlots.map((time) => (
                                <button
                                  key={time}
                                  type="button"
                                  onClick={() =>
                                    setDoctorSelections((prev) => ({
                                      ...prev,
                                      [doctor._id]: {
                                        ...prev[doctor._id],
                                        time,
                                      },
                                    }))
                                  }
                                  className={`rounded-lg border p-2.5 text-sm font-medium transition ${
                                    selectedTime === time
                                      ? "border-[#147D80] bg-[#147D80] text-white"
                                      : "border-[#DCEAE7] bg-white text-[#527477] hover:border-[#147D80] hover:text-[#147D80]"
                                  }`}
                                >
                                  {new Date(
                                    `2000-01-01T${time}:00`,
                                  ).toLocaleTimeString("en-IN", {
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <button
                          onClick={() => handleBookAppointment(doctor._id)}
                          disabled={!isAvailable}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#147D80] p-3.5 text-sm font-bold text-white transition hover:bg-[#123C43] disabled:cursor-not-allowed disabled:bg-gray-300"
                        >
                          {isAvailable
                            ? "Book appointment"
                            : "Currently unavailable"}
                          {isAvailable && <ArrowRight size={17} />}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* My Appointments */}
        <section id="appointments" className="scroll-mt-24">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#147D80]">
                <CalendarDays size={18} />
                YOUR VISITS
              </div>

              <h2 className="text-2xl font-bold text-[#123C43] md:text-3xl">
                My appointments
              </h2>

              <p className="mt-2 text-sm text-[#789194]">
                Keep track of your upcoming and previous appointments.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Filter size={17} className="text-[#527477]" />

              <select
                value={appointmentFilter}
                onChange={(e) => setAppointmentFilter(e.target.value)}
                className="min-w-[160px] rounded-xl border border-[#DCEAE7] bg-white px-4 py-3 text-sm font-semibold text-[#123C43] outline-none transition focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
              >
                <option value="booked">Booked</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="all">All appointments</option>
              </select>
            </div>
          </div>

          {appointments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C6E9E3] bg-white p-10 text-center">
              <CalendarDays size={36} className="mx-auto text-[#147D80]" />
              <h3 className="mt-4 font-bold text-[#123C43]">
                No appointments yet
              </h3>
              <p className="mt-2 text-sm text-[#789194]">
                Your booked appointments will appear here.
              </p>
              <button
                onClick={() =>
                  document
                    .getElementById("doctors")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="mt-5 rounded-xl bg-[#147D80] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#123C43]"
              >
                Find a doctor
              </button>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C6E9E3] bg-white p-10 text-center">
              <CalendarCheck size={35} className="mx-auto text-[#147D80]" />
              <h3 className="mt-4 font-bold text-[#123C43]">
                No {appointmentFilter} appointments
              </h3>
              <p className="mt-2 text-sm text-[#789194]">
                There are no appointments in this category right now.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => {
                const isBooked = appointment.status === "booked";
                const isCompleted = appointment.status === "completed";

                return isBooked ? (
                  <article
                    key={appointment._id}
                    className="rounded-2xl border border-[#DCEAE7] bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-[#123C43]">
                          {appointment.doctorId?.name || "Doctor"}
                        </h3>

                        <p className="mt-1 text-sm text-[#789194]">
                          {appointment.doctorId?.specialization}
                        </p>
                      </div>

                      <span className="rounded-full bg-[#E5F5F2] px-3 py-1.5 text-xs font-bold text-[#147D80]">
                        BOOKED
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-4 text-sm text-[#527477]">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={16} className="text-[#147D80]" />
                        {formatAppointmentDate(appointment.appointmentDate)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock3 size={16} className="text-[#147D80]" />
                        {formatAppointmentTime(appointment.appointmentDate)}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between rounded-xl bg-[#123C43] p-5 text-white">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-[#B8D5D2]">
                          Token number
                        </p>
                        <p className="mt-1 text-4xl font-extrabold">
                          <span className="text-[#20A5A1]">#</span>
                          {appointment.tokenNumber}
                        </p>
                      </div>

                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-[#8DD8CE]">
                        <Stethoscope size={25} />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        onClick={() => fetchQueuePosition(appointment._id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E5F5F2] px-4 py-3 text-sm font-semibold text-[#147D80] transition hover:bg-[#DCEAE7]"
                      >
                        <Activity size={16} />
                        Track queue
                      </button>

                      <button
                        onClick={() => handleCancelAppointment(appointment._id)}
                        className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <XCircle size={16} />
                        Cancel
                      </button>
                    </div>

                    {queueDetails[appointment._id] && (
                      <div className="mt-5 rounded-xl border border-[#C6E9E3] bg-[#F2FAF9] p-4">
                        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#147D80]">
                          <Activity size={17} />
                          Live queue details
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-[#789194]">
                              Patients ahead
                            </p>
                            <p className="mt-1 text-xl font-bold text-[#123C43]">
                              {queueDetails[appointment._id].patientsAhead}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-[#789194]">
                              Estimated wait
                            </p>
                            <p className="mt-1 text-xl font-bold text-[#123C43]">
                              {
                                queueDetails[appointment._id]
                                  .estimatedWaitingTime
                              }{" "}
                              min
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                ) : (
                  <article
                    key={appointment._id}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border px-5 py-4 sm:flex-row sm:items-center ${
                      isCompleted
                        ? "border-blue-100 bg-white"
                        : "border-[#E5E9E8] bg-[#F8FAFA]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          isCompleted
                            ? "bg-blue-50 text-blue-600"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 size={22} />
                        ) : (
                          <XCircle size={22} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-[#123C43]">
                          {appointment.doctorId?.name || "Doctor"}
                        </h3>

                        <p className="mt-1 text-sm text-[#789194]">
                          {appointment.doctorId?.specialization ||
                            "Appointment"}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#789194]">
                          <span className="flex items-center gap-1">
                            <CalendarDays size={13} />
                            {formatAppointmentDate(appointment.appointmentDate)}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock3 size={13} />
                            {formatAppointmentTime(appointment.appointmentDate)}
                          </span>

                          <span>Token #{appointment.tokenNumber}</span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:shrink-0">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                          <CheckCircle2 size={14} />
                          COMPLETED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-600">
                          <XCircle size={14} />
                          CANCELLED
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-16 border-t border-[#DCEAE7] pt-7 text-center">
          <p className="text-xl font-extrabold tracking-tight">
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
}

export default PatientDashboard;
