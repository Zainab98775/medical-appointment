import React from "react";

const stats = [
  { number: "99%", label: "Customer Satisfaction", icon: "😊" },
  { number: "15K+", label: "Online Patients", icon: "👥" },
  { number: "12K+", label: "Patients Recovered", icon: "💚" },
  { number: "500+", label: "Expert Doctors", icon: "👨‍⚕️" },
];

const Stats = () => {
  return (
    <section className="py-16 md:py-20 bg-gradient-to-br from-green-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Our Achievements
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Numbers that reflect our commitment to providing exceptional healthcare services
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="bg-white rounded-xl shadow-lg p-6 md:p-8 text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl border border-gray-100"
            >
              <div className="text-4xl mb-4">{stat.icon}</div>
              <h2 className="text-4xl md:text-5xl font-bold text-green-600 mb-2">{stat.number}</h2>
              <p className="text-gray-600 font-medium text-sm md:text-base">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
