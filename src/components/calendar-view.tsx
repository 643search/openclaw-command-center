"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  Users,
  Video,
} from "lucide-react";

interface CalendarEvent {
  _id?: string;
  title: string;
  description?: string;
  startTime: number;
  endTime: number;
  location?: string;
  attendees?: string[];
  eventType: string;
  color?: string;
}

const eventTypeColors: Record<string, string> = {
  "meeting": "#3B82F6",
  "review": "#10B981", 
  "strategy": "#F59E0B",
  "interview": "#8B5CF6",
  "demo": "#EF4444",
  "training": "#06B6D4",
  "social": "#EC4899",
};

export default function CalendarView() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<{ day: number; hour: number } | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);

  // Get current week start (Monday)
  const getWeekStart = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  };

  const weekStart = getWeekStart(currentWeek);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  // Convex queries
  const events = useQuery(api.functions.getCalendarEvents, {
    startTime: weekStart.getTime(),
    endTime: weekEnd.getTime(),
  });

  const createEvent = useMutation(api.functions.createCalendarEvent);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + i);
    return day;
  });

  const timeSlots = Array.from({ length: 24 }, (_, i) => i);

  const navigateWeek = (direction: "prev" | "next") => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() + (direction === "next" ? 7 : -7));
    setCurrentWeek(newDate);
  };

  const handleSlotClick = (dayIndex: number, hour: number) => {
    setSelectedSlot({ day: dayIndex, hour });
    setShowEventForm(true);
  };

  const handleCreateEvent = async (eventData: Partial<CalendarEvent>) => {
    if (!selectedSlot) return;

    const startDate = new Date(weekDays[selectedSlot.day]);
    startDate.setHours(selectedSlot.hour, 0, 0, 0);
    
    const endDate = new Date(startDate);
    endDate.setHours(startDate.getHours() + 1);

    try {
      await createEvent({
        title: eventData.title || "New Event",
        description: eventData.description,
        startTime: startDate.getTime(),
        endTime: endDate.getTime(),
        location: eventData.location,
        attendees: eventData.attendees || [],
        eventType: eventData.eventType || "meeting",
        color: eventData.color || eventTypeColors[eventData.eventType || "meeting"],
      });

      setShowEventForm(false);
      setSelectedSlot(null);
    } catch (error) {
      console.error('Failed to create event:', error);
    }
  };

  const getEventsForSlot = (dayIndex: number, hour: number) => {
    if (!events) return [];
    
    const slotStart = new Date(weekDays[dayIndex]);
    slotStart.setHours(hour, 0, 0, 0);
    
    const slotEnd = new Date(slotStart);
    slotEnd.setHours(hour + 1, 0, 0, 0);

    return events.filter(event => {
      const eventStart = new Date(event.startTime);
      const eventEnd = new Date(event.endTime);
      return eventStart < slotEnd && eventEnd > slotStart;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Calendar</h2>
              <p className="text-white/60 text-sm">
                {weekStart.toLocaleDateString()} - {weekEnd.toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <motion.button
            onClick={() => navigateWeek("prev")}
            className="glass-button p-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChevronLeft className="w-4 h-4" />
          </motion.button>
          
          <motion.button
            onClick={() => setCurrentWeek(new Date())}
            className="glass-button px-4 py-2 text-sm"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Today
          </motion.button>
          
          <motion.button
            onClick={() => navigateWeek("next")}
            className="glass-button p-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="glass-card p-6 overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Day Headers */}
          <div className="grid grid-cols-8 gap-px mb-4">
            <div className="p-4"></div> {/* Empty corner */}
            {weekDays.map((day, index) => (
              <div key={index} className="p-4 text-center">
                <div className="text-white/70 text-sm font-medium">
                  {day.toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div className={`text-lg font-bold mt-1 ${
                  day.toDateString() === new Date().toDateString() 
                    ? 'text-blue-400' 
                    : 'text-white'
                }`}>
                  {day.getDate()}
                </div>
              </div>
            ))}
          </div>

          {/* Time Slots */}
          <div className="space-y-px">
            {timeSlots.map((hour) => (
              <div key={hour} className="grid grid-cols-8 gap-px">
                {/* Time Label */}
                <div className="p-2 text-white/60 text-sm text-right">
                  {hour.toString().padStart(2, '0')}:00
                </div>
                
                {/* Day Slots */}
                {weekDays.map((day, dayIndex) => {
                  const slotEvents = getEventsForSlot(dayIndex, hour);
                  
                  return (
                    <motion.div
                      key={dayIndex}
                      className="relative h-12 bg-white/[0.02] border border-white/[0.05] cursor-pointer hover:bg-white/[0.05] transition-colors"
                      onClick={() => handleSlotClick(dayIndex, hour)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {/* Events */}
                      {slotEvents.map((event, eventIndex) => (
                        <motion.div
                          key={event._id}
                          className="absolute inset-1 rounded px-2 py-1 text-xs font-medium text-white overflow-hidden"
                          style={{ 
                            backgroundColor: event.color || eventTypeColors[event.eventType] || "#3B82F6",
                            zIndex: eventIndex + 1
                          }}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          whileHover={{ scale: 1.05 }}
                        >
                          <div className="truncate">{event.title}</div>
                          {event.location && (
                            <div className="truncate text-xs opacity-75">
                              {event.location}
                            </div>
                          )}
                        </motion.div>
                      ))}
                      
                      {/* Plus indicator for empty slots */}
                      {slotEvents.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <Plus className="w-4 h-4 text-white/40" />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Event Creation Form */}
      {showEventForm && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="glass-card p-6 w-full max-w-md mx-4"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            <h3 className="text-xl font-bold text-white mb-4">Create Event</h3>
            
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleCreateEvent({
                  title: formData.get('title') as string,
                  description: formData.get('description') as string,
                  location: formData.get('location') as string,
                  eventType: formData.get('eventType') as string,
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-white/70 text-sm mb-2">Title</label>
                <input
                  name="title"
                  type="text"
                  className="glass-input w-full"
                  placeholder="Event title"
                  required
                />
              </div>

              <div>
                <label className="block text-white/70 text-sm mb-2">Type</label>
                <select name="eventType" className="glass-input w-full">
                  {Object.keys(eventTypeColors).map(type => (
                    <option key={type} value={type} className="bg-gray-900">
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/70 text-sm mb-2">Description</label>
                <textarea
                  name="description"
                  className="glass-input w-full h-20"
                  placeholder="Event description"
                />
              </div>

              <div>
                <label className="block text-white/70 text-sm mb-2">Location</label>
                <input
                  name="location"
                  type="text"
                  className="glass-input w-full"
                  placeholder="Meeting location"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <motion.button
                  type="submit"
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Create Event
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => {
                    setShowEventForm(false);
                    setSelectedSlot(null);
                  }}
                  className="px-4 py-2 glass-button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}

      {/* Event Legend */}
      <div className="glass-card p-4">
        <h4 className="text-white font-medium mb-3">Event Types</h4>
        <div className="flex flex-wrap gap-3">
          {Object.entries(eventTypeColors).map(([type, color]) => (
            <div key={type} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-white/70 text-sm capitalize">{type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}