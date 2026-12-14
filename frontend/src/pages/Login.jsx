
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  HeartPulse,
  CalendarDays,
  Activity,
} from "lucide-react";
import API from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      const role = response.data.user.role;

      if (role === "patient") {
        navigate("/patient");
      } else if (role === "doctor") {
        navigate("/doctor");
      } else if (role === "admin") {
        navigate("/admin");
      } else {
        setError("Your account role is not recognised.");
      }
    } catch (error) {
      setError(
        error.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2FAF9]">

      {/* NAVBAR */}
      <nav className="border-b border-[#E3EFED] bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <a
            href="/"
            className="text-2xl font-extrabold tracking-tight"
          >
            <span className="text-black">Queue</span>
            <span className="text-[#147D80]">Less</span>
            <span className="text-[#20A5A1]">.</span>
          </a>

          <button
            onClick={() => navigate("/register")}
            className="text-sm font-semibold text-[#147D80] transition hover:text-[#123C43]"
          >
            Create an account
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="flex min-h-[calc(100vh-73px)] items-center justify-center px-5 py-12">

        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#DCEAE7] bg-white shadow-xl shadow-[#123C43]/5 lg:grid-cols-2">

          {/* LEFT PANEL */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-[#123C43] p-10 text-white lg:flex">

            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#147D80]/30 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#20A5A1]/20 blur-3xl" />

            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#8DD8CE]">
                <HeartPulse size={30} />
              </div>

              <p className="mt-10 text-sm font-bold uppercase tracking-[0.2em] text-[#8DD8CE]">
                Welcome back
              </p>

              <h1 className="mt-5 max-w-sm text-4xl font-extrabold leading-tight">
                Your healthcare journey continues here.
              </h1>

              <p className="mt-5 max-w-sm text-base leading-8 text-[#C6E9E3]">
                Sign in to manage your appointments, check doctor
                availability and stay updated on your queue.
              </p>
            </div>

            <div className="relative mt-12 space-y-5">

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-[#8DD8CE]">
                  <CalendarDays size={22} />
                </div>
                <div>
                  <p className="font-semibold">Manage appointments</p>
                  <p className="mt-1 text-sm text-[#B6D5D1]">
                    View your upcoming hospital visits.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-[#8DD8CE]">
                  <Activity size={22} />
                </div>
                <div>
                  <p className="font-semibold">Track your queue</p>
                  <p className="mt-1 text-sm text-[#B6D5D1]">
                    Follow your token and estimated wait.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-[#8DD8CE]">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <p className="font-semibold">Secure access</p>
                  <p className="mt-1 text-sm text-[#B6D5D1]">
                    Access your account securely.
                  </p>
                </div>
              </div>

            </div>

            <p className="relative mt-12 text-xs text-[#9ABDB8]">
              © 2026 QueueLess. All rights reserved.
            </p>
          </div>

          {/* RIGHT PANEL - LOGIN FORM */}
          <div className="flex items-center justify-center p-7 sm:p-10 lg:p-12">

            <div className="w-full max-w-md">

              <div className="mb-8 lg:hidden">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F5F2] text-[#147D80]">
                  <HeartPulse size={28} />
                </div>

                <p className="text-sm font-bold uppercase tracking-wider text-[#147D80]">
                  Welcome to QueueLess
                </p>
              </div>

              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#147D80]">
                  Your account
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-[#123C43]">
                  Welcome back!
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#668386]">
                  Enter your details to access your QueueLess account.
                </p>
              </div>

              <form onSubmit={handleLogin} className="mt-8 space-y-5">

                {/* EMAIL */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                    Email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#829D9E]"
                    />

                    <input
                      type="email"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[#DCEAE7] bg-[#FAFDFC] py-3.5 pl-12 pr-4 text-sm text-[#123C43] outline-none transition placeholder:text-[#9AAFB0] focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                    Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#829D9E]"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[#DCEAE7] bg-[#FAFDFC] py-3.5 pl-12 pr-12 text-sm text-[#123C43] outline-none transition placeholder:text-[#9AAFB0] focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#829D9E] transition hover:text-[#147D80]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                  <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {error}
                  </div>
                )}

                {/* LOGIN BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#147D80] py-4 font-semibold text-white shadow-md shadow-[#147D80]/15 transition hover:bg-[#10696C] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Signing in..." : "Login to your account"}
                  {!loading && <ArrowRight size={18} />}
                </button>

              </form>

              {/* REGISTER LINK */}
              <p className="mt-7 text-center text-sm text-[#668386]">
                Don't have an account?{" "}
                <button
                  onClick={() => navigate("/register")}
                  className="font-bold text-[#147D80] transition hover:text-[#123C43]"
                >
                  Register
                </button>
              </p>

              <div className="mt-8 flex items-center justify-center gap-2 border-t border-[#E8F0EE] pt-6 text-xs text-[#829D9E]">
                <ShieldCheck size={15} />
                Your account details are protected.
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;
