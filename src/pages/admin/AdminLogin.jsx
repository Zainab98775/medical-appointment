import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  setCredentials,
  setLoading,
  setError,
  clearError,
} from "../../features/auth/authSlice";
import toast from "react-hot-toast";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import api from "../../services/api";

const AdminLogin = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loadingLocal, setLoadingLocal] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (!form.email || !form.password) {
      return toast.error("Please fill all fields");
    }

    try {
      setLoadingLocal(true);
      dispatch(setLoading(true));

      // Note: api service already handles .data extraction in interceptor
      const res = await api.post("/auth/admin-login", form);

      // If interceptor returns response.data, then res is { success: true, data: { user, token }, message: "..." }
      if (res.success) {
        const { user, token } = res.data;

        dispatch(
          setCredentials({
            user,
            token,
          })
        );

        toast.success("Welcome back, Administrator");
        navigate("/admin");
      } else {
        toast.error(res.message || "Access denied");
      }
    } catch (err) {
      // res interceptor returns Promise.reject(error.response?.data || error)
      const msg = err.message || "Login failed - Access Denied";
      toast.error(msg);
      dispatch(setError(msg));
    } finally {
      setLoadingLocal(false);
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex-grow flex items-center justify-center p-6 relative">
        <div className="w-full max-w-md relative z-10">
          <div className="bg-white rounded-[2rem] p-10 shadow-xl border border-gray-100">
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl text-white text-2xl mb-6 shadow-lg shadow-indigo-100">
                🛡️
              </div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-2">Admin Terminal</h1>
              <p className="text-gray-500 text-sm font-medium">Please enter your administrative credentials.</p>
            </div>

            <form onSubmit={submit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="admin@example.com"
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-medium focus:ring-2 focus:ring-indigo-600 transition-all outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Password</label>
                <input
                  name="password"
                  type="password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-medium focus:ring-2 focus:ring-indigo-600 transition-all outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loadingLocal}
                className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-sm uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loadingLocal ? "Authenticating..." : "Sign In"}
              </button>
            </form>
          </div>

          <p className="text-center mt-8 text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">
            &copy; 2026 Medical System Admin
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AdminLogin;
