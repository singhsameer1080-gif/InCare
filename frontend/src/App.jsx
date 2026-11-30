
import { Link } from "react-router-dom";

function App() {
  const services = [
    {
      icon: "🧑‍🤝‍🧑",
      title: "Patient Care",
      description:
        "Find hospitals, book appointments, view medical records and control access to your health information.",
    },
    {
      icon: "👨‍⚕️",
      title: "Doctor Portal",
      description:
        "Manage appointments, access authorized patient records and coordinate with affiliated hospitals.",
    },
    {
      icon: "🏥",
      title: "Hospital Management",
      description:
        "Manage doctor affiliations, appointments, hospital information and medical operations.",
    },
  ];

  const features = [
    {
      icon: "🔐",
      title: "Patient Consent",
      description:
        "Patients can control when their medical information is shared with authorized doctors.",
    },
    {
      icon: "📅",
      title: "Appointment Management",
      description:
        "Book, manage and track appointments through one connected platform.",
    },
    {
      icon: "📋",
      title: "Digital Medical Records",
      description:
        "Access organized medical information through role-based permissions.",
    },
    {
      icon: "🤝",
      title: "Connected Healthcare",
      description:
        "Bring patients, doctors and hospitals together in one digital ecosystem.",
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-900">
      <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 px-6 py-4 shadow-sm backdrop-blur md:px-12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link to="/" className="text-3xl font-extrabold tracking-tight text-blue-700">
            InCare<span className="text-slate-900">.</span>
          </Link>

          <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-slate-600 md:gap-8">
            <a href="#home" className="transition hover:text-blue-700">Home</a>
            <a href="#about" className="transition hover:text-blue-700">About</a>
            <a href="#services" className="transition hover:text-blue-700">Services</a>
            <a href="#features" className="transition hover:text-blue-700">Features</a>
            <a href="#contact" className="transition hover:text-blue-700">Contact</a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg border border-blue-700 px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
              Register
            </Link>
          </div>
        </div>
      </nav>

      <section
        id="home"
        className="bg-gradient-to-br from-blue-50 via-white to-cyan-50 px-6 py-24 md:px-16 md:py-32"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-16 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full border border-blue-200 bg-blue-100 px-4 py-2 text-sm font-bold tracking-wide text-blue-700">
              YOUR HEALTH, OUR PRIORITY
            </span>

            <h1 className="mt-8 text-5xl font-extrabold leading-tight tracking-tight md:text-7xl">
              Healthcare
              <span className="block text-blue-700">Connected.</span>
              Care Simplified.
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
              InCare connects patients, doctors and hospitals through one
              integrated healthcare platform. Manage appointments, medical
              records and patient consent with greater convenience.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="rounded-xl bg-blue-700 px-8 py-4 font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-blue-800"
              >
                Create Account →
              </Link>

              <a
                href="#about"
                className="rounded-xl border border-blue-700 px-8 py-4 font-bold text-blue-700 transition hover:bg-blue-50"
              >
                Discover InCare
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm font-medium text-slate-600">
              <span>✓ Role-based access</span>
              <span>✓ Patient consent</span>
              <span>✓ Connected care</span>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="absolute h-80 w-80 rounded-full bg-blue-200/60 blur-3xl md:h-[480px] md:w-[480px]" />

            <div className="relative w-full max-w-md rounded-3xl border border-white bg-white p-8 shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Welcome to</p>
                  <h2 className="mt-1 text-2xl font-extrabold text-blue-700">InCare.</h2>
                </div>
                <span className="text-5xl">🏥</span>
              </div>

              <div className="mt-8 rounded-2xl bg-blue-50 p-5">
                <p className="text-sm font-semibold text-blue-700">Connected Healthcare</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  One platform.
                  <br />
                  Multiple possibilities.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                {[
                  ["👨‍⚕️", "Doctors", "Connected care"],
                  ["🧑", "Patients", "Better access"],
                  ["📋", "Records", "Organized information"],
                  ["🔐", "Consent", "Patient controlled"],
                ].map(([icon, title, description]) => (
                  <div key={title} className="rounded-xl border border-slate-100 p-4">
                    <span className="text-3xl">{icon}</span>
                    <p className="mt-3 font-bold">{title}</p>
                    <p className="mt-1 text-xs text-slate-500">{description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="px-6 py-24 md:px-16">
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-bold uppercase tracking-widest text-blue-700">About InCare</p>
          <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
            A Smarter Way to Connect Healthcare
          </h2>
          <p className="mt-7 text-lg leading-8 text-slate-600">
            InCare is a digital healthcare management platform designed to
            connect patients, doctors and hospitals. It brings appointment
            management, medical records and consent-based information sharing
            into one coordinated experience.
          </p>
        </div>
      </section>

      <section id="services" className="bg-slate-50 px-6 py-24 md:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-bold uppercase tracking-widest text-blue-700">Our Services</p>
            <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
              One Platform for Everyone
            </h2>
            <p className="mt-5 text-slate-600">
              Purpose-built experiences for every healthcare role.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.title}
                className="rounded-2xl border border-slate-100 bg-white p-9 shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
              >
                <span className="text-5xl">{service.icon}</span>
                <h3 className="mt-7 text-xl font-bold">{service.title}</h3>
                <p className="mt-4 leading-7 text-slate-600">{service.description}</p>
                <Link
                  to="/register"
                  className="mt-7 inline-block font-bold text-blue-700 hover:text-blue-900"
                >
                  Register Now →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="px-6 py-24 md:px-16">
        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
          <div>
            <p className="font-bold uppercase tracking-widest text-blue-700">Why InCare?</p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
              Healthcare Management, Connected and Simplified.
            </h2>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              InCare supports a coordinated healthcare experience through
              digital tools that help patients, doctors and hospitals work together.
            </p>
            <Link
              to="/register"
              className="mt-8 inline-block rounded-xl bg-blue-700 px-7 py-4 font-bold text-white transition hover:bg-blue-800"
            >
              Join InCare →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:shadow-lg"
              >
                <span className="text-4xl">{feature.icon}</span>
                <h3 className="mt-5 font-bold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="bg-blue-700 px-6 py-24 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <p className="font-bold uppercase tracking-widest text-blue-200">Get Started with InCare</p>
          <h2 className="mt-5 text-3xl font-extrabold md:text-5xl">
            Better Healthcare Connections Start Here.
          </h2>
          <p className="mt-6 leading-8 text-blue-100">
            Create your account and experience a connected approach to healthcare management.
          </p>
          <Link
            to="/register"
            className="mt-9 inline-block rounded-xl bg-white px-9 py-4 font-bold text-blue-700 shadow-lg transition hover:-translate-y-1 hover:bg-blue-50"
          >
            Register with InCare →
          </Link>
        </div>
      </section>

      <footer className="bg-slate-950 px-6 py-14 text-white md:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <h2 className="text-3xl font-extrabold">
              InCare<span className="text-blue-500">.</span>
            </h2>
            <p className="mt-4 max-w-sm leading-7 text-slate-400">
              Connecting patients, doctors and hospitals through smarter healthcare technology.
            </p>
          </div>

          <div>
            <h3 className="font-bold">Quick Links</h3>
            <div className="mt-5 flex flex-col gap-3 text-slate-400">
              <a href="#home" className="hover:text-white">Home</a>
              <a href="#about" className="hover:text-white">About</a>
              <a href="#services" className="hover:text-white">Services</a>
              <a href="#features" className="hover:text-white">Features</a>
              <a href="#contact" className="hover:text-white">Contact</a>
            </div>
          </div>

          <div>
            <h3 className="font-bold">Your InCare Account</h3>
            <div className="mt-5 flex flex-col gap-3 text-slate-400">
              <Link to="/login" className="hover:text-white">Login</Link>
              <Link to="/register" className="hover:text-white">Create Account</Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-7xl border-t border-slate-800 pt-7 text-center text-sm text-slate-500">
          © 2026 InCare. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default App;
