import React, { useEffect, useState, useRef } from "react";
import { doctorAPI } from "../../services/api";
import api from "../../services/api";
import { toast } from 'react-hot-toast';
import Sidebar from "../../components/Sidebar";
import SocketChatInterface from "../../components/ChatInterface";
import NotificationList from "../../components/NotificationList";
import { SPECIALIZATIONS } from "../../constants/specializations";

const DoctorDashboard = () => {
  const [activeSection, setActiveSection] = useState('profile');
  const [profile, setProfile] = useState({
    name: "",
    specialization: "",
    experience: "",
    fee: "",
    bio: "",
    location: "",
    photo: "",
    isApproved: false,
  });
  const [availability, setAvailability] = useState([]); // Array of { day, startTime, endTime }
  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [prescription, setPrescription] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const photoInputRef = useRef(null);
  const [activeChatAppointment, setActiveChatAppointment] = useState(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState("");
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = user._id || user.id;

  useEffect(() => {
    fetchProfile();

    fetchAppointments();
    fetchReviews();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await doctorAPI.getMyProfile();
      const doctor = res.data?.doctor || res.doctor;
      if (!doctor) return;

      setProfile({
        name: doctor.user?.name || "",
        specialization: doctor.specialization || "",
        experience: doctor.experience || 0,
        fee: doctor.consultationFee || 0,
        bio: doctor.bio || "",
        location: doctor.location || "",
        photo: doctor.photo || "",
        isApproved: doctor.isApproved || false,
      });
      setPhotoPreview(doctor.photo ? `http://localhost:5000${doctor.photo}` : "");
      setAvailability(Array.isArray(doctor.availability) ? doctor.availability : []);
    } catch (error) {
      console.error("Profile fetch error", error);
      toast.error("Failed to load profile data");
    }
  };


  const fetchAppointments = async () => {
    try {
      const res = await doctorAPI.getAppointments();
      const appointmentsData = res.data?.appointments || res.appointments;
      setAppointments(appointmentsData || []);
    } catch (error) {
      console.error("Appointments fetch error", error);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await doctorAPI.getDoctorReviews();
      setReviews(res.data?.reviews || []);
    } catch (error) {
      console.error("Reviews fetch error", error);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const uploadPhoto = async () => {
    if (!photoFile) return;
    try {
      const formData = new FormData();
      formData.append("photo", photoFile);
      const res = await doctorAPI.uploadPhoto(formData);
      toast.success("Photo uploaded successfully");
      setProfile({ ...profile, photo: res.photo });
      setPhotoFile(null);
    } catch (error) {
      toast.error("Photo upload failed");
      console.error(error);
    }
  };

  const saveProfile = async () => {
    try {
      await doctorAPI.updateMyProfile({
        name: profile.name,
        specialization: profile.specialization,
        experience: Number(profile.experience),
        fee: Number(profile.fee),
        bio: profile.bio,
        location: profile.location,
        photo: profile.photo,
        availability: (Array.isArray(availability) ? availability : []).filter(slot =>
          slot.day && slot.startTime && slot.endTime
        ), // Send only valid slots
      });
      toast.success("Profile updated successfully");
      fetchProfile();
    } catch (error) {
      const errorMsg = error.message || error.response?.data?.message || "Profile update failed";
      toast.error(errorMsg);
      console.error("Profile update error", error);
    }
  };


  const addTimeSlot = (day = "Mon") => {
    const currentAvail = Array.isArray(availability) ? availability : [];
    setAvailability([
      ...currentAvail,
      { day, startTime: "09:00", endTime: "10:00" },
    ]);
  };

  const removeTimeSlot = (index) => {
    const currentAvail = Array.isArray(availability) ? availability : [];
    setAvailability(currentAvail.filter((_, i) => i !== index));
  };

  const updateTimeSlot = (index, field, value) => {
    const currentAvail = Array.isArray(availability) ? [...availability] : [];
    if (currentAvail[index]) {
      currentAvail[index][field] = value;
      setAvailability(currentAvail);
    }
  };

  const handleAppointment = async (id, status) => {
    try {
      const res = await doctorAPI.updateAppointment(id, { status });
      const updatedAppointment = res.data?.appointment || res.appointment;

      if (updatedAppointment) {
        setAppointments((prev) =>
          prev.map((a) => (a._id === id ? updatedAppointment : a))
        );
        toast.success(`Appointment ${status}`);
      } else {
        fetchAppointments(); // Fallback to full refresh
      }
    } catch (error) {
      toast.error("Failed to update appointment");
      console.error("Appointment update error", error);
    }
  };

  const markComplete = async (id) => {
    try {
      await doctorAPI.markAppointmentComplete(id);
      toast.success("Appointment marked as completed");
      fetchAppointments();
    } catch (error) {
      toast.error("Failed to mark complete");
      console.error(error);
    }
  };

  const markNoShow = async (id) => {
    try {
      await doctorAPI.markAppointmentNoShow(id);
      toast.success("Appointment marked as no-show");
      fetchAppointments();
    } catch (error) {
      toast.error("Failed to mark no-show");
      console.error(error);
    }
  };

  const downloadPrescription = async (id, patientName) => {
    try {
      const resp = await api.get(`/patient/prescriptions/${id}/download`, {
        responseType: "blob",
      });
      const blob = new Blob([resp], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Prescription-${patientName.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error", error);
      toast.error("Failed to download PDF");
    }
  };

  const savePrescription = async () => {
    try {
      const appointment = appointments.find(a => a._id === selectedAppointmentId);
      const patientName = appointment?.patient?.name || "Patient";

      const res = await doctorAPI.savePrescription({
        content: prescription,
        appointmentId: selectedAppointmentId
      });

      const prescriptionData = res.data?.prescription || res.prescription;
      toast.success(`Prescription for ${patientName} generated`);

      // Automatically download
      if (prescriptionData?._id) {
        await downloadPrescription(prescriptionData._id, patientName);
      }

      setPrescription("");
      setSelectedAppointmentId("");
    } catch (error) {
      toast.error("Prescription generation failed");
      console.error("Prescription error", error);
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <div className="space-y-6">
            {/* Profile Preview Card */}
            {profile.specialization && (
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-lg p-6 text-white animate-fade-in">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-full overflow-hidden bg-white/20 flex items-center justify-center border-2 border-white/50">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-2xl font-bold">{profile.name || "Doctor"}</h2>
                        <p className="text-indigo-100">{profile.specialization}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${profile.isApproved ? 'bg-green-500/20 border-green-400 text-green-100' : 'bg-yellow-500/20 border-yellow-400 text-yellow-100'}`}>
                        {profile.isApproved ? '✓ APPROVED' : '⏳ PENDING APPROVAL'}
                      </div>
                    </div>
                    <p className="text-sm text-indigo-200 mt-1">📍 {profile.location || "Location not set"}</p>
                    <p className="text-sm text-indigo-200 mt-1">⭐ {profile.experience} years experience • Fee: ${profile.fee}</p>
                  </div>
                </div>
                {profile.bio && (
                  <div className="mt-4 p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <p className="text-indigo-50 italic text-sm">"{profile.bio}"</p>
                  </div>
                )}
              </div>
            )}

            {/* Profile Form */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <h3 className="font-semibold text-xl mb-6 text-gray-800 border-b pb-2">Profile Configuration</h3>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Profile Photo</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg bg-gray-50 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                    {photoPreview ? <img src={photoPreview} className="w-full h-full object-cover" /> : <span className="text-2xl text-gray-300">📷</span>}
                  </div>
                  <div className="space-y-2">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                    <button
                      onClick={() => photoInputRef.current?.click()}
                      className="px-4 py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-sm font-medium transition"
                    >
                      Choose New Photo
                    </button>
                    {photoFile && (
                      <button
                        onClick={uploadPhoto}
                        className="ml-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
                      >
                        Upload
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Display Name</label>
                  <input
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Specialization</label>
                  <select
                    value={profile.specialization}
                    onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
                    className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition cursor-pointer"
                  >
                    <option value="">Select Specialization</option>
                    {SPECIALIZATIONS.map((spec) => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Years of Experience</label>
                  <input
                    type="number"
                    value={profile.experience}
                    onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                    placeholder="e.g. 10"
                    className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Consultation Fee ($)</label>
                  <input
                    type="number"
                    value={profile.fee}
                    onChange={(e) => setProfile({ ...profile, fee: e.target.value })}
                    placeholder="e.g. 100"
                    className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Practice Location</label>
                  <input
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                    placeholder="Clinic name, City, Country"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Professional Bio</label>
                <textarea
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  rows="4"
                  placeholder="Share your expertise, education, and philosophical approach to patient care..."
                />
              </div>

              {/* Redesigned Availability Section */}
              <div className="mt-8 border-t pt-8">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h4 className="font-bold text-xl text-gray-800 flex items-center gap-2">
                      <span>⏰</span> Clinical Availability
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">Define your specific working hours for each day.</p>
                  </div>
                  <button
                    onClick={() => addTimeSlot()}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg hover:bg-indigo-700 transition flex items-center gap-2"
                  >
                    <span>+</span> Add New Slot
                  </button>
                </div>

                {(Array.isArray(availability) ? availability : []).length === 0 ? (
                  <div className="py-12 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl text-center">
                    <span className="text-4xl block mb-4 opacity-40">🗓️</span>
                    <p className="text-gray-500 font-bold text-sm">No clinical slots configured yet.</p>
                    <p className="text-xs text-gray-400 mt-1">Add slots to allow patients to book appointments.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(Array.isArray(availability) ? availability : []).map((slot, idx) => (
                      <div key={idx} className="bg-white border-2 border-gray-50 p-5 rounded-2xl shadow-sm hover:border-indigo-100 transition-all group flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                          <select
                            value={slot.day}
                            onChange={(e) => updateTimeSlot(idx, "day", e.target.value)}
                            className="bg-gray-50 border-transparent rounded-lg px-3 py-1.5 text-sm font-black text-indigo-700 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
                          >
                            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                          <button
                            onClick={() => removeTimeSlot(idx)}
                            className="w-8 h-8 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Start Time</label>
                            <input
                              type="time"
                              value={slot.startTime}
                              onChange={(e) => updateTimeSlot(idx, "startTime", e.target.value)}
                              className="w-full bg-gray-50 border-transparent rounded-xl px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                          </div>
                          <span className="text-gray-300 mt-4">→</span>
                          <div className="flex-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">End Time</label>
                            <input
                              type="time"
                              value={slot.endTime}
                              onChange={(e) => updateTimeSlot(idx, "endTime", e.target.value)}
                              className="w-full bg-gray-50 border-transparent rounded-xl px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={saveProfile}
                className="mt-10 w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-4 rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 transition transform hover:-translate-y-0.5 shadow-xl flex items-center justify-center gap-2"
              >
                <span>💾</span> Apply Changes and Save Profile
              </button>
            </div>
          </div>
        );

      case 'appointments':
        return (
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h3 className="font-bold text-xl mb-6 text-gray-800 flex items-center justify-between">
              <span>Appointment Requests</span>
              <span className="text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{appointments.length} total</span>
            </h3>
            {appointments.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                <span className="text-4xl mb-3 block">📭</span>
                <p className="text-gray-500 font-medium">No appointment requests found yet.</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {appointments.map((a) => (
                  <li
                    key={a._id}
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white border border-gray-100 p-5 rounded-2xl hover:shadow-lg hover:border-indigo-100 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold text-lg">
                        {(a.patient?.name || "U")[0]}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                          {a.patient?.name || "Anonymous Patient"}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
                          <span className="flex items-center gap-1">📅 {new Date(a.date).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1">⏰ {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${a.status === 'accepted' ? 'bg-green-100 text-green-700' :
                            a.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-600'
                            }`}>{a.status}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4 sm:mt-0 w-full sm:w-auto">
                      {a.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleAppointment(a._id, "accepted")}
                            className="flex-1 sm:flex-none bg-green-600 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-green-700 transition shadow-sm"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleAppointment(a._id, "rejected")}
                            className="flex-1 sm:flex-none border border-gray-200 text-gray-600 px-5 py-2 rounded-xl text-sm font-bold hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {a.status === "accepted" && (
                        <>
                          <button
                            onClick={() => setActiveChatAppointment(a)}
                            className="flex-1 sm:flex-none bg-blue-50 text-blue-600 px-5 py-2 rounded-xl text-sm font-bold hover:bg-blue-600 hover:text-white transition"
                          >
                            Open Chat
                          </button>
                          <button
                            onClick={() => markComplete(a._id)}
                            className="flex-1 sm:flex-none bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition shadow-sm"
                          >
                            Complete Session
                          </button>
                          <button
                            onClick={() => markNoShow(a._id)}
                            className="flex-1 sm:flex-none bg-gray-100 text-gray-600 px-5 py-2 rounded-xl text-sm font-bold hover:bg-gray-200 transition"
                          >
                            No-Show
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );

      case 'chat':
        return (
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h3 className="font-bold text-xl mb-6 text-gray-800 flex items-center gap-2">
              <span>💬</span> Conversations
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {appointments.filter(a => a.status === 'accepted').map((a) => (
                <div
                  key={a._id}
                  className="group flex items-center justify-between border border-gray-100 p-5 rounded-2xl hover:bg-indigo-50/50 hover:border-indigo-100 cursor-pointer transition-all"
                  onClick={() => setActiveChatAppointment(a)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center font-bold text-indigo-600 group-hover:scale-110 transition-transform">
                      {(a.patient?.name || "P")[0]}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                        Messages with {a.patient?.name || "Patient"}
                      </div>
                      <div className="text-xs text-gray-500 mt-1 uppercase font-bold tracking-widest bg-gray-100 w-fit px-2 py-0.5 rounded">
                        Active Appointment
                      </div>
                    </div>
                  </div>
                  <div className="text-indigo-600 font-bold text-sm bg-indigo-100/50 px-4 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                    Open Chat →
                  </div>
                </div>
              ))}
              {appointments.filter(a => a.status === 'accepted').length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <p className="text-gray-500 font-medium">Accept appointment requests to enable real-time chat with patients.</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'patients':
        return (
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h3 className="font-bold text-xl mb-6 text-gray-800 flex items-center gap-2">
              <span>📋</span> Patient History
            </h3>
            <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <p className="text-gray-500 font-medium">To view a specific patient's history, click on their name in the Appointments list.</p>
            </div>
          </div>
        );

      case 'prescriptions':
        return (
          <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
            <h3 className="font-bold text-2xl mb-2 text-gray-800 flex items-center gap-3">
              <span>🩺</span> Prescription Pad
            </h3>
            <p className="text-gray-500 text-sm mb-6">Select a patient and write medical instructions below.</p>

            <div className="mb-8">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Target Patient Appointment</label>
              <select
                value={selectedAppointmentId}
                onChange={(e) => setSelectedAppointmentId(e.target.value)}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer transition-all"
              >
                <option value="">-- Choose Patient / Appointment --</option>
                {appointments.filter(a => a.status === 'accepted').map(a => (
                  <option key={a._id} value={a._id}>
                    {a.patient?.name || "Patient"} - {new Date(a.date).toLocaleDateString()} at {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-gray-50 p-1 rounded-xl mb-6">
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                <div className="flex justify-between border-b pb-4 mb-6">
                  <div>
                    <h4 className="font-bold text-lg text-indigo-700 uppercase tracking-tighter">Medical Center</h4>
                    <p className="text-xs text-gray-400">Dr. {profile.name} • {profile.specialization}</p>
                    {selectedAppointmentId && (
                      <div className="mt-2 text-xs font-black text-indigo-500 bg-indigo-50 px-2 py-1 rounded w-fit">
                        FOR: {appointments.find(a => a._id === selectedAppointmentId)?.patient?.name}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 font-bold uppercase">Date</p>
                    <p className="text-sm font-bold text-gray-800">{new Date().toLocaleDateString()}</p>
                  </div>
                </div>
                <textarea
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                  className="w-full bg-transparent border-none p-0 h-64 focus:ring-0 outline-none resize-none text-gray-700 leading-relaxed font-serif"
                  placeholder="Enter patient instructions, medications, and clinical notes here..."
                />
                <div className="mt-12 border-t pt-4 text-center">
                  <p className="text-[10px] text-gray-300 uppercase tracking-[.3em] font-medium">Electronic Signature Verified</p>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={savePrescription}
                disabled={!selectedAppointmentId || !prescription.trim()}
                className={`flex-1 px-8 py-4 rounded-xl font-bold transition shadow-lg flex items-center justify-center gap-2 ${!selectedAppointmentId || !prescription.trim()
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
              >
                📥 Export as Official PDF
              </button>
              <button
                onClick={() => setPrescription("")}
                className="bg-red-50 text-red-600 px-6 py-4 rounded-xl font-bold hover:bg-red-100 transition"
              >
                Clear
              </button>
            </div>
          </div>
        );

      case 'reviews':
        return (
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h3 className="font-bold text-xl mb-6 text-gray-800 flex items-center gap-2">
              <span>⭐</span> Patient Reviews
            </h3>
            {reviews.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                <p className="text-gray-500 font-medium">No reviews received yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {reviews.map((r, idx) => (
                  <div key={idx} className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-700">
                          {(r.patient?.name || "A")[0]}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">{r.patient?.name || "Anonymous"}</div>
                          <div className="text-xs text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="flex bg-white px-3 py-1 rounded-full shadow-sm">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={`text-lg ${i < r.rating ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-600 italic">"{r.comment}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'notifications':
        return <NotificationList />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">

      <Sidebar role="doctor" activeSection={activeSection} onSectionChange={setActiveSection} />

      <div className="flex-1 lg:ml-64 min-h-screen transition-all">
        <div className="max-w-6xl mx-auto p-4 md:p-8">
          <header className="mb-10 animate-fade-in flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Doctor Hub</h1>
              <p className="text-gray-500 font-medium">Manage your practice, appointments, and patient relationships in real-time.</p>
            </div>
            <div className="bg-white/50 backdrop-blur-sm p-2 rounded-2xl border border-white/50 flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg text-white font-bold">
                {(profile.name || "D")[0]}
              </div>
              <div className="pr-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Authenticated as</p>
                <p className="text-sm font-bold text-gray-800 leading-none">Dr. {profile.name || 'Professional'}</p>
              </div>
            </div>
          </header>

          <main className="pb-20">
            {renderContent()}
          </main>
        </div>
      </div>

      {/* Socket.IO Chat Modal */}
      {activeChatAppointment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="w-full max-w-3xl h-[650px] shadow-2xl rounded-3xl overflow-hidden border border-white/20">
            <SocketChatInterface
              appointmentId={activeChatAppointment._id}
              currentUserId={currentUserId}
              onClose={() => setActiveChatAppointment(null)}
              patientInfo={activeChatAppointment.patient}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
