import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ServicesHero from "../components/ServicesHero";
import SearchDoctor from "../components/SearchDoctor";
import Services from "../components/Services";

import Patient from "../components/Patient";
import FAQ from "../components/FAQ";

const ServicesPage = () => {
  return (
    <>
      <Navbar />
      <ServicesHero />
      {/* Find Your Doctor Section with spacing */}
      <div className="max-w-7xl px-14 mx-auto  sm:px-6 lg:px-8 py-12 md:py-16">
        <SearchDoctor />
      </div>
      <Services />
  
      <Patient />
      <FAQ />
      <Footer />
    </>
  );
};

export default ServicesPage;

