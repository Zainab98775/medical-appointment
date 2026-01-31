import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addAppointment, setSelectedDoctor, setSelectedDate, setSelectedTime } from "../features/appointment/appointmentSlice";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProtectedRoute from "../components/ProtectedRoute";

const Appointment = () => {
  const [step, setStep] = useState(1);
  const [selectedDoctor, setDoctor] = useState(null);
  const [selectedDate, setDate] = useState("");
  const [selectedTime, setTime] = useState("");
  const [reason, setReason] = useState("");
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const doctors = [
    { id: 1, name: "Dr. Sarah Johnson", specialty: "Cardiology", experience: "10 years", rating: 4.9 },
    { id: 2, name: "Dr. Michael Chen", specialty: "Dermatology", experience: "8 years", rating: 4.8 },
    { id: 3, name: "Dr. Emily Davis", specialty: "Neurology", experience: "12 years", rating: 4.9 },
    { id: 4, name: "Dr. James Wilson", specialty: "Pediatrics", experience: "7 years", rating: 4.7 },
  ];

  const timeSlots = [
    "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
    "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"
  ];

  const handleDoctorSelect = (doctor) => {
    setDoctor(doctor);
    dispatch(setSelectedDoctor(doctor));
    setStep(2);
  };

  const handleDateSelect = (date) => {
    setDate(date);
    dispatch(setSelectedDate(date));
    setStep(3);
  };

  const handleTimeSelect = (time) => {
    setTime(time);
    dispatch(setSelectedTime(time));
  };

  const handleSubmit = () => {
    if (!selectedDoctor || !selectedDate || !selectedTime || !reason) {
      toast.error("Please fill in all fields");
      return;
    }

    const appointment = {
      id: Date.now(),
      doctor: selectedDoctor,
      date: selectedDate,
      time: selectedTime,
      reason,
      patient: user,
      status: "confirmed",
    };

    dispatch(addAppointment(appointment));
    toast.success("Appointment booked successfully!");
    navigate("/");
  };

  const AppointmentContent = () => (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 via-white to-blue-50">
      <Navbar />
      <div className="flex-grow px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-10">
            <div className="mb-8">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Book Appointment</h2>
              <p className="text-gray-600">Select your preferred doctor, date, and time</p>
            </div>

            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                {[1, 2, 3, 4].map((s) => (
                  <div key={s} className="flex items-center flex-1">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                        step >= s
                          ? "bg-green-600 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {s}
                    </div>
                    {s < 4 && (
                      <div
                        className={`flex-1 h-1 mx-2 ${
                          step > s ? "bg-green-600" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                <span>Doctor</span>
                <span>Date</span>
                <span>Time</span>
                <span>Confirm</span>
              </div>
            </div>

            {/* Step 1: Select Doctor */}
            {step === 1 && (
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Select a Doctor</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {doctors.map((doctor) => (
                    <div
                      key={doctor.id}
                      onClick={() => handleDoctorSelect(doctor)}
                      className="border-2 border-gray-200 rounded-lg p-6 hover:border-green-600 hover:shadow-lg transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-lg font-semibold text-gray-800">{doctor.name}</h4>
                        <span className="text-yellow-400">★ {doctor.rating}</span>
                      </div>
                      <p className="text-green-600 font-medium mb-1">{doctor.specialty}</p>
                      <p className="text-gray-600 text-sm">{doctor.experience} of experience</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Select Date */}
            {step === 2 && (
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Select Date</h3>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={selectedDate}
                  onChange={(e) => handleDateSelect(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition text-gray-700"
                />
                <button
                  onClick={() => setStep(1)}
                  className="mt-4 text-green-600 hover:text-green-700 font-medium"
                >
                  ← Back
                </button>
              </div>
            )}

            {/* Step 3: Select Time */}
            {step === 3 && (
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Select Time</h3>
                <div className="grid grid-cols-3 md:grid-cols-4 gap-3 mb-6">
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      onClick={() => handleTimeSelect(time)}
                      className={`px-4 py-3 rounded-lg font-medium transition ${
                        selectedTime === time
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Visit
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-600 focus:outline-none transition text-gray-700"
                    rows="4"
                    placeholder="Describe your symptoms or reason for appointment"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(2)}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition font-medium"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => setStep(4)}
                    disabled={!selectedTime || !reason}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Confirm */}
            {step === 4 && (
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Confirm Appointment</h3>
                <div className="bg-gray-50 rounded-lg p-6 space-y-4 mb-6">
                  <div>
                    <p className="text-sm text-gray-600">Doctor</p>
                    <p className="text-lg font-semibold text-gray-800">{selectedDoctor?.name}</p>
                    <p className="text-green-600">{selectedDoctor?.specialty}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="text-lg font-semibold text-gray-800">
                      {new Date(selectedDate).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Time</p>
                    <p className="text-lg font-semibold text-gray-800">{selectedTime}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Reason</p>
                    <p className="text-lg font-semibold text-gray-800">{reason}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(3)}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition font-medium"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                  >
                    Confirm Appointment
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );

  return (
    <ProtectedRoute>
      <AppointmentContent />
    </ProtectedRoute>
  );
};

export default Appointment;

