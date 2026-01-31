import React from "react"
import AuthSync from "./components/AuthSync";
import { Routes, Route } from "react-router-dom"
import { Toaster } from "react-hot-toast"
import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import Hero from "./components/Hero"
import SearchDoctor from "./components/SearchDoctor"
import Stats from "./components/Stats"
import Services from "./components/Services"
import Patient from "./components/Patient"
import Login from "./pages/auth/PatientLogin"
import Register from "./pages/auth/Register"
import Appointment from "./pages/Appointment"
import ServicesPage from "./pages/ServicesPage"
import ProtectedRoute from "./components/ProtectedRoute"
import Contact from "./pages/auth/Contact"
import AdminDashboard from "./pages/admin/AdminDashboard"
import LoginChoice from "./pages/auth/LoginChoice"
import AdminRoute from "./pages/admin/AdminRoute"  // ADD THIS LINE
import AdminLogin from "./pages/admin/AdminLogin"  // ADD THIS LINE
import DoctorLogin from "./pages/auth/DoctorLogin";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import PatientDashboard from "./pages/patient/PatientDashboard";





/*************  ✨ Windsurf Command ⭐  *************/
/*******  c09c09d2-cd95-4658-9396-fc18951c04e4  *******/
function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <SearchDoctor />
      <Stats />
      <Services />
      <Patient />
      <Footer />
    </>
  )
}

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <AuthSync />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/loginchoice" element={<LoginChoice />} />
        <Route path="/login" element={<Login />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/doctor-login" element={<DoctorLogin />} />
        <Route path="/appointment" element={<Appointment />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/patient/dashboard" element={<PatientDashboard />} />

        {/* CHANGE THIS: /dashboard → /admin */}

        <Route path="/admin" element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } />
      </Routes>
      <Toaster position="top-right" toastOptions={{ duration: 1500 }} />
    </div>
  )
}

export default App
