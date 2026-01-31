import React from "react";
// Import images - Vite should handle these with assetsInclude config
import cardiologyImg from "../assets/cardiology.jfif";
import dermatologyImg from "../assets/dermatology.jfif";
import neurologyImg from "../assets/neurology.jfif";
import pediatricsImg from "../assets/Pediatrics.jfif";
import emergencyCareImg from "../assets/EmergencyCare.jfif";
import generalMedicineImg from "../assets/GeneralMedicine.jfif";

const services = [
  {
    id: 1,
    title: "Cardiology",
    description: "Expert heart care services including diagnosis, treatment, and prevention of cardiovascular diseases. Our cardiologists provide comprehensive cardiac care.",
    image: cardiologyImg,
  },
  {
    id: 2,
    title: "Dermatology",
    description: "Advanced skin care treatments for all skin conditions. Our dermatologists offer personalized solutions for healthy, glowing skin.",
    image: dermatologyImg,
  },
  {
    id: 3,
    title: "Neurology",
    description: "Specialized neurological care for brain and nervous system disorders. Expert diagnosis and treatment for optimal neurological health.",
    image: neurologyImg,
  },
  {
    id: 4,
    title: "Pediatrics",
    description: "Compassionate care for children from infancy through adolescence. Our pediatricians ensure your child's health and wellbeing.",
    image: pediatricsImg,
  },
  {
    id: 5,
    title: "Emergency Care",
    description: "24/7 emergency medical services with rapid response times. Immediate care for urgent medical situations and critical conditions.",
    image: emergencyCareImg,
  },
  {
    id: 6,
    title: "General Medicine",
    description: "Comprehensive primary healthcare services for all ages. Routine checkups, preventive care, and treatment for common illnesses.",
    image: generalMedicineImg,
  },
];

const Services = () => {
  return (
    <section id="services" className="py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Our Services
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Comprehensive healthcare services tailored to meet your medical needs with expert care and modern facilities
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 group"
            >
              {/* Image Container */}
              <div className="relative h-48 overflow-hidden bg-gradient-to-br from-green-100 to-blue-100">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onLoad={() => console.log(`Image loaded successfully for ${service.title}:`, service.image)}
                  onError={(e) => {
                    console.error(`Failed to load image for ${service.title}:`, service.image);
                    console.error(`Image type:`, typeof service.image);
                    // Keep the gradient background visible
                  }}
                />
              </div>
              
              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-3 group-hover:text-green-600 transition-colors">
                  {service.title}
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                  {service.description}
                </p>
                <button className="mt-4 text-green-600 font-semibold hover:text-green-700 transition-colors flex items-center group-hover:gap-2 gap-1">
                  Learn More
                  <svg
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;

