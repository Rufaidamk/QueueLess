import socket from "../services/socket";
import React from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const AdminDashboard = () => {
  const [doctorData, setDoctorData] = React.useState({
    name: "",
    email: "",
    password: "",
    specialization: "",
    experience: "",
    consultationFee: "",
    hospitalName: "",
  });

  const [doctors, setDoctors] = React.useState([]);
  const [appointments, setAppointments] = React.useState([]);

  const navigate = useNavigate();

  // Fetch all doctors
  const fetchDoctors = async () => {
    try {
      const response = await API.get("/doctor/all");
      setDoctors(response.data.doctors);
    } catch (error) {
      console.log("Error fetching doctors:", error);
    }
  };

  // Fetch all appointments
  const fetchAppointments = async () => {
    try {
      const response = await API.get("/appointment/all");
      setAppointments(response.data.appointments);
    } catch (error) {
      console.log("Error fetching appointments:", error);
    }
  };

  React.useEffect(() => {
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

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleChange = (e) => {
    setDoctorData({
      ...doctorData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post("/doctor/add", doctorData);

      alert(response.data.message);

      setDoctorData({
        name: "",
        email: "",
        password: "",
        specialization: "",
        experience: "",
        consultationFee: "",
        hospitalName: "",
      });

      fetchDoctors();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add doctor");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow px-8 py-5 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-700">QueueLess Admin</h1>

        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600"
        >
          Logout
        </button>
      </header>

      <main className="p-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          Admin Dashboard
        </h2>

        <p className="text-gray-500 mb-8">
          Manage doctors and hospital appointments.
        </p>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">Total Doctors</h3>
            <p className="text-3xl font-bold text-blue-700 mt-2">
              {doctors.length}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">Total Appointments</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {appointments.length}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">Hospital Status</h3>
            <p className="text-xl font-bold text-green-600 mt-2">Active</p>
          </div>
        </div>

        {/* Add Doctor Form */}
        <div className="bg-white p-8 rounded-xl shadow mt-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            Add New Doctor
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            <input
              type="text"
              name="name"
              placeholder="Doctor Name"
              value={doctorData.name}
              onChange={handleChange}
              required
              className="border p-3 rounded-lg"
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={doctorData.email}
              onChange={handleChange}
              required
              className="border p-3 rounded-lg"
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={doctorData.password}
              onChange={handleChange}
              required
              className="border p-3 rounded-lg"
            />

            <input
              type="text"
              name="specialization"
              placeholder="Specialization"
              value={doctorData.specialization}
              onChange={handleChange}
              required
              className="border p-3 rounded-lg"
            />

            <input
              type="number"
              name="experience"
              placeholder="Experience (years)"
              value={doctorData.experience}
              onChange={handleChange}
              required
              min="0"
              className="border p-3 rounded-lg"
            />

            <input
              type="number"
              name="consultationFee"
              placeholder="Consultation Fee"
              value={doctorData.consultationFee}
              onChange={handleChange}
              required
              min="0"
              className="border p-3 rounded-lg"
            />

            <input
              type="text"
              name="hospitalName"
              placeholder="Hospital Name"
              value={doctorData.hospitalName}
              onChange={handleChange}
              required
              className="border p-3 rounded-lg"
            />

            <button
              type="submit"
              className="bg-blue-600 text-white rounded-lg p-3 hover:bg-blue-700 md:col-span-2"
            >
              Add Doctor
            </button>
          </form>
        </div>

        {/* Doctors List */}
        <div className="bg-white p-8 rounded-xl shadow mt-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            Registered Doctors
          </h2>

          {doctors.length === 0 ? (
            <p className="text-gray-500">No doctors registered yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="p-3">Doctor</th>
                    <th className="p-3">Specialization</th>
                    <th className="p-3">Experience</th>
                    <th className="p-3">Consultation Fee</th>
                    <th className="p-3">Hospital</th>
                  </tr>
                </thead>

                <tbody>
                  {doctors.map((doctor) => (
                    <tr key={doctor._id} className="border-b">
                      <td className="p-3 font-medium">{doctor.name}</td>
                      <td className="p-3">{doctor.specialization}</td>
                      <td className="p-3">{doctor.experience} years</td>
                      <td className="p-3">₹{doctor.consultationFee}</td>
                      <td className="p-3">{doctor.hospitalName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Appointments List */}
        <div className="bg-white p-8 rounded-xl shadow mt-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            All Appointments
          </h2>

          {appointments.length === 0 ? (
            <p className="text-gray-500">No appointments found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="p-3">Patient</th>
                    <th className="p-3">Doctor</th>
                    <th className="p-3">Date & Time</th>
                    <th className="p-3">Token</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment._id} className="border-b">
                      <td className="p-3">
                        <p className="font-medium">
                          {appointment.patientId?.name || "Unknown patient"}
                        </p>
                        <p className="text-sm text-gray-500">
                          {appointment.patientId?.email || "No email"}
                        </p>
                      </td>

                      <td className="p-3">
                        <p className="font-medium">
                          {appointment.doctorId?.name || "Unknown doctor"}
                        </p>
                        <p className="text-sm text-gray-500">
                          {appointment.doctorId?.specialization || "N/A"}
                        </p>
                      </td>

                      <td className="p-3">
                        {appointment.appointmentDate
                          ? new Date(
                              appointment.appointmentDate,
                            ).toLocaleString()
                          : "N/A"}
                      </td>

                      <td className="p-3">
                        {appointment.tokenNumber ?? "N/A"}
                      </td>

                      <td className="p-3">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            appointment.status === "booked"
                              ? "bg-blue-100 text-blue-700"
                              : appointment.status === "completed"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {appointment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
