import React from "react";
import { Link } from "react-router-dom";
import doctorImg from "../assets/doctor.png";

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          {/* Left Content */}
          <div className="lg:w-1/2 space-y-8 text-center lg:text-left">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Providing Quality{" "}
                <span className="text-green-600">Healthcare</span> For A Brighter And{" "}
                <span className="text-green-600">Healthy</span> Future
              </h1>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                At Our Hospital, We Are Dedicated To Providing Exceptional Medical Care. Our team of experienced
                doctors, nurses, and healthcare professionals work tirelessly to ensure every patient receives
                personalized attention and the highest quality treatment.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                to="/appointment"
                className="px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Book Appointment
              </Link>
              <button className="px-8 py-4 border-2 border-green-600 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                Watch Video
              </button>
            </div>
            {/* Trust Indicators */}
            <div className="flex flex-wrap gap-6 justify-center lg:justify-start pt-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">15K+</p>
                <p className="text-sm text-gray-600">Happy Patients</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">500+</p>
                <p className="text-sm text-gray-600">Expert Doctors</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">99%</p>
                <p className="text-sm text-gray-600">Satisfaction Rate</p>
              </div>
            </div>
          </div>
          {/* Right Image */}
          <div className="lg:w-1/2 relative">
            <div className="relative z-10">
              <img
                src={doctorImg}
                alt="Doctor"
                className="w-full h-auto rounded-3xl shadow-2xl transform hover:scale-105 transition-transform duration-300"
              />
            </div>
            {/* Decorative Elements */}
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-green-200 rounded-full opacity-20 blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-blue-200 rounded-full opacity-20 blur-3xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
