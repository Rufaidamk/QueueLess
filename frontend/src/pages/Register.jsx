
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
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

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/register", {
        name,
        email,
        password,
      });

      console.log(response.data);

      navigate("/login");
    } catch (error) {
      setError(
        error.response?.data?.message || "Registration failed"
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
            onClick={() => navigate("/login")}
            className="text-sm font-semibold text-[#147D80] transition hover:text-[#123C43]"
          >
            Already registered? Login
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
                Welcome to QueueLess
              </p>

              <h1 className="mt-5 max-w-sm text-4xl font-extrabold leading-tight">
                Healthcare that works around you.
              </h1>

              <p className="mt-5 max-w-sm text-base leading-8 text-[#C6E9E3]">
                Create your account and experience a simpler way to
                book appointments and follow your hospital queue.
              </p>
            </div>

            <div className="relative mt-12 space-y-5">

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-[#8DD8CE]">
                  <CalendarDays size={22} />
                </div>
                <div>
                  <p className="font-semibold">Easy appointments</p>
                  <p className="mt-1 text-sm text-[#B6D5D1]">
                    Book visits at your convenience.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-[#8DD8CE]">
                  <Activity size={22} />
                </div>
                <div>
                  <p className="font-semibold">Live queue tracking</p>
                  <p className="mt-1 text-sm text-[#B6D5D1]">
                    Stay updated on your waiting time.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-[#8DD8CE]">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <p className="font-semibold">Your account, your care</p>
                  <p className="mt-1 text-sm text-[#B6D5D1]">
                    Access your appointments in one place.
                  </p>
                </div>
              </div>

            </div>

            <p className="relative mt-12 text-xs text-[#9ABDB8]">
              © 2026 QueueLess. All rights reserved.
            </p>
          </div>

          {/* RIGHT PANEL - REGISTRATION FORM */}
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
                  Get started
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-[#123C43]">
                  Create your account
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#668386]">
                  Register to book appointments and manage your
                  hospital visits with ease.
                </p>
              </div>

              <form onSubmit={handleRegister} className="mt-8 space-y-5">

                {/* NAME */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#123C43]">
                    Full name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#829D9E]"
                    />

                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[#DCEAE7] bg-[#FAFDFC] py-3.5 pl-12 pr-4 text-sm text-[#123C43] outline-none transition placeholder:text-[#9AAFB0] focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
                    />
                  </div>
                </div>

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
                      placeholder="Create a password"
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

                {/* SUBMIT BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#147D80] py-4 font-semibold text-white shadow-md shadow-[#147D80]/15 transition hover:bg-[#10696C] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating account..." : "Create account"}
                  {!loading && <ArrowRight size={18} />}
                </button>

              </form>

              {/* LOGIN LINK */}
              <p className="mt-7 text-center text-sm text-[#668386]">
                Already have an account?{" "}
                <button
                  onClick={() => navigate("/login")}
                  className="font-bold text-[#147D80] transition hover:text-[#123C43]"
                >
                  Login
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

export default Register;
