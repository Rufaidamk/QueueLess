import { useState, useEffect } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [currentStatus, setCurrentStatus] = useState("available");
  const [statusMessage, setStatusMessage] = useState("");
  const [expectedReturnTime, setExpectedReturnTime] = useState("");

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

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

  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-blue-950">
          Welcome, Dr. {user?.name}!
        </h1>

        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
        >
          Logout
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow mt-8">
        <h2 className="text-2xl font-bold text-blue-950 mb-5">
          Manage My Status
        </h2>

        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label className="block font-medium mb-2">Current Status</label>

            <select
              value={currentStatus}
              onChange={(e) => setCurrentStatus(e.target.value)}
              className="w-full border p-3 rounded-lg"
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
            <label className="block font-medium mb-2">Status Message</label>

            <input
              type="text"
              value={statusMessage}
              onChange={(e) => setStatusMessage(e.target.value)}
              placeholder="Example: Attending an emergency"
              className="w-full border p-3 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-medium mb-2">
              Expected Return Time
            </label>

            <input
              type="datetime-local"
              value={expectedReturnTime}
              onChange={(e) => setExpectedReturnTime(e.target.value)}
              className="w-full border p-3 rounded-lg"
            />
          </div>

          <button
            type="submit"
            className="bg-blue-950 text-white px-6 py-3 rounded-lg hover:bg-blue-900"
          >
            Update Status
          </button>
        </form>
      </div>
      <h2 className="text-2xl font-bold text-blue-950 mt-10 mb-5">
        My Appointments
      </h2>

      {appointments.length === 0 ? (
        <p className="text-gray-500">No appointments available.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {appointments.map((appointment) => (
            <div
              key={appointment._id}
              className="bg-white p-6 rounded-xl shadow"
            >
              <h3 className="text-xl font-bold text-blue-950">
                {appointment.patientId?.name}
              </h3>

              <p className="mt-2 text-gray-600">
                Email: {appointment.patientId?.email}
              </p>

              <p className="mt-2 text-gray-600">
                Token Number: {appointment.tokenNumber}
              </p>

              <p className="mt-2 text-gray-600">
                Date: {new Date(appointment.appointmentDate).toLocaleString()}
              </p>

              <p className="mt-2 text-gray-600">
                Status: {appointment.status}
              </p>

              {appointment.status === "booked" && (
                <button
                  onClick={() => handleCompleteAppointment(appointment._id)}
                  className="mt-4 bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-green-800"
                >
                  Complete Appointment
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  // </div >
  );
}

export default DoctorDashboard;
