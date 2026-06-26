'use client';

import { Sidebar } from '@/components/sidebar';
import { useClassSchedule, useCalendar } from '../providers';
import { useState } from 'react';
import { Plus, Edit2, Trash2, X, ChevronDown } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
const DAY_COLORS = {
  Monday: 'bg-blue-100 text-blue-900 border-blue-300',
  Tuesday: 'bg-purple-100 text-purple-900 border-purple-300',
  Wednesday: 'bg-pink-100 text-pink-900 border-pink-300',
  Thursday: 'bg-orange-100 text-orange-900 border-orange-300',
  Friday: 'bg-green-100 text-green-900 border-green-300',
};

const DAY_COLORS_DARK = {
  Monday: 'dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-500',
  Tuesday: 'dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-500',
  Wednesday: 'dark:bg-pink-900/30 dark:text-pink-300 dark:border-pink-500',
  Thursday: 'dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-500',
  Friday: 'dark:bg-green-900/30 dark:text-green-300 dark:border-green-500',
};

export default function SchedulePage() {
  const { schedules, addSchedule, updateSchedule, deleteSchedule } = useClassSchedule();
  const { addEvent } = useCalendar();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    subject: '',
    day: 'Monday' as const,
    startTime: '09:00',
    endTime: '10:30',
    room: '',
    instructor: '',
    notes: '',
  });

  // Sort schedules by day and time
  const sortedSchedules = [...schedules].sort((a, b) => {
    const dayOrder = DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
    if (dayOrder !== 0) return dayOrder;
    return a.startTime.localeCompare(b.startTime);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.subject || !formData.room) {
      alert('Please fill in subject and room');
      return;
    }

    if (editingId) {
      updateSchedule(editingId, formData);
    } else {
      addSchedule(formData);
      // Also add to calendar as recurring event
      addEvent({
        title: formData.subject,
        date: new Date(),
        time: `${formData.startTime} - ${formData.endTime}`,
        isRecurring: true,
        recurringPattern: formData.day,
        location: formData.room,
        description: formData.instructor ? `Instructor: ${formData.instructor}` : formData.notes,
      });
    }

    setFormData({
      subject: '',
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:30',
      room: '',
      instructor: '',
      notes: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (schedule: any) => {
    setFormData(schedule);
    setEditingId(schedule.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this class?')) {
      deleteSchedule(id);
    }
  };

  const handleCancel = () => {
    setFormData({
      subject: '',
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:30',
      room: '',
      instructor: '',
      notes: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-6 md:p-10 max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">Class Schedule</h1>
            <p className="text-muted-foreground">Your weekly class timetable - synced with calendar</p>
          </div>

          {/* Add Class Button */}
          <button
            onClick={() => setShowForm(true)}
            className="mb-8 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover-lift font-medium flex items-center gap-2"
          >
            <Plus size={20} />
            Add Class
          </button>

          {/* Vertical Timeline */}
          {sortedSchedules.length > 0 ? (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-accent to-primary opacity-30"></div>

              {/* Timeline items */}
              <div className="space-y-4">
                {sortedSchedules.map((schedule, index) => (
                  <div
                    key={schedule.id}
                    className="relative animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {/* Timeline dot */}
                    <div className="absolute left-0 w-16 h-16 flex items-center justify-center">
                      <div className="w-4 h-4 bg-primary rounded-full border-4 border-background shadow-md"></div>
                    </div>

                    {/* Card */}
                    <div
                      className={`ml-24 bg-card rounded-xl border border-border/50 overflow-hidden card-shadow hover:shadow-lg smooth-transition cursor-pointer ${
                        expandedId === schedule.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setExpandedId(expandedId === schedule.id ? null : schedule.id)}
                    >
                      {/* Header */}
                      <div className="p-4 flex items-start justify-between bg-secondary/30 border-b border-border/30">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span
                              className={`px-3 py-1 text-xs font-bold rounded-full border-2 ${
                                DAY_COLORS[schedule.day as keyof typeof DAY_COLORS]
                              } ${DAY_COLORS_DARK[schedule.day as keyof typeof DAY_COLORS_DARK]}`}
                            >
                              {schedule.day}
                            </span>
                            <span className="font-mono text-sm font-semibold text-primary">
                              {schedule.startTime} - {schedule.endTime}
                            </span>
                          </div>
                          <h3 className="text-xl font-bold text-foreground">{schedule.subject}</h3>
                        </div>
                        <ChevronDown
                          size={20}
                          className={`text-muted-foreground smooth-transition ${
                            expandedId === schedule.id ? 'transform rotate-180' : ''
                          }`}
                        />
                      </div>

                      {/* Details - Expandable */}
                      {expandedId === schedule.id && (
                        <div className="p-4 space-y-3 bg-background/50 animate-slide-in">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-3 bg-secondary/40 rounded-lg">
                              <p className="text-xs text-muted-foreground font-medium uppercase">Room</p>
                              <p className="text-foreground font-semibold">{schedule.room}</p>
                            </div>
                            {schedule.instructor && (
                              <div className="p-3 bg-secondary/40 rounded-lg">
                                <p className="text-xs text-muted-foreground font-medium uppercase">Instructor</p>
                                <p className="text-foreground font-semibold">{schedule.instructor}</p>
                              </div>
                            )}
                          </div>

                          {schedule.notes && (
                            <div className="p-3 bg-accent/10 rounded-lg border border-accent/20">
                              <p className="text-xs text-muted-foreground font-medium uppercase mb-1">Notes</p>
                              <p className="text-foreground text-sm">{schedule.notes}</p>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex gap-2 justify-end pt-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEdit(schedule);
                              }}
                              className="px-3 py-2 text-sm bg-primary/20 text-primary rounded-lg hover:bg-primary/30 smooth-transition font-medium flex items-center gap-1"
                            >
                              <Edit2 size={14} />
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(schedule.id);
                              }}
                              className="px-3 py-2 text-sm bg-destructive/20 text-destructive rounded-lg hover:bg-destructive/30 smooth-transition font-medium flex items-center gap-1"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg mb-4">No classes scheduled yet</p>
              <button
                onClick={() => setShowForm(true)}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover-lift font-medium inline-flex items-center gap-2"
              >
                <Plus size={20} />
                Add Your First Class
              </button>
            </div>
          )}

          {/* Add/Edit Class Modal */}
          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
              <div className="bg-card rounded-xl p-8 max-w-2xl w-full card-shadow border border-border/50 animate-fade-in">
                <h2 className="text-2xl font-bold text-foreground mb-6">
                  {editingId ? 'Edit Class' : 'Add New Class'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Subject */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Subject *</label>
                      <input
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="e.g., Mathematics"
                        className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    {/* Day */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Day *</label>
                      <select
                        value={formData.day}
                        onChange={(e) => setFormData({ ...formData, day: e.target.value as any })}
                        className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        {DAYS.map((day) => (
                          <option key={day} value={day}>
                            {day}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Start Time */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Start Time *</label>
                      <input
                        type="time"
                        value={formData.startTime}
                        onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                        className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    {/* End Time */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">End Time *</label>
                      <input
                        type="time"
                        value={formData.endTime}
                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                        className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    {/* Room */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Room *</label>
                      <input
                        type="text"
                        value={formData.room}
                        onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                        placeholder="e.g., Room 101"
                        className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    {/* Instructor */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Instructor</label>
                      <input
                        type="text"
                        value={formData.instructor}
                        onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                        placeholder="e.g., Prof. Smith"
                        className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Notes</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Any additional notes..."
                      rows={3}
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 justify-end pt-4">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="px-6 py-2 border border-border rounded-lg text-foreground hover:bg-secondary smooth-transition flex items-center gap-2"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
                    >
                      {editingId ? 'Update' : 'Add'} Class
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
