import React, { useState } from "react";

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "How do I book an appointment?",
      answer: "You can book an appointment by filling out the appointment form on our website, calling our reception desk, or visiting our hospital in person. Our staff will confirm your appointment and provide you with all necessary details.",
    },
    {
      question: "What services do you offer?",
      answer: "We offer a comprehensive range of medical services including Cardiology, Dermatology, Neurology, Pediatrics, Emergency Care, and General Medicine. Our team of expert doctors provides specialized care in each field.",
    },
    {
      question: "Do you accept insurance?",
      answer: "Yes, we accept most major insurance plans. Please contact our billing department to verify if your insurance is accepted. We also offer flexible payment options for patients without insurance.",
    },
    {
      question: "What are your operating hours?",
      answer: "Our hospital operates 24/7 for emergency services. Regular consultation hours are Monday to Friday from 8:00 AM to 8:00 PM, and Saturday from 9:00 AM to 5:00 PM. Emergency care is available round the clock.",
    },
    {
      question: "How can I find a doctor?",
      answer: "You can use our 'Find a Doctor' search feature on the website to search by name, specialty, or availability. You can also call our reception to get assistance in finding the right doctor for your needs.",
    },
    {
      question: "What should I bring to my appointment?",
      answer: "Please bring a valid ID, insurance card (if applicable), list of current medications, medical history records, and any previous test results. Arrive 15 minutes early to complete any necessary paperwork.",
    },
    {
      question: "Can I cancel or reschedule my appointment?",
      answer: "Yes, you can cancel or reschedule your appointment by calling us at least 24 hours in advance. This allows us to offer the time slot to other patients in need of care.",
    },
    {
      question: "Do you provide online consultations?",
      answer: "Yes, we offer telemedicine services for follow-up consultations and non-emergency cases. You can schedule a virtual appointment through our website or by calling our reception.",
    },
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="py-16 md:py-20 bg-gradient-to-br from-green-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Find answers to common questions about our services, appointments, and healthcare facilities
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-xl"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between focus:outline-none group"
              >
                <h3 className="text-lg md:text-xl font-semibold text-gray-800 pr-4 group-hover:text-green-600 transition-colors">
                  {faq.question}
                </h3>
                <svg
                  className={`w-6 h-6 text-green-600 flex-shrink-0 transition-transform duration-300 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === index ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="px-6 pb-5 pt-0">
                  <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;

