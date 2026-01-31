import React from "react";
import { Link } from "react-router-dom";
import patientImg from "../assets/patient1.png";

const Patient = () => {
  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Patient",
      text: "The best healthcare experience I've ever had. The doctors are professional and caring.",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "Patient",
      text: "Excellent service and quick response time. Highly recommend this hospital.",
      rating: 5,
    },
    {
      name: "Emily Davis",
      role: "Patient",
      text: "The staff is amazing and the facilities are top-notch. Very satisfied!",
      rating: 5,
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Patient Testimonials Section */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              What Our Patients Say
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Real experiences from our valued patients
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-yellow-400 text-xl">
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic">"{testimonial.text}"</p>
                <div>
                  <p className="font-semibold text-gray-800">{testimonial.name}</p>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action Section */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-8 md:p-12 text-white shadow-2xl">
          <div className="lg:w-1/2 space-y-6 text-center lg:text-left">
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Start Your Health Journey?
            </h2>
            <p className="text-lg md:text-xl text-green-50 leading-relaxed">
              Join thousands of satisfied patients who trust us with their healthcare needs. Book your
              appointment today and experience the difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                to="/appointment"
                className="px-8 py-4 bg-white text-green-600 rounded-lg hover:bg-gray-100 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Get Started
              </Link>
              <button className="px-8 py-4 border-2 border-white text-white rounded-lg hover:bg-white hover:text-green-600 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                Contact Us
              </button>
            </div>
          </div>
          <div className="lg:w-1/2 flex justify-center lg:justify-end">
            <div className="relative">
              <img
                src={patientImg}
                alt="Happy Patient"
                className="w-full max-w-md h-auto rounded-2xl shadow-2xl transform hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl p-4 shadow-xl hidden md:block">
                <p className="text-2xl font-bold text-green-600">15K+</p>
                <p className="text-sm text-gray-600">Happy Patients</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Patient;
