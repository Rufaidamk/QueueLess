import { io } from "socket.io-client";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Home() {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch doctors from backend
  const fetchDoctors = async () => {
    try {
      const response = await API.get("/doctor/all");
      setDoctors(response.data.doctors);
      setError("");
    } catch (err) {
      setError("Unable to load doctors. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);


  useEffect(() => {
  const socket = io("http://localhost:5000");

  socket.on("doctorStatusUpdated", (updatedDoctor) => {
    setDoctors((previousDoctors) =>
      previousDoctors.map((doctor) =>
        doctor._id === updatedDoctor.doctorId
          ? {
              ...doctor,
              currentStatus: updatedDoctor.currentStatus,
              statusMessage: updatedDoctor.statusMessage,
              expectedReturnTime: updatedDoctor.expectedReturnTime,
            }
          : doctor
      )
    );
  });

  return () => {
    socket.disconnect();
  };
}, []);

  // Search doctors
  const filteredDoctors = doctors.filter((doctor) => {
    const searchText = search.toLowerCase();

    return (
      doctor.name.toLowerCase().includes(searchText) ||
      doctor.specialization.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 md:px-12 py-5 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-950">
          QueueLess
        </h1>

        <div className="flex gap-3">
          <button
            onClick={() => navigate("/login")}
            className="px-5 py-2 text-blue-950 font-semibold"
          >
            Login
          </button>

          <button
            onClick={() => navigate("/register")}
            className="bg-blue-950 text-white px-5 py-2 rounded-lg"
          >
            Register
          </button>
        </div>
      </nav>

      {/* Hero section */}
      <section className="bg-blue-950 text-white px-6 py-16 md:py-24 text-center">
        <h2 className="text-3xl md:text-5xl font-bold">
          Find the right doctor.
          <br />
          Skip the waiting.
        </h2>

        <p className="mt-5 text-blue-100 text-lg">
          Check doctor availability and plan your hospital visit.
        </p>

        <div className="max-w-xl mx-auto mt-8">
          <input
            type="text"
            placeholder="Search by doctor name or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-4 rounded-xl text-gray-800 outline-none"
          />
        </div>
      </section>

      {/* Doctor section */}
      <section className="max-w-7xl mx-auto px-6 py-12">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-blue-950">
              Available Doctors
            </h2>
            <p className="text-gray-500 mt-1">
              Check the latest doctor status before visiting.
            </p>
          </div>
        </div>

        {loading && (
          <p className="text-center py-10 text-gray-500">
            Loading doctors...
          </p>
        )}

        {error && (
          <p className="text-center py-10 text-red-500">
            {error}
          </p>
        )}

        {!loading && !error && filteredDoctors.length === 0 && (
          <p className="text-center py-10 text-gray-500">
            No doctors found.
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {filteredDoctors.map((doctor) => (
            <div
              key={doctor._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-blue-950">
                    Dr. {doctor.name}
                  </h3>

                  <p className="text-blue-700 mt-1">
                    {doctor.specialization}
                  </p>
                </div>

                <span
                  className={`text-xs font-semibold px-3 py-2 rounded-full ${
                    doctor.currentStatus === "available"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {doctor.currentStatus === "available"
                    ? "Available"
                    : "Unavailable"}
                </span>
              </div>

              <div className="mt-6 space-y-3 text-sm text-gray-600">
                <p>
                  Experience: {doctor.experience} years
                </p>

                <p>
                  Consultation Fee: ₹{doctor.consultationFee}
                </p>

                <p>
                  Hospital: {doctor.hospitalName}
                </p>
              </div>

              {doctor.statusMessage && (
                <div className="mt-5 bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-blue-900">
                    {doctor.statusMessage}
                  </p>
                </div>
              )}

              {doctor.expectedReturnTime && (
                <p className="text-sm text-gray-500 mt-3">
                  Expected return:{" "}
                  {new Date(doctor.expectedReturnTime).toLocaleString()}
                </p>
              )}

              <button
                onClick={() => navigate("/login")}
                className="w-full mt-6 bg-blue-950 text-white py-3 rounded-lg hover:bg-blue-900"
              >
                Login to Book
              </button>
            </div>
          ))}

        </div>
      </section>

    </div>
  );
}

export default Home;
