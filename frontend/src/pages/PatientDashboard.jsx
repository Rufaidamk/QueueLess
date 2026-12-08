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

      setQueueDetails((prev) => {
        const updatedQueueDetails = { ...prev };

        queueResponses.forEach(({ appointmentId, queueData }) => {
          updatedQueueDetails[appointmentId] = queueData;
        });

        return updatedQueueDetails;
      });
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

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-blue-950">
            Welcome, {user.name}!
          </h1>

          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
          >
            Logout
          </button>
        </div>
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-blue-950 mb-5">
            Available Doctors
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <div key={doctor._id} className="bg-white p-6 rounded-xl shadow">
                <h3 className="text-xl font-bold text-blue-950">
                  {doctor.name}
                </h3>

                <p className="text-gray-500 mt-2">{doctor.specialization}</p>

                <div className="mt-3">
                  <p className="text-xs font-medium text-gray-700 mb-1">
                    Doctor Status
                  </p>

                  <span
                    className={`inline-block px-3 py-1 rounded-full text-[12px] font-medium  ${
                      (doctor.currentStatus || "available") === "available"
                        ? "bg-green-100 text-green-700"
                        : doctor.currentStatus === "emergency"
                          ? "bg-red-100 text-red-700"
                          : doctor.currentStatus === "on_break"
                            ? "bg-yellow-100 text-yellow-700"
                            : doctor.currentStatus === "unavailable"
                              ? "bg-gray-200 text-gray-700"
                              : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {(doctor.currentStatus || "available")
                      .replaceAll("_", " ")
                      .toUpperCase()}
                  </span>
                </div>

                {doctor.statusMessage && (
                  <p className="text-red-500 text-sm mt-1">
                    {doctor.statusMessage}
                  </p>
                )}

                <p className="text-gray-700 mt-2">
                  Consultation Fee: ₹{doctor.consultationFee}
                </p>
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
                  className="w-full border p-3 rounded-lg mt-4"
                />

                {doctorSelections[doctor._id]?.date && (
                  <div className="mt-4">
                    <h4 className="font-semibold text-blue-950 mb-3">
                      Available Time Slots
                    </h4>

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
                          className={`p-2 rounded-lg border ${
                            doctorSelections[doctor._id]?.time === time
                              ? "bg-blue-950 text-white"
                              : "bg-white text-blue-950"
                          }`}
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
                        >
                          {new Date(`2000-01-01T${time}:00`).toLocaleTimeString(
                            "en-US",
                            { hour: "numeric", minute: "2-digit" },
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  onClick={() => handleBookAppointment(doctor._id)}
                  className="w-full bg-blue-950 text-white p-3 rounded-lg mt-5 hover:bg-blue-800"
                >
                  Book Appointment
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-bold text-blue-950 mb-5">
            My Appointments
          </h2>

          {appointments.length === 0 ? (
            <p className="text-gray-500">
              You haven't booked any appointments yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {appointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="bg-white p-6 rounded-xl shadow"
                >
                  <h3 className="text-lg font-bold text-blue-950">
                    {appointment.doctorId?.name}
                  </h3>

                  <p className="mt-2 text-gray-600">
                    Date:{" "}
                    {new Date(appointment.appointmentDate).toLocaleDateString()}
                  </p>

                  <p className="mt-2 text-gray-600">
                    Token Number: {appointment.tokenNumber}
                  </p>

                  <p className="mt-2 text-gray-600">
                    Status: {appointment.status}
                  </p>
                  {appointment.status === "booked" && (
                    <div className="mt-4">
                      <button
                        onClick={() => fetchQueuePosition(appointment._id)}
                        className="bg-blue-950 text-white px-4 py-2 rounded-lg"
                      >
                        Track My Queue
                      </button>

                      {queueDetails[appointment._id] && (
                        <div className="mt-4 bg-blue-50 p-4 rounded-lg">
                          <p>
                            Token Number:{" "}
                            {queueDetails[appointment._id].tokenNumber}
                          </p>

                          <p>
                            Patients Ahead:{" "}
                            {queueDetails[appointment._id].patientsAhead}
                          </p>

                          <p>
                            Estimated Waiting Time:{" "}
                            {queueDetails[appointment._id].estimatedWaitingTime}{" "}
                            minutes
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                  {appointment.status === "booked" && (
                    <button
                      onClick={() => handleCancelAppointment(appointment._id)}
                      className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                    >
                      Cancel Appointment
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PatientDashboard;
