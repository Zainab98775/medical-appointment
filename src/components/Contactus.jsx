import React from "react";
import buildingImg from "../assets/building.jpg";

const Contactus = () => {
  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section
        className="w-full h-[70vh] bg-cover bg-center relative flex items-center justify-center"
        style={{ backgroundImage: `url(${buildingImg})` }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/50"></div>

        {/* Text */}
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Contact Us
          </h1>
          <p className="text-lg max-w-2xl mx-auto">
            We’re here to help you. Reach out to us for appointments, support, or any inquiries.
          </p>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section className="py-16 px-6 md:px-20 bg-gray-50">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8 md:p-12">
          <h2 className="text-3xl font-bold text-center text-secondaryGray mb-8">
            Get In Touch
          </h2>

          <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-secondaryGray mb-2">Full Name</label>
              <input className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primaryGreen" />
            </div>

            <div>
              <label className="block text-secondaryGray mb-2">Email</label>
              <input className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primaryGreen" />
            </div>

            <div>
              <label className="block text-secondaryGray mb-2">Phone</label>
              <input className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primaryGreen" />
            </div>

            <div>
              <label className="block text-secondaryGray mb-2">Subject</label>
              <input className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primaryGreen" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-secondaryGray mb-2">Message</label>
              <textarea
                rows="5"
                className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primaryGreen"
              ></textarea>
            </div>

            <div className="md:col-span-2 text-center">
              <button className="px-10 py-3 bg-green-500 bg-primaryGreen text-black rounded-lg hover:bg-green-700">
                Send Message
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Contactus;

