
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Baby,
  Bone,
  CalendarDays,
  CheckCircle2,
  Clock3,
  HeartPulse,
  Hospital,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Flower2,
  Ticket,
  Accessibility,
  Menu,
  X,
} from "lucide-react";
import API from "../services/api";

const departments = [
  {
    name: "General Medicine",
    description: "Fever, infections and routine check-ups.",
    Icon: Stethoscope,
  },
  {
    name: "Cardiology",
    description: "Blood pressure, heart follow-ups and ECG review.",
    Icon: HeartPulse,
  },
  {
    name: "Paediatrics",
    description: "Child health and vaccination visits.",
    Icon: Baby,
  },
  {
    name: "Orthopaedics",
    description: "Joints, bones, back and sports injuries.",
    Icon: Bone,
  },
  {
    name: "Gynaecology",
    description: "Women's health and antenatal care.",
    Icon: Flower2,
  },
  {
    name: "Dermatology",
    description: "Skin, hair and allergy concerns.",
    Icon: Sparkles,
  },
];

const steps = [
  {
    number: "01",
    title: "Find your doctor",
    description:
      "Explore doctors and choose the specialist who suits your needs.",
    Icon: Search,
  },
  {
    number: "02",
    title: "Book your appointment",
    description:
      "Choose a convenient date and time for your hospital visit.",
    Icon: CalendarDays,
  },
  {
    number: "03",
    title: "Get your token",
    description:
      "Receive your appointment token and booking details.",
    Icon: Ticket,
  },
  {
    number: "04",
    title: "Track your queue",
    description:
      "Follow your queue position and estimated waiting time.",
    Icon: Clock3,
  },
];

