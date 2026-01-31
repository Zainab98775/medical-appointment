import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { doctorLoginUser, clearError } from "../../features/auth/authSlice"
import toast from "react-hot-toast"
import Navbar from "../../components/Navbar"
import Footer from "../../components/Footer"

const DoctorLogin = () => {
  const [formData, setFormData] = useState({ email: "", password: "" })
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector((state) => state.auth)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (error) dispatch(clearError())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // dispatch(clearError())
    if (!formData.email || !formData.password) {
      toast.error("Please fill in all fields")
      return
    }

    try {
      console.log("Hey i am here   ........gukkkkkkkkkkkkggggggggggggggggg")
      const result = await dispatch(doctorLoginUser({
        email: formData.email,
        password: formData.password,
      })).unwrap()
      console.log(result);

      // Check if user is a doctor
      if (result.user.role !== "doctor") {
        toast.error("You don't have doctor access. Please use patient login.")
        return
      }

      toast.success("Signed in successfully as Doctor!");
      navigate("/doctor/dashboard")
    } catch (err) {
      toast.error(err || "Login failed")
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <Navbar />
      <div className="flex-grow flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold">Doctor Sign In</h2>
              <p className="text-gray-600">Access your doctor dashboard</p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Email</label>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Password</label>
                <input
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="text-sm mt-4 text-gray-600">
              Not registered? <Link to="/register" className="text-blue-600 hover:text-blue-700 font-semibold">Register here</Link>
            </p>
            <p className="text-sm mt-2 text-gray-600">
              Patient login? <Link to="/login" className="text-green-600 hover:text-green-700 font-semibold">Sign in as patient</Link>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default DoctorLogin;
