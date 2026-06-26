'use client';

import { Sidebar } from '@/components/sidebar';
import { useCalendar, useClassSchedule } from '../providers';
import { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
} from 'date-fns';

const DAY_NAME_MAP: { [key: string]: string } = {
  Monday: 'Monday',
  Tuesday: 'Tuesday',
  Wednesday: 'Wednesday',
  Thursday: 'Thursday',
  Friday: 'Friday',
};

export default function CalendarPage() {
  const { events, addEvent, deleteEvent, getEventsByDate, toggleRecurringOverride } = useCalendar();
  const { schedules } = useClassSchedule();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startTime: '09:00',
    endTime: '10:00',
    recurring: 'none' as 'none' | 'weekly' | 'daily',
    recurringDays: [new Date().getDay()],
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const weekStart = startOfWeek(monthStart);
  const weekEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const handleAddEvent = () => {
    if (formData.title.trim()) {
      const startDateTime = `${selectedDate}T${formData.startTime}:00`;
      const endDateTime = `${selectedDate}T${formData.endTime}:00`;

      addEvent({
        title: formData.title,
        description: formData.description,
        startTime: startDateTime,
        endTime: endDateTime,
        date: selectedDate,
        recurring: formData.recurring as any,
        recurringDays: formData.recurring !== 'none' ? formData.recurringDays : undefined,
        recurring_override: {},
      });

      setFormData({
        title: '',
        description: '',
        startTime: '09:00',
        endTime: '10:00',
        recurring: 'none',
        recurringDays: [new Date().getDay()],
      });
      setShowForm(false);
    }
  };

  const dayEvents = getEventsByDate(selectedDate);

  // Get class schedule events for a specific date
  const getClassEventsForDate = (date: Date) => {
    const dayName = format(date, 'EEEE') as any;
    return schedules.filter((schedule) => schedule.day === dayName);
  };

  const DayCell = ({ date }: { date: Date }) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const calendarEvents = getEventsByDate(dateStr);
    const classEvents = getClassEventsForDate(date);
    const allEvents = [...calendarEvents, ...classEvents];
    const isSelected = isSameDay(date, parseISO(selectedDate));
    const isCurrentMonth = isSameMonth(date, currentDate);

    return (
      <div
        onClick={() => setSelectedDate(dateStr)}
        className={`min-h-24 p-2 border border-border/50 cursor-pointer smooth-transition ${
          isSelected
            ? 'bg-primary/20 border-primary'
            : isCurrentMonth
              ? 'bg-card hover:bg-secondary/50'
              : 'bg-muted/30 text-muted-foreground'
        }`}
      >
        <p className={`text-sm font-semibold mb-1 ${isSelected ? 'text-primary' : ''}`}>
          {format(date, 'd')}
        </p>
        <div className="space-y-1">
          {calendarEvents.slice(0, 1).map((event) => (
            <div
              key={event.id}
              className="text-xs bg-primary/30 text-primary rounded px-1.5 py-0.5 truncate"
            >
              {event.title}
            </div>
          ))}
          {classEvents.slice(0, 1).map((schedule) => (
            <div
              key={schedule.id}
              className="text-xs bg-accent/40 text-accent rounded px-1.5 py-0.5 truncate font-semibold"
            >
              {schedule.subject}
            </div>
          ))}
          {allEvents.length > 2 && (
            <p className="text-xs text-muted-foreground">+{allEvents.length - 2} more</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Calendar</h1>
              <p className="text-muted-foreground">
                {format(currentDate, 'MMMM yyyy')} • {events.length} total events
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
            >
              <Plus size={20} />
              New Event
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Calendar View */}
            <div className="lg:col-span-2">
              <div className="bg-card card-shadow rounded-xl p-6 border border-border/50">
                {/* Month Navigation */}
                <div className="flex items-center justify-between mb-6">
                  <button
                    onClick={() => setCurrentDate(subMonths(currentDate, 1))}
                    className="p-2 hover:bg-secondary rounded-lg smooth-transition"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <h2 className="text-xl font-bold text-foreground">
                    {format(currentDate, 'MMMM yyyy')}
                  </h2>
                  <button
                    onClick={() => setCurrentDate(addMonths(currentDate, 1))}
                    className="p-2 hover:bg-secondary rounded-lg smooth-transition"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-0 mb-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="text-center font-semibold text-muted-foreground py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-0 border border-border rounded-lg overflow-hidden">
                  {days.map((date) => (
                    <DayCell key={format(date, 'yyyy-MM-dd')} date={date} />
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Add Event Form */}
              {showForm && (
                <div className="bg-card card-shadow rounded-xl p-6 border border-border/50 animate-fade-in">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-foreground">New Event</h3>
                    <button
                      onClick={() => setShowForm(false)}
                      className="p-1 hover:bg-secondary rounded text-muted-foreground"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Event title..."
                      value={formData.title}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, title: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    />

                    <textarea
                      placeholder="Description (optional)..."
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, description: e.target.value }))
                      }
                      rows={2}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm resize-none"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                          Start
                        </label>
                        <input
                          type="time"
                          value={formData.startTime}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, startTime: e.target.value }))
                          }
                          className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                          End
                        </label>
                        <input
                          type="time"
                          value={formData.endTime}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, endTime: e.target.value }))
                          }
                          className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        Repeat
                      </label>
                      <select
                        value={formData.recurring}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            recurring: e.target.value as any,
                          }))
                        }
                        className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                      >
                        <option value="none">None</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                      </select>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => setShowForm(false)}
                        className="flex-1 px-3 py-2 border border-border rounded-lg text-foreground hover:bg-secondary smooth-transition text-sm font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleAddEvent}
                        className="flex-1 px-3 py-2 bg-primary text-primary-foreground rounded-lg hover-lift text-sm font-medium"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Events for Selected Date */}
              <div className="bg-card card-shadow rounded-xl p-6 border border-border/50">
                <h3 className="font-bold text-foreground mb-4">
                  {format(parseISO(selectedDate), 'EEEE, MMM d')}
                </h3>

                <div className="space-y-2">
                  {dayEvents.length > 0 ? (
                    dayEvents.map((event) => (
                      <div
                        key={event.id}
                        className="p-3 bg-secondary/50 rounded-lg group hover:bg-secondary smooth-transition"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-foreground text-sm">{event.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {format(parseISO(event.startTime), 'h:mm a')} -{' '}
                              {format(parseISO(event.endTime), 'h:mm a')}
                            </p>
                            {event.recurring && event.recurring !== 'none' && (
                              <p className="text-xs text-primary mt-1">
                                Repeats {event.recurring}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => deleteEvent(event.id)}
                            className="opacity-0 group-hover:opacity-100 smooth-transition p-1 hover:bg-red-100 rounded text-red-500"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-sm py-4">No events scheduled</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
