// app/page.tsx
"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";

export default function LandingPage() {
  // Entrance animations
  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 40 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 80, damping: 20 },
    },
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 },
    },
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900 selection:bg-indigo-200 overflow-x-hidden">
      {/* --- LIGHT HERO SECTION --- */}
      <div className="relative pt-8 pb-32">
        {/* Soft Ambient Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-150 h-150 rounded-full bg-indigo-300/20 blur-[120px]" />
          <div className="absolute top-[10%] right-[-10%] w-150 h-150 rounded-full bg-pink-300/20 blur-[120px]" />
        </div>

        {/* Navbar */}
        <nav className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between relative z-20">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gray-900 rounded-xl flex items-center justify-center shadow-xl rotate-3">
              <span className="text-white font-black text-2xl tracking-tighter">
                D
              </span>
            </div>
            <span className="font-black text-2xl tracking-tighter">
              DevBase.
            </span>
          </div>
          <div className="flex items-center gap-8">
            <Link
              href="/login"
              className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors"
            >
              Sign In
            </Link>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/register"
                className="px-6 py-3 text-sm font-bold text-white bg-gray-900 rounded-full hover:bg-gray-800 transition-all shadow-xl shadow-gray-900/20"
              >
                Start Free
              </Link>
            </motion.div>
          </div>
        </nav>

        {/* Hero Content */}
        <motion.main
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="max-w-7xl mx-auto px-6 lg:px-8 pt-28 flex flex-col items-center text-center relative z-10"
        >
          {/* Fix: Loosened leading to 1.1 and added py-4 -my-4 to prevent text clipping during the scale animation */}
          <motion.h1
            variants={fadeUp}
            className="text-6xl sm:text-8xl lg:text-9xl font-black tracking-tighter text-gray-900 mb-8 leading-[1.1] max-w-6xl"
          >
            The brain for <br className="hidden md:block" />
            <motion.span
              initial={{ rotate: -3 }}
              whileHover={{ rotate: 1, scale: 1.08 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              className="inline-block px-4 py-4 -my-4 text-transparent bg-clip-text bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 cursor-pointer origin-center"
            >
              fast-moving
            </motion.span>{" "}
            <br className="hidden md:block" />
            software teams.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-xl md:text-2xl text-gray-500 mb-12 max-w-2xl font-medium tracking-tight"
          >
            Stop losing institutional knowledge. DevBase is the unified,
            role-based hub for your documentation and incident tracking.
          </motion.p>

          <motion.div variants={fadeUp}>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/register"
                className="group px-8 py-5 text-lg font-bold text-white bg-gray-900 rounded-full hover:bg-gray-800 transition-all shadow-2xl shadow-gray-900/30 flex items-center gap-3"
              >
                Start your workspace
                <svg
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </Link>
            </motion.div>
          </motion.div>

          {/* Abstract UI Mockup */}
          <motion.div
            variants={fadeUp}
            className="mt-24 w-full max-w-5xl relative"
          >
            <div className="absolute inset-0 bg-linear-to-b from-transparent to-[#fafafa] z-10 top-1/2" />
            <div className="w-full bg-white/40 backdrop-blur-2xl rounded-t-4xl border border-gray-200/50 shadow-2xl p-4 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="w-64 h-8 bg-white rounded-md shadow-inner border border-gray-100 flex items-center px-3">
                  <span className="text-xs text-gray-400 font-medium">
                    Search incidents or articles...
                  </span>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-48 h-64 bg-white/60 rounded-2xl hidden md:block border border-gray-100" />
                <div className="flex-1 flex flex-col gap-4">
                  <div className="w-full h-24 bg-white/80 rounded-2xl border border-gray-100 shadow-sm flex items-center px-6 gap-4">
                    <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                      <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    </div>
                    <div className="flex-1">
                      <div className="h-4 w-1/3 bg-gray-200 rounded-full mb-2" />
                      <div className="h-3 w-1/4 bg-gray-100 rounded-full" />
                    </div>
                  </div>
                  <div className="w-full h-24 bg-white/80 rounded-2xl border border-gray-100 shadow-sm flex items-center px-6 gap-4">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl" />
                    <div className="flex-1">
                      <div className="h-4 w-1/2 bg-gray-200 rounded-full mb-2" />
                      <div className="h-3 w-1/3 bg-gray-100 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.main>
      </div>

      {/* --- SCROLL MANIFESTO SECTION --- */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        className="max-w-5xl mx-auto px-6 py-24 text-center"
      >
        <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-gray-900 mb-8 leading-tight">
          Your Slack channel is <br />
          <span className="text-red-500 line-through decoration-8 decoration-red-200">
            not a documentation tool.
          </span>
        </h2>
        <p className="text-xl md:text-2xl text-gray-500 font-medium max-w-3xl mx-auto leading-relaxed">
          When a junior developer joins, or a senior engineer leaves, knowledge
          evaporates. DevBase forces teams to document fixes, track bugs, and
          secure access—so you never have to solve the same problem twice.
        </p>
      </motion.section>

      {/* --- REAL FEATURE: AUDIT LOGS & NOTIFICATIONS --- */}
      <motion.section
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24"
      >
        <div className="bg-gray-900 rounded-4xl p-1 md:p-2 bg-linear-to-b from-gray-800 to-gray-950 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none" />

          <div className="bg-gray-950 rounded-[2rem] p-8 md:p-16 border border-gray-800 flex flex-col md:flex-row items-center gap-16 relative z-10">
            <div className="flex-1">
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-6">
                Every action.
                <br />
                <span className="text-gray-500">Fully audited.</span>
              </h2>
              <p className="text-gray-400 text-lg font-medium mb-8 max-w-md leading-relaxed">
                Never wonder who changed a deployment guide or closed a critical
                incident. DevBase tracks every update, mention, and resolution
                with immutable activity logs.
              </p>
            </div>

            <div className="flex-1 w-full">
              {/* Activity Feed Mockup */}
              <div className="w-full relative pl-6 border-l-2 border-gray-800 space-y-8 py-4">
                {/* Log 1: Abdullah */}
                <div className="relative">
                  <div className="absolute -left-[35px] top-1 h-4 w-4 rounded-full border-4 border-gray-950 bg-indigo-500" />
                  <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-5 shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                          A
                        </div>
                        <p className="text-white font-medium text-sm">
                          <span className="font-bold text-indigo-400">
                            Abdullah
                          </span>{" "}
                          created an article
                        </p>
                      </div>
                      <span className="text-xs text-gray-500 font-medium">
                        Just now
                      </span>
                    </div>
                    <div className="bg-gray-900 rounded-lg p-3 border border-gray-800 ml-11">
                      <p className="text-gray-300 text-sm font-mono">
                        "API authentication guide"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Log 2: Ali */}
                <div className="relative">
                  <div className="absolute -left-[35px] top-1 h-4 w-4 rounded-full border-4 border-gray-950 bg-yellow-500" />
                  <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-5 shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-yellow-100 text-yellow-700 flex items-center justify-center font-bold text-sm">
                          A
                        </div>
                        <p className="text-white font-medium text-sm">
                          <span className="font-bold text-yellow-500">Ali</span>{" "}
                          updated an incident
                        </p>
                      </div>
                      <span className="text-xs text-gray-500 font-medium">
                        1 hour ago
                      </span>
                    </div>
                    <div className="bg-gray-900 rounded-lg p-3 border border-gray-800 ml-11">
                      <p className="text-gray-300 text-sm font-mono">
                        "Production API returning 500 errors"
                      </p>
                      <div className="mt-2 inline-flex items-center gap-2 text-xs font-bold px-2 py-1 bg-green-500/10 text-green-400 rounded-md">
                        Status changed to FIXED
                      </div>
                    </div>
                  </div>
                </div>

                {/* Log 3: Ahmed */}
                <div className="relative">
                  <div className="absolute -left-[35px] top-1 h-4 w-4 rounded-full border-4 border-gray-950 bg-red-500" />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-bold text-sm">
                        A
                      </div>
                      <p className="text-gray-300 font-medium text-sm">
                        <span className="font-bold text-red-400">Ahmed</span>{" "}
                        deleted a note
                      </p>
                    </div>
                    <span className="text-xs text-gray-600 font-medium">
                      3 hours ago
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* --- DARK BENTO GRID SECTION --- */}
      <div className="px-4 sm:px-6 lg:px-8 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, type: "spring" }}
          className="max-w-7xl mx-auto bg-gray-950 rounded-[3rem] p-8 md:p-12 shadow-2xl overflow-hidden relative"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden -z-10 pointer-events-none">
            <div className="absolute top-[20%] left-[20%] w-96 h-96 rounded-full bg-indigo-600/20 blur-[100px]" />
          </div>

          <div className="mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-4">
              Everything in its right place.
            </h2>
            <p className="text-gray-400 text-lg font-medium">
              Built specifically for the workflows of small software teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px]">
            {/* Bento 1: Incidents (Large) */}
            <div className="md:col-span-2 md:row-span-2 bg-linear-to-b from-gray-900 to-gray-950 rounded-4xl border border-gray-800 p-8 flex flex-col justify-between group hover:border-indigo-500/50 transition-colors">
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Incident Tracking
                </h3>
                <p className="text-gray-400 font-medium max-w-sm">
                  Log production bugs, track severity, and collaborate on
                  resolution steps with full audit trails.
                </p>
              </div>
              <div className="w-full h-48 bg-gray-950 rounded-2xl border border-gray-800 flex items-end p-4 gap-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-indigo-900/20 to-transparent" />
                <motion.div
                  className="w-1/4 bg-gray-800 rounded-t-lg"
                  initial={{ height: 0 }}
                  whileInView={{ height: "40%" }}
                />
                <motion.div
                  className="w-1/4 bg-indigo-500 rounded-t-lg"
                  initial={{ height: 0 }}
                  whileInView={{ height: "90%" }}
                />
                <motion.div
                  className="w-1/4 bg-gray-800 rounded-t-lg"
                  initial={{ height: 0 }}
                  whileInView={{ height: "60%" }}
                />
                <motion.div
                  className="w-1/4 bg-pink-500 rounded-t-lg"
                  initial={{ height: 0 }}
                  whileInView={{ height: "30%" }}
                />
              </div>
            </div>

            {/* Bento 2: Roles (Small) */}
            <div className="md:col-span-1 md:row-span-1 bg-linear-to-b from-gray-900 to-gray-950 rounded-4xl border border-gray-800 p-8 flex flex-col justify-between group hover:border-pink-500/50 transition-colors">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Role-Based Access
                </h3>
                <p className="text-gray-400 text-sm font-medium">
                  Securely invite Admins, Team Leads, and Developers.
                </p>
              </div>
              <div className="flex -space-x-4">
                <div className="w-12 h-12 rounded-full border-2 border-gray-900 bg-indigo-500 flex items-center justify-center text-white font-bold">
                  A
                </div>
                <div className="w-12 h-12 rounded-full border-2 border-gray-900 bg-purple-500 flex items-center justify-center text-white font-bold">
                  L
                </div>
                <div className="w-12 h-12 rounded-full border-2 border-gray-900 bg-pink-500 flex items-center justify-center text-white font-bold">
                  D
                </div>
              </div>
            </div>

            {/* Bento 3: Knowledge Base (Small) */}
            <div className="md:col-span-1 md:row-span-1 bg-linear-to-b from-gray-900 to-gray-950 rounded-4xl border border-gray-800 p-8 flex flex-col justify-between group hover:border-purple-500/50 transition-colors">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Knowledge Base
                </h3>
                <p className="text-gray-400 text-sm font-medium">
                  Beautiful Markdown editor for guides and schemas.
                </p>
              </div>
              <div className="w-full h-16 bg-gray-950 rounded-xl border border-gray-800 p-3 flex flex-col gap-2">
                <div className="h-2 w-3/4 bg-gray-700 rounded-full" />
                <div className="h-2 w-1/2 bg-gray-800 rounded-full" />
                <div className="h-2 w-5/6 bg-gray-800 rounded-full" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* --- MEGA FOOTER --- */}
      <footer className="bg-gray-950 pt-20 pb-10 border-t border-gray-900">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-8 w-8 bg-white rounded-lg flex items-center justify-center">
                  <span className="text-gray-950 font-black text-xl tracking-tighter">
                    D
                  </span>
                </div>
                <span className="font-black text-xl tracking-tighter text-white">
                  DevBase.
                </span>
              </div>
              <p className="text-gray-500 max-w-xs font-medium">
                The centralized operating system for fast-moving software teams.
                Document, track, and ship.
              </p>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Product</h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="#"
                    className="text-gray-500 hover:text-white transition-colors"
                  >
                    Knowledge Base
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="text-gray-500 hover:text-white transition-colors"
                  >
                    Incident Tracker
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="text-gray-500 hover:text-white transition-colors"
                  >
                    Role Management
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="text-gray-500 hover:text-white transition-colors"
                  >
                    Audit Logs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Company</h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="#"
                    className="text-gray-500 hover:text-white transition-colors"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="text-gray-500 hover:text-white transition-colors"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="text-gray-500 hover:text-white transition-colors"
                  >
                    Careers
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="text-gray-500 hover:text-white transition-colors"
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-900 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-600 text-sm font-medium">
              &copy; {new Date().getFullYear()} DevBase Inc. All rights
              reserved.
            </p>
            <div className="flex gap-6">
              <Link
                href="#"
                className="text-gray-600 hover:text-white transition-colors text-sm font-medium"
              >
                Terms of Service
              </Link>
              <Link
                href="#"
                className="text-gray-600 hover:text-white transition-colors text-sm font-medium"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
