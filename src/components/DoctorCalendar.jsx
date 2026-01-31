import React, { useState } from "react";

/**
 * Normalizes day name variations (e.g., "Thurs", "Thursday") to standard "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
 */
const normalizeDay = (day) => {
    if (!day) return "";
    const map = {
        sunday: "Sun", sun: "Sun",
        monday: "Mon", mon: "Mon",
        tuesday: "Tue", tue: "Tue", tues: "Tue",
        wednesday: "Wed", wed: "Wed",
        thursday: "Thu", thu: "Thu", thurs: "Thu",
        friday: "Fri", fri: "Fri",
        saturday: "Sat", sat: "Sat",
    };
    return map[String(day).toLowerCase()] || day;
};

export default function DoctorCalendar({ availability = [], onSlotSelect, onClose }) {
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [selectedSlotId, setSelectedSlotId] = useState(null);

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Use UTC to derive day name to ensure industry-standard consistency with the backend
    const dateObj = new Date(selectedDate);
    const selectedDayName = dayNames[dateObj.getUTCDay()];

    // Filter slots using normalized day matching
    const filteredSlots = availability.filter(
        (slot) => normalizeDay(slot.day) === selectedDayName
    );

    const handleSlotClick = (slot) => {
        setSelectedSlotId(slot._id);
    };

    const isDayAvailable = (dateStr) => {
        const d = new Date(dateStr);
        const dName = dayNames[d.getUTCDay()];
        return availability.some(slot => normalizeDay(slot.day) === dName);
    };

    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[95vh] w-full max-w-2xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 flex justify-between items-center text-white">
                <div>
                    <h3 className="text-xl font-black tracking-tight">Schedule Your Visit</h3>
                    <p className="text-indigo-100 text-xs font-bold uppercase mt-1 tracking-widest">Available Slots Selection</p>
                </div>
                <button
                    onClick={onClose}
                    className="bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-all backdrop-blur-sm"
                >
                    <span className="block w-4 h-4 text-sm leading-none">✕</span>
                </button>
            </div>

            <div className="p-8 overflow-y-auto">
                {/* Date Selection */}
                <div className="mb-10">
                    <div className="flex justify-between items-center mb-4">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                            1. Choose Appointment Date
                        </label>
                        {isDayAvailable(selectedDate) && (
                            <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 px-2 py-1 rounded-lg uppercase tracking-wider">
                                Available
                            </span>
                        )}
                    </div>
                    <input
                        type="date"
                        min={new Date().toISOString().split("T")[0]}
                        className={`w-full border-2 rounded-2xl px-6 py-5 text-sm font-bold outline-none transition-all shadow-sm ${isDayAvailable(selectedDate)
                                ? "border-indigo-50 bg-gray-50/30 focus:border-indigo-500 focus:bg-white"
                                : "border-red-50 bg-red-50/10 focus:border-red-400"
                            }`}
                        value={selectedDate}
                        onChange={(e) => {
                            setSelectedDate(e.target.value);
                            setSelectedSlotId(null);
                        }}
                    />
                    {!isDayAvailable(selectedDate) && (
                        <div className="mt-4 flex items-center gap-2 text-red-500 bg-red-50/50 p-3 rounded-xl border border-red-100">
                            <span className="text-sm">⚠️</span>
                            <p className="text-[10px] font-black uppercase tracking-widest leading-none">
                                Doctor is not scheduled for consultations on {selectedDayName}
                            </p>
                        </div>
                    )}
                </div>

                {/* Time slots grid */}
                <div className="mb-6">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-5">
                        2. Available Times ({selectedDayName})
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {filteredSlots.length > 0 ? (
                            filteredSlots.map((slot) => (
                                <div
                                    key={slot._id}
                                    onClick={() => handleSlotClick(slot)}
                                    className={`p-6 rounded-2xl border-2 transition-all cursor-pointer relative group flex flex-col justify-center ${selectedSlotId === slot._id
                                            ? "border-indigo-600 bg-indigo-50/50 text-indigo-900 shadow-lg scale-[1.02]"
                                            : "border-gray-50 bg-gray-50/50 text-gray-700 hover:border-indigo-200 hover:bg-white hover:shadow-md"
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-black text-base tracking-tight leading-none mb-2">
                                                {slot.startTime} - {slot.endTime}
                                            </p>
                                            <p className={`text-[9px] uppercase font-bold tracking-wider ${selectedSlotId === slot._id ? "text-indigo-500" : "text-gray-400"
                                                }`}>
                                                Clinical Consultation
                                            </p>
                                        </div>
                                        {selectedSlotId === slot._id && (
                                            <span className="text-indigo-600 bg-white w-8 h-8 rounded-full flex items-center justify-center shadow-sm border border-indigo-100 animate-bounce">
                                                ✓
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full py-16 text-center bg-gray-50/50 rounded-[2.5rem] border-2 border-dashed border-gray-100 flex flex-col items-center">
                                <span className="text-5xl block mb-6 opacity-40 grayscale">🗓️</span>
                                <p className="text-gray-500 font-black text-sm uppercase tracking-widest leading-none mb-2">No slots discovered</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">Try selecting a different date on the calendar</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Confirm Button */}
                <div className="mt-12">
                    <button
                        disabled={!selectedSlotId}
                        onClick={() => {
                            const slot = filteredSlots.find(s => s._id === selectedSlotId);
                            if (onSlotSelect && slot) onSlotSelect(slot, selectedDate);
                        }}
                        className={`w-full py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] transition-all transform active:scale-[0.98] shadow-2xl ${selectedSlotId
                                ? "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200"
                                : "bg-gray-100 text-gray-300 cursor-not-allowed shadow-none"
                            }`}
                    >
                        Confirm Reservation
                    </button>
                    <p className="text-center text-[9px] text-gray-400 font-black uppercase tracking-widest mt-4">
                        Secure Booking • Instant Notification
                    </p>
                </div>
            </div>
        </div>
    );
}
