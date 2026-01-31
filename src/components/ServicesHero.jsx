import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import hospitalImg from "../assets/hospital.jpg";
import toast from "react-hot-toast";

const ServicesHero = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    service: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.date) {
      toast.error("Please fill in all required fields");
      return;
    }
    toast.success("Appointment request submitted successfully!");
    // Reset form
    setFormData({
      name: "",
      email: "",
      phone: "",
      date: "",
      service: "",
      message: "",
    });
  };

  const services = [
    "Cardiology",
    "Dermatology",
    "Neurology",
    "Pediatrics",
    "Emergency Care",
    "General Medicine",
  ];

  return (
    <section className="relative bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Full Width Hospital Image Background */}
      <div className="relative w-full h-auto md:h-[600px] lg:h-[700px]">
        <img
          src={hospitalImg}
          alt="Hospital"
          className="w-full h-full object-cover"
          onError={(e) => {
            console.error("Failed to load hospital image:", hospitalImg);
            e.target.style.display = 'none';
          }}
        />
        {/* Overlay for better readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent"></div>

        {/* Content Overlay - stack content naturally on small screens, absolute on md+ */}
        <div className="relative md:absolute md:inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
            {/* Left Side - Title and Description */}
            <div className="w-full lg:w-1/2 space-y-4 lg:space-y-6 text-white z-10">
              <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight">
                Our <span className="text-green-400">Healthcare</span> Services
              </h1>
              <p className="text-base md:text-lg lg:text-xl leading-relaxed text-gray-100 max-w-2xl">
                We are  thededicated to providing exceptional medical care with a team of experienced doctors, 
                nurses, and healthcare professionals. Every patient receives personalized attention and the 
                highest quality treatment in our state-of-the-art facilities.
              </p>
            </div>

            {/* Right Side - Book Appointment Form */}
            <div className="w-full lg:w-1/2 xl:w-2/5 z-10">
              <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8">
                <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-800 mb-6">
                  Book an Appointment
                </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition"
                      placeholder="Enter your phone"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preferred Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      min={new Date().toISOString().split("T")[0]}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service
                  </label>
                  <select
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition"
                  >
                    <option value="">Select a service</option>
                    {services.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition"
                    placeholder="Any additional information..."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                >
                  Book Appointment
                </button>
              </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesHero;

