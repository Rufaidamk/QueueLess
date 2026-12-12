import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await API.post("/auth/register", {
        name,
        email,
        password,
      });

      console.log(response.data);

      navigate("/login");
    } catch (error) {
      setError(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div>
      <div className="min-h-screen flex items-center justify-center bg-blue-950">
        <div className="bg-white p-8 rounded-xl w-96">
          <h1 className="text-3xl font-bold text-blue-950 text-center">
            Create Account
          </h1>

          <p className="text-gray-500 text-center mt-2">Register as a user</p>

          <form className="mt-6" onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border p-3 rounded-lg mb-4"
            />

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border p-3 rounded-lg mb-4"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border p-3 rounded-lg mb-4"
            />

            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

            <button className="w-full bg-blue-950 text-white p-3 rounded-lg">
              Register
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/")}
              className="text-blue-950 font-semibold cursor-pointer"
            >
              Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
