import React from "react"
import { Link } from "react-router-dom"
import Navbar from "../../components/Navbar"
import Footer from "../../components/Footer"

const LoginChoice = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 via-white to-blue-50">
      <Navbar />
      <div className="flex-grow flex items-center justify-center px-4 py-24">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow p-8">
          <h2 className="text-3xl font-bold text-center mb-6">Sign In</h2>
          <p className="text-center text-gray-600 mb-6">Choose how you'd like to sign in</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4"> {/* Changed to 3 columns */}
            <Link to="/login" className="block px-6 py-5 bg-green-600 text-white rounded-lg text-center font-semibold">
              Sign in as Patient
            </Link>

            <Link to="/doctor-login" className="block px-6 py-5 bg-blue-600 text-white rounded-lg text-center font-semibold">
              Sign in as Doctor
            </Link>

            <Link to="/admin-login" className="block px-6 py-5 bg-red-600 text-white rounded-lg text-center font-semibold">
              Sign in as Admin
            </Link>
          </div>

          <p className="text-sm text-center text-gray-500 mt-6">
            Need an account? <Link to="/register" className="text-green-600 font-medium">Register here</Link>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default LoginChoice