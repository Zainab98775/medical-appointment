import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { setSelectedDoctor } from "../features/appointment/appointmentSlice";
import toast from "react-hot-toast";

const SearchDoctor = () => {
  const [form, setForm] = useState({ name: "", specialty: "", available: "" });
  const dispatch = useDispatch();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSearch = (e) => {
    e.preventDefault();
    if (!form.name && !form.specialty && !form.available) {
      toast.error("Please enter at least one search criteria");
      return;
    }
    toast.success("Searching for doctors...");
    // In a real app, this would dispatch an action to fetch doctors
    console.log("Searching doctor:", form);
  };

  const specialties = [
    "Cardiology",
    "Dermatology",
    "Neurology",
    "Pediatrics",
    "Orthopedics",
    "General Medicine",
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
      <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 text-center">
          Find Your Doctor
        </h2>
        <form className="space-y-4" onSubmit={handleSearch}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <input
                type="text"
                name="name"
                placeholder="Doctor Name"
                value={form.name}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition text-gray-700 placeholder-gray-400"
                onChange={handleChange}
              />
            </div>
            <div className="relative">
              <select
                name="specialty"
                value={form.specialty}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition text-gray-700 bg-white appearance-none cursor-pointer"
                onChange={handleChange}
              >
                <option value="">Select Specialty</option>
                {specialties.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <input
                type="date"
                name="available"
                value={form.available}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition text-gray-700"
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="flex justify-center">
            <button
              type="submit"
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 w-full md:w-auto"
            >
              Search Doctor
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default SearchDoctor;