function Home() {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchDoctors = async () => {
    try {
      const response = await API.get("/doctor/all");
      setDoctors(response.data.doctors || []);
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
    const socket = io( 
      import.meta.env.VITE_API_URL.replace("/api", "")
  );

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

  const filteredDoctors = doctors.filter((doctor) => {
    const searchText = search.toLowerCase();

    return (
      (doctor.name || "").toLowerCase().includes(searchText) ||
      (doctor.specialization || "").toLowerCase().includes(searchText)
    );
  });

  const availableDoctors = doctors.filter(
    (doctor) => doctor.currentStatus === "available"
  ).length;

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const getStatusLabel = (status) => {
    const labels = {
      available: "Available",
      in_ot: "In operation theatre",
      in_labour_room: "In labour room",
      emergency: "Emergency",
      on_break: "On break",
      unavailable: "Unavailable",
    };

    return labels[status] || "Unavailable";
  };

  const getStatusStyle = (status) => {
    if (status === "available") {
      return "bg-emerald-50 text-emerald-700 border-emerald-100";
    }

    if (status === "on_break") {
      return "bg-amber-50 text-amber-700 border-amber-100";
    }

    return "bg-rose-50 text-rose-700 border-rose-100";
  };

  return (
    <div className="min-h-screen bg-[#F2FAF9] text-[#123C43]">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-[#E3EFED] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <a
            href="#home"
            className="text-2xl font-extrabold tracking-tight"
          >
            <span className="text-black">Queue</span>
            <span className="text-[#147D80]">Less</span>
            <span className="text-[#20A5A1]">.</span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#home" className="text-sm font-medium text-[#527477] transition hover:text-[#147D80]">
              Home
            </a>
            <a href="#departments" className="text-sm font-medium text-[#527477] transition hover:text-[#147D80]">
              Departments
            </a>
            <a href="#doctors" className="text-sm font-medium text-[#527477] transition hover:text-[#147D80]">
              Doctors
            </a>
            <a href="#about" className="text-sm font-medium text-[#527477] transition hover:text-[#147D80]">
              About
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => navigate("/login")}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-[#123C43] transition hover:bg-[#F2FAF9]"
            >
              Login
            </button>
            <button
              onClick={() => navigate("/register")}
              className="rounded-xl bg-[#147D80] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#10696C]"
            >
              Get Started
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-[#123C43] hover:bg-[#F2FAF9] md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#E3EFED] bg-white px-6 py-5 md:hidden">
            <div className="flex flex-col gap-4">
              <a href="#home" onClick={closeMobileMenu} className="text-sm font-medium">Home</a>
              <a href="#departments" onClick={closeMobileMenu} className="text-sm font-medium">Departments</a>
              <a href="#doctors" onClick={closeMobileMenu} className="text-sm font-medium">Doctors</a>
              <a href="#about" onClick={closeMobileMenu} className="text-sm font-medium">About</a>
              <button
                onClick={() => navigate("/login")}
                className="rounded-xl border border-[#DCEAE7] py-3 font-semibold"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="rounded-xl bg-[#147D80] py-3 font-semibold text-white"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section id="home" className="overflow-hidden px-6 py-16 md:py-24 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#CDE8E3] bg-white px-4 py-2 text-sm font-semibold text-[#147D80]">
              <Activity size={16} />
              A smarter way to manage hospital visits
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-[#123C43] sm:text-5xl lg:text-6xl">
              Good care.
              <br />
              Less waiting.
              <br />
              <span className="text-[#147D80]">More living.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-[#527477] md:text-lg">
              Find the right doctor, book your appointment and stay updated
              on your queue — all in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <button
                onClick={() => navigate("/register")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#147D80] px-7 py-4 font-semibold text-white shadow-lg shadow-[#147D80]/15 transition hover:-translate-y-0.5 hover:bg-[#10696C]"
              >
                Book an appointment
                <ArrowRight size={18} />
              </button>

              <a
                href="#doctors"
                className="inline-flex items-center gap-2 rounded-xl border border-[#C9DEDA] bg-white px-7 py-4 font-semibold text-[#123C43] transition hover:border-[#147D80]"
              >
                Explore doctors
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-7 border-t border-[#DCEAE7] pt-7">
              <div>
                <p className="text-2xl font-bold text-[#123C43]">
                  {doctors.length}
                </p>
                <p className="mt-1 text-xs font-medium text-[#668386]">
                  Registered doctors
                </p>
              </div>
              <div className="h-10 w-px bg-[#DCEAE7]" />
              <div>
                <p className="text-2xl font-bold text-[#147D80]">
                  {availableDoctors}
                </p>
                <p className="mt-1 text-xs font-medium text-[#668386]">
                  Currently available
                </p>
              </div>
              <div className="h-10 w-px bg-[#DCEAE7]" />
              <div>
                <p className="text-2xl font-bold text-[#123C43]">
                  Live
                </p>
                <p className="mt-1 text-xs font-medium text-[#668386]">
                  Queue updates
                </p>
              </div>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#CDEDE7] blur-3xl" />
            <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-[#D9F0ED] blur-3xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-[#DCEAE7] bg-white p-7 shadow-xl shadow-[#123C43]/5 md:p-10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#668386]">
                    YOUR HEALTHCARE, SIMPLIFIED
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-[#123C43]">
                    Your visit, organised.
                  </h3>
                </div>
                <div className="rounded-2xl bg-[#E5F5F2] p-3 text-[#147D80]">
                  <Hospital size={30} />
                </div>
              </div>

              <div className="mt-9 rounded-2xl bg-[#F2FAF9] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#668386]">
                      Doctor availability
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#123C43]">
                      {availableDoctors}{" "}
                      <span className="text-base font-medium text-[#668386]">
                        available now
                      </span>
                    </p>
                  </div>
                  <div className="rounded-full bg-white p-3 text-[#147D80]">
                    <Users size={24} />
                  </div>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#DCEAE7]">
                  <div
                    className="h-full rounded-full bg-[#147D80] transition-all"
                    style={{
                      width: `${
                        doctors.length
                          ? (availableDoctors / doctors.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <p className="mt-3 text-xs text-[#668386]">
                  Availability updates as doctors change their status.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E3EFED] p-5">
                  <div className="mb-4 inline-flex rounded-xl bg-[#E5F5F2] p-3 text-[#147D80]">
                    <CalendarDays size={22} />
                  </div>
                  <p className="font-bold text-[#123C43]">Easy booking</p>
                  <p className="mt-1 text-xs leading-5 text-[#668386]">
                    Choose a doctor and appointment time.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E3EFED] p-5">
                  <div className="mb-4 inline-flex rounded-xl bg-[#E5F5F2] p-3 text-[#147D80]">
                    <Activity size={22} />
                  </div>
                  <p className="font-bold text-[#123C43]">Live tracking</p>
                  <p className="mt-1 text-xs leading-5 text-[#668386]">
                    Follow your queue without repeated checking.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#DCEAE7] bg-white p-4">
                <div className="rounded-full bg-emerald-50 p-2 text-emerald-600">
                  <CheckCircle2 size={19} />
                </div>
                <p className="text-sm font-medium text-[#527477]">
                  Stay informed before you visit.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DEPARTMENTS */}
      <section id="departments" className="bg-white px-6 py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#147D80]">
              Our specialities
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#123C43] md:text-4xl">
              Care for every stage of life
            </h2>
            <p className="mt-4 leading-7 text-[#668386]">
              Explore our departments and find the right specialist for
              your healthcare needs.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map(({ name, description, Icon }) => (
              <div
                key={name}
                className="group rounded-2xl border border-[#E3EFED] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#B8DFD8] hover:shadow-xl hover:shadow-[#123C43]/5"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F5F2] text-[#147D80] transition group-hover:bg-[#147D80] group-hover:text-white">
                  <Icon size={27} strokeWidth={1.8} />
                </div>
                <h3 className="text-lg font-bold text-[#123C43]">
                  {name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#668386]">
                  {description}
                </p>
                <a
                  href="#doctors"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#147D80]"
                >
                  Find a doctor
                  <ArrowUpRight size={16} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DOCTORS */}
      <section id="doctors" className="px-6 py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#147D80]">
                Meet our specialists
              </p>
              <h2 className="mt-3 text-3xl font-extrabold text-[#123C43] md:text-4xl">
                Find your doctor
              </h2>
              <p className="mt-3 max-w-xl leading-7 text-[#668386]">
                Explore registered doctors and check their latest
                availability before booking.
              </p>
            </div>

            <div className="relative w-full md:max-w-sm">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789597]"
              />
              <input
                type="text"
                placeholder="Search doctor or speciality..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-[#DCEAE7] bg-white py-3.5 pl-12 pr-4 text-sm text-[#123C43] outline-none transition placeholder:text-[#9AAFB0] focus:border-[#147D80] focus:ring-2 focus:ring-[#147D80]/10"
              />
            </div>
          </div>

          {loading && (
            <div className="py-16 text-center text-[#668386]">
              <Activity size={30} className="mx-auto mb-3 animate-pulse text-[#147D80]" />
              Loading doctors...
            </div>
          )}

          {error && (
            <div className="mt-10 rounded-xl border border-rose-100 bg-rose-50 p-5 text-center text-sm text-rose-700">
              {error}
              <button
                onClick={fetchDoctors}
                className="ml-2 font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && filteredDoctors.length === 0 && (
            <div className="mt-10 rounded-2xl border border-[#E3EFED] bg-white px-5 py-16 text-center">
              <Search size={32} className="mx-auto text-[#9BB7B5]" />
              <h3 className="mt-4 font-bold text-[#123C43]">
                No doctors found
              </h3>
              <p className="mt-2 text-sm text-[#668386]">
                Try searching with another name or speciality.
              </p>
            </div>
          )}

          {!loading && !error && filteredDoctors.length > 0 && (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
              {filteredDoctors.map((doctor) => (
                <div
                  key={doctor._id}
                  className="overflow-hidden rounded-2xl border border-[#E3EFED] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#123C43]/5"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#E5F5F2] text-xl font-bold text-[#147D80]">
                          {doctor.profilePicture?.url ? (
                            <img
                              src={doctor.profilePicture.url}
                              alt={`Dr. ${doctor.name}`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            (doctor.name || "D")
                              .split(" ")
                              .map((part) => part[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()
                          )}
                        </div>

                        <div>
                          <h3 className="font-bold text-[#123C43]">
                           {doctor.name}
                          </h3>
                          <p className="mt-1 text-sm text-[#147D80]">
                            {doctor.specialization}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(
                          doctor.currentStatus
                        )}`}
                      >
                        {getStatusLabel(doctor.currentStatus)}
                      </span>
                    </div>

                    <div className="mt-7 space-y-3 border-t border-[#EDF3F1] pt-5 text-sm text-[#668386]">
                      <div className="flex items-center justify-between gap-3">
                        <span>Experience</span>
                        <span className="font-semibold text-[#123C43]">
                          {doctor.experience ?? "—"} years
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span>Consultation fee</span>
                        <span className="font-semibold text-[#123C43]">
                          {doctor.consultationFee != null
                            ? `₹${doctor.consultationFee}`
                            : "Not specified"}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <span className="flex items-center gap-1.5">
                          <MapPin size={15} />
                          Hospital
                        </span>
                        <span className="max-w-[60%] text-right font-semibold text-[#123C43]">
                          {doctor.hospitalName || "Not specified"}
                        </span>
                      </div>
                    </div>

                    {doctor.statusMessage && (
                      <div className="mt-5 rounded-xl bg-[#F2FAF9] p-3">
                        <p className="text-xs font-semibold text-[#147D80]">
                          Doctor update
                        </p>
                        <p className="mt-1 text-sm leading-5 text-[#527477]">
                          {doctor.statusMessage}
                        </p>
                      </div>
                    )}

                    {doctor.expectedReturnTime &&
                      doctor.currentStatus !== "available" && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-[#668386]">
                          <Clock3 size={14} />
                          Expected return:{" "}
                          {new Date(
                            doctor.expectedReturnTime
                          ).toLocaleString()}
                        </div>
                      )}

                    <button
                      onClick={() => navigate("/login")}
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#123C43] py-3.5 text-sm font-semibold text-white transition hover:bg-[#147D80]"
                    >
                      Login to book
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white px-6 py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#147D80]">
              Simple and convenient
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#123C43] md:text-4xl">
              Your appointment in four steps
            </h2>
            <p className="mt-4 leading-7 text-[#668386]">
              From finding a specialist to tracking your queue,
              everything is designed to be straightforward.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ number, title, description, Icon }) => (
              <div key={number} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5F5F2] text-[#147D80]">
                  <Icon size={28} strokeWidth={1.8} />
                </div>
                <p className="mt-5 text-xs font-bold tracking-widest text-[#147D80]">
                  STEP {number}
                </p>
                <h3 className="mt-2 text-lg font-bold text-[#123C43]">
                  {title}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#668386]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT / CARE SECTION */}
      <section id="about" className="px-6 py-20 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#147D80]">
              The QueueLess approach
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight text-[#123C43] md:text-4xl">
              Care that feels like a welcome.
            </h2>
            <p className="mt-5 max-w-xl leading-8 text-[#668386]">
              QueueLess is built around one idea: people who are unwell
              should not have to stand and guess. Patients can see an
              estimated wait, families can plan their day, and doctors
              can work through a calm, ordered list instead of a crowded
              corridor.
            </p>
          </div>

          <div className="space-y-5">
            <div className="flex gap-5 rounded-2xl border border-[#DCEAE7] bg-white p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                <Accessibility size={25} />
              </div>
              <div>
                <h3 className="font-bold text-[#123C43]">
                  Thoughtful assistance
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#668386]">
                  Seniors, expectant mothers and people with disabilities
                  can ask hospital staff about priority assistance.
                </p>
              </div>
            </div>

            <div className="flex gap-5 rounded-2xl border border-[#DCEAE7] bg-white p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                <Ticket size={25} />
              </div>
              <div>
                <h3 className="font-bold text-[#123C43]">
                  Support at the front desk
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#668386]">
                  Patients who do not use smartphones can ask hospital
                  staff about getting a printed token.
                </p>
              </div>
            </div>

            <div className="flex gap-5 rounded-2xl border border-[#DCEAE7] bg-white p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E5F5F2] text-[#147D80]">
                <ShieldCheck size={25} />
              </div>
              <div>
                <h3 className="font-bold text-[#123C43]">
                  Privacy comes first
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#668386]">
                  Queue information should respect patient privacy.
                  Public displays should use token numbers, not personal
                  medical details.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-20 lg:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#123C43] px-7 py-14 text-center md:px-16 md:py-16">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#8DD8CE]">
            <HeartPulse size={29} />
          </div>
          <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-extrabold text-white md:text-4xl">
            A better hospital visit starts here.
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#C6E9E3]">
            Find your doctor, book your appointment and make your
            hospital visit more organised.
          </p>
          <button
            onClick={() => navigate("/register")}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-[#123C43] transition hover:bg-[#E5F5F2]"
          >
            Get started
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0D3036] px-6 py-14 text-white lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <a href="#home" className="text-2xl font-extrabold tracking-tight">
                <span className="text-white">Queue</span>
                <span className="text-[#8DD8CE]">Less</span>
                <span className="text-[#20A5A1]">.</span>
              </a>
              <p className="mt-4 max-w-xs text-sm leading-7 text-[#B6D5D1]">
                Real-time appointments and queue care for hospitals
                and clinics.
              </p>
            </div>

            <div>
              <h3 className="font-bold">Patients</h3>
              <div className="mt-5 flex flex-col gap-3 text-sm text-[#B6D5D1]">
                <button onClick={() => navigate("/register")} className="text-left hover:text-white">
                  Book appointment
                </button>
                <button onClick={() => navigate("/login")} className="text-left hover:text-white">
                  Track my token
                </button>
                <button onClick={() => navigate("/login")} className="text-left hover:text-white">
                  Manage appointments
                </button>
                <a href="#about" className="hover:text-white">Visitor guide</a>
              </div>
            </div>

            <div>
              <h3 className="font-bold">Hospital information</h3>
              <div className="mt-5 flex flex-col gap-3 text-sm text-[#B6D5D1]">
                <p>DK Sigma Hospital</p>
                <p> Brahmin Valley, Omkareshwara Temple Rd, near Mahindra Garage, Kannanda Bane, Madikeri, Karnataka 571201</p>
                <p> Monday–Sunday, 8:00 AM – 10:00 PM</p>
                <p>Front desk:082775 22120</p>
                <p>Email: dksigma@gmail.com</p>
              </div>
            </div>

            <div>
              <h3 className="font-bold">Emergency information</h3>
              <div className="mt-5 flex flex-col gap-3 text-sm text-[#B6D5D1]">
                <p>Ambulance: 108</p>
                <p>Emergency: 112</p>
                <p>Wheelchair assistance: Ask at the main gate desk.</p>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-white/10 pt-7">
            <div className="flex flex-col justify-between gap-4 text-xs text-[#9ABDB8] md:flex-row">
              <p>© 2026 QueueLess. All rights reserved.</p>
              <p className="max-w-xl leading-5 md:text-right">
                Wait times are estimates and may change when emergencies
                take priority.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
