import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api, { patientAPI } from "../../services/api";
import { toast } from 'react-hot-toast';
import DoctorCalendar from "../../components/DoctorCalendar";
import SocketChatInterface from "../../components/ChatInterface";
import RatingComponent from "../../components/RatingComponent";
import Sidebar from "../../components/Sidebar";
import NotificationList from "../../components/NotificationList";
import { SPECIALIZATIONS } from "../../constants/specializations";

export default function PatientDashboard() {
  const [activeSection, setActiveSection] = useState('browse');
  const [doctors, setDoctors] = useState([]);
  const [filters, setFilters] = useState({
    q: "",
    specialization: "",
    location: "",
    day: "",
    minRating: "",
  });
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  const [isViewReviewsModalOpen, setIsViewReviewsModalOpen] = useState(false);
  const [selectedDoctorForReviews, setSelectedDoctorForReviews] = useState(null);
  const [doctorReviews, setDoctorReviews] = useState([]);

  const openViewReviews = async (doctorId) => {
    setSelectedDoctorForReviews(doctorId);
    setIsViewReviewsModalOpen(true);
    setDoctorReviews([]); // clear prev
    try {
      // Fetch logic. Since we don't have a direct 'get reviews by doctor ID' public endpoint documented in API service easily, 
      // we might need to rely on 'getDoctorProfile' which should return reviews.
      const res = await patientAPI.getDoctorProfile(doctorId);
      const reviews = res.data?.reviews || res.reviews || []; // create simplistic reviews if missing or use real ones 

      // MAP reviews if necessary to fit the modal structure
      setDoctorReviews(reviews);
    } catch (err) {
      console.error("Failed to load reviews", err);
      toast.error("Could not load reviews");
    }
  };
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);

  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [appointmentFilter, setAppointmentFilter] = useState("all");

  const fileInputRef = useRef(null);

  const [review, setReview] = useState({ doctorId: null, rating: 5, comment: "" });
  const [showReviewModal, setShowReviewModal] = useState(false);

  const [activeChatAppointment, setActiveChatAppointment] = useState(null);

  const [timezone, setTimezone] = useState("");
  const [prescriptions, setPrescriptions] = useState([]);

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = currentUser._id || currentUser.id;
  const patientName = currentUser.name || 'Patient';

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
    fetchPrescriptions();
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setTimezone(localTz || "");
  }, []);

  async function fetchDoctors() {
    setLoadingDoctors(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params[k] = v;
      });

      const res = await patientAPI.getDoctors(params);
      const data =
        res.doctors || res.data?.doctors || res.data || (Array.isArray(res) ? res : null);

      setDoctors(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err?.message || "Error fetching doctors");
      console.error(err);
    } finally {
      setLoadingDoctors(false);
    }
  }

  function handleBook(doctor) {
    setSelectedDoctor(doctor);
    setShowCalendar(true);
  }

  async function confirmBooking(slot, date) {
    if (!selectedDoctor || !slot || !date) {
      toast.error("Please select a date and time slot");
      return;
    }
    try {
      const body = {
        doctorId: selectedDoctor._id || selectedDoctor.id,
        date: date, // Keep as YYYY-MM-DD string to prevent timezone shifts
        startTime: slot.startTime,
        endTime: slot.endTime,
      };
      const res = await patientAPI.bookAppointment(body);
      if (!res) throw new Error("Empty response");
      toast.success("Appointment requested successfully!");
      setSelectedDoctor(null);
      setShowCalendar(false);
      fetchAppointments();
      setActiveSection('appointments');
    } catch (err) {
      toast.error(err?.message || "Booking failed");
      console.error(err);
    }
  }

  async function fetchAppointments() {
    setAppointmentsLoading(true);
    try {
      const res = await patientAPI.getMyAppointments();
      if (!res) throw new Error("Empty response");
      const data = res.appointments || res.data?.appointments || res.data || (Array.isArray(res) ? res : null);
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err?.message || "Error fetching appointments");
      console.error(err);
    } finally {
      setAppointmentsLoading(false);
    }
  }

  async function cancelAppointment(id) {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await patientAPI.cancelAppointment(id);
      toast.success("Appointment cancelled");
      fetchAppointments();
    } catch (err) {
      toast.error(err?.message || "Cancellation failed");
      console.error(err);
    }
  }

  async function handleUploadDocument(e) {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      toast.error("Please select a file first");
      return;
    }
    try {
      const form = new FormData();
      form.append("document", file);
      await patientAPI.uploadDocument(form);
      toast.success("Document uploaded successfully");
    } catch (err) {
      toast.error(err?.message || "Upload failed");
      console.error(err);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function fetchPrescriptions() {
    try {
      const res = await patientAPI.getPrescriptions();
      setPrescriptions(res.prescriptions || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function downloadPrescription(prescription) {
    if (!prescription || !prescription._id) return;
    try {
      const resp = await api.get(`/patient/prescriptions/${prescription._id}/download`, {
        responseType: "blob",
      });
      const blob = resp;
      if (!blob) throw new Error("Failed to download");
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `prescription-${prescription._id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
      toast.success("Downloading prescription...");
    } catch (err) {
      toast.error(err?.message || "Failed to download prescription");
      console.error(err);
    }
  }

  function openReviewModal(doctor) {
    setReview({ doctorId: doctor._id || doctor.id, rating: 5, comment: "" });
    setShowReviewModal(true);
  }

  async function submitReview() {
    if (!review.doctorId || !review.rating) {
      toast.error("Please provide a rating");
      return;
    }
    try {
      await api.post("/patient/reviews", {
        doctorId: review.doctorId,
        rating: review.rating,
        comment: review.comment,
      });
      toast.success("Thank you for your review!");
      setReview({ doctorId: null, rating: 5, comment: "" });
      setShowReviewModal(false);
      fetchDoctors();
    } catch (err) {
      toast.error(err?.message || "Failed to submit review");
      console.error(err);
    }
  }

  async function openChat(appointment) {
    if (appointment.status !== 'accepted') {
      toast.error("Chat becomes available once the doctor accepts your appointment.");
      return;
    }
    setActiveChatAppointment(appointment);
  }

  async function saveTimezone() {
    if (!timezone) return toast.error("Please enter a valid timezone");
    try {
      await api.put("/patient/timezone", { timezone });
      toast.success("Preferences updated");
    } catch (err) {
      toast.error(err?.message || "Failed to update preferences");
      console.error(err);
    }
  }

  const filteredAppointments = appointments.filter((a) => {
    if (appointmentFilter === "upcoming") {
      return new Date(a.date) >= new Date() && a.status !== "rejected";
    } else if (appointmentFilter === "completed") {
      return a.status === "completed";
    } else if (appointmentFilter === "cancelled") {
      return a.status === "rejected";
    }
    return true;
  });

  const renderContent = () => {
    switch (activeSection) {
      case 'browse':
        return (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 animate-fade-in">
            <h2 className="font-bold text-2xl mb-8 text-gray-900 flex items-center gap-3">
              <span className="text-indigo-600">🔍</span> Find Your Doctor
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchDoctors();
              }}
              className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-10"
            >
              <div className="md:col-span-2 relative">
                <input
                  className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition"
                  placeholder="Search name, bio..."
                  value={filters.q}
                  onChange={(e) => setFilters((s) => ({ ...s, q: e.target.value }))}
                />
              </div>
              <select
                className="border border-gray-200 bg-gray-50/50 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition cursor-pointer"
                value={filters.specialization}
                onChange={(e) => setFilters((s) => ({ ...s, specialization: e.target.value }))}
              >
                <option value="">All Services</option>
                {SPECIALIZATIONS.map((spec) => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
              <input
                className="border border-gray-200 bg-gray-50/50 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition"
                placeholder="Location"
                value={filters.location}
                onChange={(e) => setFilters((s) => ({ ...s, location: e.target.value }))}
              />
              <select className="border border-gray-200 bg-gray-50/50 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition cursor-pointer" value={filters.day} onChange={(e) => setFilters((s) => ({ ...s, day: e.target.value }))}>
                <option value="">Any day</option>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-indigo-600 text-white px-4 py-3 rounded-2xl hover:bg-indigo-700 transition font-bold text-sm shadow-md">
                  {loadingDoctors ? "Searching..." : "Search"}
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.length === 0 && !loadingDoctors && (
                <div className="col-span-full py-20 bg-gray-50 rounded-3xl text-center border-2 border-dashed border-gray-200">
                  <span className="text-4xl block mb-4">🩺</span>
                  <p className="text-gray-500 font-medium">We couldn't find any doctors matching your filters.</p>
                  <button onClick={() => setFilters({ q: "", specialization: "", location: "", day: "", minRating: "" })} className="mt-4 text-indigo-600 font-bold text-sm hover:underline">Clear all filters</button>
                </div>
              )}
              {doctors.map((d) => (
                <div key={d._id || d.id} className="group relative bg-white border border-gray-100 rounded-3xl p-6 hover:shadow-2xl hover:border-indigo-100 transition-all duration-300">
                  <div className="flex items-start gap-4 mb-5">
                    <div className="w-20 h-20 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center overflow-hidden shadow-inner group-hover:scale-105 transition-transform">
                      {d.photo ? (
                        <img src={`http://localhost:5000${d.photo}`} alt={d.user?.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-3xl">👨‍⚕️</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-gray-900 truncate">Dr. {d.user?.name || d.name || "Specialist"}</div>
                      <div className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded w-fit mb-2 uppercase tracking-wider">{d.specialization}</div>
                      <div className="flex items-center gap-2 mb-4">
                        <RatingComponent rating={d.rating || 0} count={d.reviewCount || 0} />
                        {(d.reviewCount > 0) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openViewReviews(d._id);
                            }}
                            className="text-xs text-indigo-600 font-bold hover:underline"
                          >
                            See Reviews
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  {d.bio && <p className="text-sm text-gray-500 mb-5 line-clamp-3 leading-relaxed">"{d.bio}"</p>}
                  <div className="space-y-2 mb-6 border-t border-gray-50 pt-4 text-xs font-medium text-gray-400">
                    <div className="flex items-center gap-2"><span>📍</span> {d.location || "Online Consultation"}</div>
                    <div className="flex items-center gap-2"><span>💰</span> consultation fee: <span className="text-gray-900 font-bold">${d.consultationFee || "0"}</span></div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button className="flex-1 bg-indigo-600 text-white px-4 py-3 rounded-xl hover:bg-indigo-700 transition font-bold text-sm shadow-md" onClick={() => handleBook(d)}>
                      Book Appointment
                    </button>
                    <button
                      className="bg-gray-100 text-gray-600 px-4 py-3 rounded-xl hover:bg-gray-200 transition font-bold text-sm"
                      onClick={() => openReviewModal(d)}
                    >
                      ★
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'appointments':
        return (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
              <h2 className="font-bold text-2xl text-gray-900">Your Medical Visits</h2>
              <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl">
                {["all", "upcoming", "completed", "cancelled"].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setAppointmentFilter(filter)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-widest ${appointmentFilter === filter
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-gray-400 hover:text-gray-600"
                      }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
            {appointmentsLoading && <div className="text-center py-20 flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-400 font-bold text-sm">Synchronizing appointments...</p>
            </div>}
            {filteredAppointments.length === 0 && !appointmentsLoading && (
              <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                <span className="text-4xl block mb-4">📅</span>
                <p className="text-gray-500 font-medium">You have no records under this category.</p>
              </div>
            )}
            <div className="space-y-4">
              {filteredAppointments.map((a) => (
                <div key={a._id} className="group bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-xl hover:border-indigo-100 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">🩺</div>
                    <div>
                      <div className="font-bold text-lg text-gray-900">Dr. {a.doctor?.user?.name || a.doctor?.name}</div>
                      <div className="flex items-center gap-3 mt-1 text-sm font-medium text-gray-400">
                        <span className="flex items-center gap-1 bg-gray-50 px-2 py-0.5 rounded italic">{new Date(a.date).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1 bg-gray-50 px-2 py-0.5 rounded italic">{new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className={`mt-2 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded w-fit ${a.status === 'accepted' ? 'bg-green-100 text-green-700' :
                        a.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          a.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                            'bg-red-100 text-red-700'
                        }`}>
                        {a.status}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    {a.status !== "rejected" && a.status !== "completed" && (
                      <button className="flex-1 sm:flex-none border border-red-200 text-red-600 px-6 py-2.5 rounded-xl hover:bg-red-50 transition font-bold text-sm" onClick={() => cancelAppointment(a._id)}>
                        Cancel
                      </button>
                    )}
                    {a.status === "accepted" && (
                      <button className="flex-1 sm:flex-none bg-indigo-600 text-white px-8 py-2.5 rounded-xl hover:bg-indigo-700 transition font-bold text-sm shadow-md" onClick={() => openChat(a)}>
                        Open Chat
                      </button>
                    )}
                    {a.status === "completed" && (
                      <button
                        className="flex-1 sm:flex-none border border-yellow-400 text-yellow-600 px-6 py-2.5 rounded-xl hover:bg-yellow-50 transition font-bold text-sm"
                        onClick={() => openReviewModal(a.doctor)}
                      >
                        ★ Rate Doctor
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div >
        );

      case 'chat':
        return (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 animate-fade-in">
            <h2 className="font-bold text-2xl mb-8 text-gray-900 flex items-center gap-3">
              <span>💬</span> Messages
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {appointments.filter(a => a.status === 'accepted').map((a) => (
                <div
                  key={a._id}
                  className="group flex flex-col sm:flex-row items-start sm:items-center justify-between border border-gray-100 p-6 rounded-2xl hover:bg-indigo-50/50 hover:border-indigo-100 cursor-pointer transition-all"
                  onClick={() => openChat(a)}
                >
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center font-bold text-indigo-600 group-hover:scale-110 transition-transform">
                      👨‍⚕️
                    </div>
                    <div>
                      <div className="font-bold text-lg text-gray-900 group-hover:text-indigo-600 transition-colors">
                        Discussion with Dr. {a.doctor?.user?.name || "Doctor"}
                      </div>
                      <p className="text-sm text-gray-400 mt-0.5">Established connection for your booking on {new Date(a.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="mt-4 sm:mt-0 bg-white border border-indigo-200 text-indigo-600 font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                    Enter Room
                  </div>
                </div>
              ))}
              {appointments.filter(a => a.status === 'accepted').length === 0 && (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                  <p className="text-gray-400 font-bold italic">Active chat will be enabled once a doctor accepts your appointment request.</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'documents':
        return (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 animate-fade-in">
            <h2 className="font-bold text-2xl mb-8 text-gray-900 flex items-center gap-3">
              <span>📁</span> My Health Records
            </h2>
            <div className="p-10 bg-indigo-50/50 rounded-3xl border-2 border-dashed border-indigo-200 text-center">
              <span className="text-5xl block mb-6">📤</span>
              <p className="text-gray-600 font-medium mb-8">Securely upload reports, test results, or insurance documents.</p>
              <form onSubmit={handleUploadDocument} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <input ref={fileInputRef} type="file" accept=".pdf,image/*" className="text-sm font-medium file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-extrabold file:bg-white file:text-indigo-600 hover:file:bg-indigo-100 file:shadow-sm cursor-pointer" />
                <button className="bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition font-extrabold text-sm shadow-xl" type="submit">
                  Start Upload
                </button>
              </form>
            </div>
          </div>
        );

      case 'prescriptions':
        return (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 animate-fade-in">
            <h2 className="font-bold text-2xl mb-8 text-gray-900 flex items-center gap-3">
              <span>💊</span> Prescriptions
            </h2>
            {prescriptions.length === 0 ? (
              <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                <p className="text-gray-400 font-bold italic">No official prescriptions issued to your profile yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {prescriptions.map((p) => (
                  <div key={p._id} className="flex justify-between items-center border border-gray-100 p-6 rounded-2xl hover:bg-gray-50 hover:border-indigo-100 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center text-xl">📄</div>
                      <div>
                        <div className="font-bold text-gray-900">Dr. {p.doctor?.user?.name}</div>
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">{new Date(p.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => downloadPrescription(p)}
                      className="bg-indigo-50 text-indigo-600 px-6 py-2.5 rounded-xl hover:bg-indigo-600 hover:text-white transition font-bold text-xs uppercase tracking-widest border border-indigo-100"
                    >
                      Download PDF
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'profile':
        return (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 animate-fade-in">
            <h2 className="font-bold text-2xl mb-8 text-gray-900 border-b pb-4">Personal Configuration</h2>
            <div className="max-w-xl">
              <div className="bg-gray-50 p-6 rounded-2xl">
                <label className="block text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Preferred Timezone</label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    className="flex-1 bg-white border border-gray-200 rounded-xl px-5 py-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm transition"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    placeholder="e.g. Asia/Karachi"
                  />
                  <button onClick={saveTimezone} className="bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition font-extrabold text-sm shadow-lg">
                    Update
                  </button>
                </div>
                <p className="mt-4 text-xs text-gray-400 italic">Changing your timezone ensures appointment reminders match your local time.</p>
              </div>
            </div>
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

      <Sidebar role="patient" activeSection={activeSection} onSectionChange={setActiveSection} />

      <div className="flex-1 lg:ml-64 min-h-screen">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          <header className="mb-10 animate-fade-in flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/50 backdrop-blur-sm p-6 rounded-3xl border border-white">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center text-3xl shadow-xl shadow-indigo-100">
                👤
              </div>
              <div>
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">Health Center</h1>
                <p className="text-gray-500 font-bold text-sm">Welcome back, <span className="text-indigo-600">{patientName}</span></p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
              <div className="pl-4 pr-2">
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none mb-1">Account Standing</p>
                <p className="text-xs font-bold text-gray-700 leading-none">Healthy Patient Profile</p>
              </div>
            </div>
          </header>

          <main className="pb-20">
            {renderContent()}
          </main>
        </div>
      </div>

      {/* Calendar Selection Modal */}
      {showCalendar && selectedDoctor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="w-full max-w-4xl shadow-2xl rounded-3xl overflow-hidden border border-white/20">
            <DoctorCalendar
              availability={selectedDoctor.availability || []}
              onSlotSelect={confirmBooking}
              onClose={() => {
                setShowCalendar(false);
                setSelectedDoctor(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Opinion Feedback Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-white/20">
            <h3 className="font-black text-2xl mb-2 text-gray-900">Share Feedback</h3>
            <p className="text-gray-500 text-sm mb-6 font-medium">Your rating helps other patients choose the right care specialist.</p>
            <div className="mb-8">
              <RatingComponent rating={review.rating} onRatingChange={(r) => setReview({ ...review, rating: r })} />
            </div>
            <div className="mb-8">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Detailed Comment</label>
              <textarea
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition font-medium text-sm text-gray-700"
                rows="4"
                placeholder="How was your experience with Dr. {selectedDoctor?.name}?"
                value={review.comment}
                onChange={(e) => setReview({ ...review, comment: e.target.value })}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowReviewModal(false)}
                className="flex-1 border border-gray-100 px-6 py-3.5 rounded-2xl font-bold text-gray-400 hover:bg-gray-50 transition"
              >
                Dismiss
              </button>
              <button
                onClick={submitReview}
                className="flex-1 bg-indigo-600 text-white px-6 py-3.5 rounded-2xl font-black text-sm hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
              >
                Post Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reviews Modal */}
      <AnimatePresence>
        {isReviewModalOpen && selectedDoctorId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => {
                setIsReviewModalOpen(false);
                // If we are in "read mode" (browsing), just close.
                // If we were rating, we clear inputs.
                setRating(0);
                setReviewComment("");
              }}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-lg relative z-10 shadow-2xl"
            >
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="absolute right-6 top-6 p-2 hover:bg-gray-100 rounded-full transition"
              >
                <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Check if we are viewing reviews (doctor card) or writing a review (appointment) */}
              {/* For now, assuming this modal is re-used for both or we make a new one. 
                        The user asked to "show reviews". I will make a separate modal for viewing reviews or adapt this one. 
                        Let's separate concerns to avoid complex logic. I'll add a separate ViewReviewsModal component inline or logic here.
                     */}

              <h2 className="text-2xl font-bold text-gray-900 mb-2">Write a Review</h2>
              <p className="text-gray-500 mb-6">Share your experience with Dr. {appointments.find(a => a.doctor._id === selectedDoctorId)?.doctor?.name}</p>

              <div className="flex justify-center gap-2 mb-8">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transform transition hover:scale-110 focus:outline-none"
                  >
                    <span className={`text-4xl transition-colors ${star <= (hoverRating || rating)
                      ? 'text-yellow-400 drop-shadow-md'
                      : 'text-gray-200'
                      }`}>★</span>
                  </button>
                ))}
              </div>

              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Tell us about your experience..."
                className="w-full h-32 p-4 bg-gray-50 rounded-xl border-2 border-gray-100 focus:border-indigo-500 focus:ring-0 transition resize-none mb-6 text-gray-700 placeholder-gray-400"
              />

              <button
                onClick={submitReview}
                disabled={rating === 0}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Review
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Reviews Modal */}
      <AnimatePresence>
        {isViewReviewsModalOpen && selectedDoctorForReviews && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsViewReviewsModalOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-lg relative z-10 shadow-2xl max-h-[80vh] overflow-y-auto"
            >
              <button
                onClick={() => setIsViewReviewsModalOpen(false)}
                className="absolute right-6 top-6 p-2 hover:bg-gray-100 rounded-full transition"
              >
                <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">Patient Reviews</h2>

              {/* We need to fetch reviews for this doctor. 
                        Ideally we should have fetched them when opening modal.
                        For simplicity, I'll rely on the doctor object having them OR fetch them. 
                        The doctor object from 'browse' usually doesn't have deep nested reviews.
                        I'll use the 'doctorProfile' API or just rely on what we have if tailored.
                        
                        ACTUALLY, I need to fetch them. I'll add a useEffect or fetch on open.
                        Let's add 'viewDoctorReviews' state to hold the list.
                    */}
              {doctorReviews.length === 0 && selectedDoctorForReviews ? ( // Check if loading or no reviews
                <div className="text-center py-8">
                  <p className="text-gray-500">Loading reviews...</p>
                </div>
              ) : (doctorReviews.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No reviews yet for this doctor.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {doctorReviews.map((r, i) => (
                    <div key={i} className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-bold text-gray-800">{r.patientName || "Anonymous"}</div>
                        <div className="flex text-yellow-400 text-sm">
                          {[...Array(5)].map((_, starI) => (
                            <span key={starI}>{starI < r.rating ? '★' : '☆'}</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm">"{r.comment}"</p>
                    </div>
                  ))}
                </div>
              ))}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Socket.IO Real-time Connection Modal */}
      {activeChatAppointment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="w-full max-w-3xl h-[650px] shadow-2xl rounded-3xl overflow-hidden border border-white/20">
            <SocketChatInterface
              appointmentId={activeChatAppointment._id}
              currentUserId={currentUserId}
              onClose={() => setActiveChatAppointment(null)}
              patientInfo={{ name: "Dr. " + (activeChatAppointment.doctor?.user?.name || "Professional") }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
