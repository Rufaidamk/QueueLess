import { useState, useEffect } from "react";
import API from "../services/api";
import socket from "../services/socket";
import { useNavigate } from "react-router-dom";

function PatientDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [queueDetails, setQueueDetails] = useState({});
  const [doctorSelections, setDoctorSelections] = useState({});

  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const fetchDoctors = async () => {
    try {
      const response = await API.get("/doctor/all");
      setDoctors(response.data.doctors);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await API.get("/appointment/my");
      const updatedAppointments = response.data.appointments;

      setAppointments(updatedAppointments);

      const bookedAppointments = updatedAppointments.filter(
        (appointment) => appointment.status === "booked",
      );

      const queueResponses = await Promise.all(
        bookedAppointments.map(async (appointment) => {
          const queueResponse = await API.get(
            `/appointment/queue/${appointment._id}`,
          );

          return {
            appointmentId: appointment._id,
            queueData: queueResponse.data,
          };
        }),
      );

      const updatedQueueDetails = {};

      queueResponses.forEach(({ appointmentId, queueData }) => {
        updatedQueueDetails[appointmentId] = queueData;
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

  const user = JSON.parse(localStorage.getItem("user"));
  const activeAppointment = appointments.find(
    (appointment) => appointment.status === "booked",
  );

  const activeQueue = activeAppointment
    ? queueDetails[activeAppointment._id]
    : null;

  return (
    <div className="min-h-screen bg-[#F4F7FC]">
      {/* Top Navbar */}
      <header className="bg-[#101D50] text-white px-6 md:px-10 py-5 flex justify-between items-center shadow-lg">
        <h1 className="text-2xl font-bold">
          Queue<span className="text-[#20C5CE]">Less</span>
        </h1>

        <div className="flex items-center gap-4">
          <span className="hidden sm:block text-sm text-blue-100">
            Welcome, {user.name}
          </span>

          <button
            onClick={handleLogout}
            className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 md:px-8 py-10">
        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-sm text-gray-500"></p>

          <h2 className="text-3xl font-bold text-[#101D50] mt-2">
            Good to see you, {user.name}!
          </h2>

          <p className="text-gray-500 mt-2">
            Book appointments and keep track of your queue.
          </p>
        </div>

        {/* Active Token Card */}
        {activeAppointment && (
          <section className="mb-12">
            <div className="bg-gradient-to-br from-[#101D50] to-[#253B7A] rounded-3xl p-7 md:p-10 text-white shadow-xl">
              <div className="flex flex-col md:flex-row justify-between gap-8">
                <div className="flex-1">
                  <p className="text-cyan-300 text-sm font-semibold uppercase tracking-wider">
                    Your active appointment
                  </p>

                  <h3 className="text-2xl font-bold mt-3">
                    {activeAppointment.doctorId?.name}
                  </h3>

                  <p className="text-blue-200 mt-1">
                    {activeAppointment.doctorId?.specialization}
                  </p>

                  <div className="mt-8">
                    <p className="text-sm text-blue-200 uppercase tracking-wider">
                      Your token number
                    </p>

                    <div className="text-7xl md:text-8xl font-extrabold mt-2">
                      <span className="text-[#20C5CE]">#</span>
                      <span className="text-white">
                        {activeAppointment.tokenNumber}
                      </span>
                    </div>
                  </div>

                  <p className="text-blue-100 mt-5">
                    Appointment date:{" "}
                    {new Date(
                      activeAppointment.appointmentDate,
                    ).toLocaleDateString()}
                  </p>
                </div>

                {/* Queue Circle */}
                <div className="flex flex-col items-center justify-center">
                  <div className="w-36 h-36 rounded-full border-[10px] border-[#20C5CE] flex flex-col items-center justify-center shadow-[0_0_25px_rgba(32,197,206,0.25)]">
                    <span className="text-4xl font-bold">
                      {activeQueue?.patientsAhead ?? "—"}
                    </span>

                    <span className="text-xs text-blue-200">Ahead of you</span>
                  </div>

                  <p className="mt-4 text-sm text-blue-200">
                    Live queue position
                  </p>

                  {activeQueue && (
                    <p className="text-[#20C5CE] font-semibold mt-2">
                      Estimated wait: {activeQueue.estimatedWaitingTime} min
                    </p>
                  )}

                  <button
                    onClick={() => fetchQueuePosition(activeAppointment._id)}
                    className="mt-5 bg-[#20C5CE] hover:bg-cyan-300 text-[#101D50] font-bold px-6 py-3 rounded-xl"
                  >
                    Refresh Queue
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Doctors Section */}
        <section id="doctors" className="mb-14">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-[#101D50]">
              Find Your Doctor
            </h2>

            <p className="text-gray-500 mt-1">
              Check doctor status and book your appointment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <div
                key={doctor._id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition p-6"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-[#101D50]">
                      Dr. {doctor.name}
                    </h3>

                    <p className="text-[#159CA8] font-medium mt-1">
                      {doctor.specialization}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-bold px-3 py-2 rounded-full ${
                      (doctor.currentStatus || "available") === "available"
                        ? "bg-teal-100 text-teal-700"
                        : doctor.currentStatus === "emergency"
                          ? "bg-red-100 text-red-700"
                          : doctor.currentStatus === "on_break"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {(doctor.currentStatus || "available")
                      .replaceAll("_", " ")
                      .toUpperCase()}
                  </span>
                </div>

                <div className="mt-5 space-y-3 text-sm text-gray-600">
                  <p>
                    Consultation Fee:{" "}
                    <span className="font-semibold text-[#101D50]">
                      ₹{doctor.consultationFee}
                    </span>
                  </p>

                  {doctor.statusMessage && (
                    <div className="bg-blue-50 text-blue-900 p-3 rounded-lg">
                      {doctor.statusMessage}
                    </div>
                  )}

                  {doctor.expectedReturnTime && (
                    <p>
                      Expected return:{" "}
                      {new Date(doctor.expectedReturnTime).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="border-t mt-5 pt-5">
                  <label className="text-sm font-semibold text-[#101D50]">
                    Choose appointment date
                  </label>

                  <input
                    type="date"
                    value={doctorSelections[doctor._id]?.date || ""}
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
                    className="w-full border border-gray-200 p-3 rounded-lg mt-2 outline-none focus:ring-2 focus:ring-[#20C5CE]"
                  />

                  {doctorSelections[doctor._id]?.date && (
                    <div className="mt-5">
                      <p className="text-sm font-semibold text-[#101D50] mb-3">
                        Available Time Slots
                      </p>

                      <div className="grid grid-cols-2 gap-2">
                        {[
                          "09:00",
                          "09:30",
                          "10:00",
                          "10:30",
                          "11:00",
                          "11:30",
                          "12:00",
                          "12:30",
                        ].map((time) => (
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
                            className={`p-2 rounded-lg text-sm font-medium border ${
                              doctorSelections[doctor._id]?.time === time
                                ? "bg-[#101D50] text-white border-[#101D50]"
                                : "bg-white text-[#101D50] border-gray-200 hover:border-[#20C5CE]"
                            }`}
                          >
                            {new Date(
                              `2000-01-01T${time}:00`,
                            ).toLocaleTimeString("en-US", {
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
                    disabled={
                      (doctor.currentStatus || "available") !== "available"
                    }
                    className="w-full mt-5 bg-[#101D50] hover:bg-[#253B7A] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold p-3 rounded-xl"
                  >
                    {(doctor.currentStatus || "available") === "available"
                      ? "Book Appointment"
                      : "Currently Unavailable"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* My Appointments */}
        <section id="appointments">
          <h2 className="text-2xl font-bold text-[#101D50]">My Appointments</h2>

          <p className="text-gray-500 mt-1 mb-6">
            View and manage your appointments.
          </p>

          {appointments.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center text-gray-500">
              You haven't booked any appointments yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {appointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-[#101D50]">
                        {appointment.doctorId?.name}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(appointment.appointmentDate).toLocaleString()}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-2 rounded-full ${
                        appointment.status === "booked"
                          ? "bg-teal-100 text-teal-700"
                          : appointment.status === "completed"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {appointment.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="mt-5 bg-[#101D50] rounded-xl p-5 text-white">
                    <p className="text-xs text-blue-200 uppercase tracking-wider">
                      Token Number
                    </p>

                    <p className="text-5xl font-extrabold mt-2">
                      <span className="text-[#20C5CE]">#</span>
                      {appointment.tokenNumber}
                    </p>
                  </div>

                  {appointment.status === "booked" && (
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        onClick={() => fetchQueuePosition(appointment._id)}
                        className="bg-[#20C5CE] text-[#101D50] font-semibold px-4 py-2 rounded-lg"
                      >
                        Track My Queue
                      </button>

                      <button
                        onClick={() => handleCancelAppointment(appointment._id)}
                        className="border border-red-200 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50"
                      >
                        Cancel Appointment
                      </button>
                    </div>
                  )}

                  {queueDetails[appointment._id] && (
                    <div className="mt-5 bg-[#F0FBFC] border border-cyan-100 p-4 rounded-xl">
                      <p className="font-semibold text-[#101D50] mb-2">
                        Live Queue Details
                      </p>

                      <p className="text-sm text-gray-600">
                        Patients ahead:{" "}
                        {queueDetails[appointment._id].patientsAhead}
                      </p>

                      <p className="text-sm text-gray-600 mt-1">
                        Estimated waiting time:{" "}
                        {queueDetails[appointment._id].estimatedWaitingTime}{" "}
                        minutes
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
export default PatientDashboard;
