'use client';

import { Sidebar } from '@/components/sidebar';
import { useApp, useTasks, useCalendar } from './providers';
import { format, parseISO } from 'date-fns';
import { CheckCircle2, Clock, TrendingUp, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const { userProfile } = useApp();
  const { tasks, getTasksByStatus } = useTasks();
  const { events } = useCalendar();

  const completedTasks = getTasksByStatus('completed').length;
  const inProgressTasks = getTasksByStatus('in-progress').length;
  const todoTasks = getTasksByStatus('todo').length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayEvents = events.filter((e) => {
    if (e.date === today) {
      if (e.recurring_override && e.recurring_override[today]) {
        return false;
      }
      return true;
    }
    if (e.recurring && e.recurringDays) {
      const eventDate = parseISO(e.date);
      const checkDate = parseISO(today);
      const dayOfWeek = checkDate.getDay();
      if (e.recurringDays.includes(dayOfWeek) && eventDate <= checkDate) {
        if (e.recurring_override && e.recurring_override[today]) {
          return false;
        }
        return true;
      }
    }
    return false;
  });

  const upcomingTasks = getTasksByStatus('todo').slice(0, 5);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8">
          {/* Header */}
          <div className="mb-8 animate-fade-in">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Welcome back, {userProfile.name.split(' ')[0]} 👋
            </h1>
            <p className="text-muted-foreground">
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* Total Tasks */}
            <div className="bg-card card-shadow rounded-xl p-6 smooth-transition hover:shadow-lg border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Total Tasks</h3>
                <div className="p-3 bg-primary/20 rounded-lg">
                  <CheckCircle2 className="text-primary" size={24} />
                </div>
              </div>
              <p className="text-3xl font-bold text-primary">{totalTasks}</p>
              <p className="text-xs text-muted-foreground mt-2">Across all statuses</p>
            </div>

            {/* In Progress */}
            <div className="bg-card card-shadow rounded-xl p-6 smooth-transition hover:shadow-lg border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">In Progress</h3>
                <div className="p-3 bg-muted/20 rounded-lg">
                  <Clock className="text-muted" size={24} />
                </div>
              </div>
              <p className="text-3xl font-bold text-muted">{inProgressTasks}</p>
              <p className="text-xs text-muted-foreground mt-2">Active tasks</p>
            </div>

            {/* Completion Rate */}
            <div className="bg-card card-shadow rounded-xl p-6 smooth-transition hover:shadow-lg border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Completion</h3>
                <div className="p-3 bg-accent/20 rounded-lg">
                  <TrendingUp className="text-accent" size={24} />
                </div>
              </div>
              <p className="text-3xl font-bold text-accent">{completionRate}%</p>
              <p className="text-xs text-muted-foreground mt-2">{completedTasks} completed</p>
            </div>

            {/* Today's Events */}
            <div className="bg-card card-shadow rounded-xl p-6 smooth-transition hover:shadow-lg border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Today</h3>
                <div className="p-3 bg-primary/20 rounded-lg">
                  <Calendar className="text-primary" size={24} />
                </div>
              </div>
              <p className="text-3xl font-bold text-primary">{todayEvents.length}</p>
              <p className="text-xs text-muted-foreground mt-2">Events scheduled</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upcoming Tasks */}
            <div className="bg-card card-shadow rounded-xl p-6 border border-border/50 animate-slide-in">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foreground">Upcoming Tasks</h2>
                <Link
                  href="/tasks"
                  className="text-primary hover:text-primary/80 text-sm font-medium smooth-transition"
                >
                  View All →
                </Link>
              </div>
              <div className="space-y-3">
                {upcomingTasks.length > 0 ? (
                  upcomingTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg hover:bg-secondary smooth-transition"
                    >
                      <div
                        className={`w-2 h-2 rounded-full mt-2 ${
                          task.priority === 'high'
                            ? 'bg-red-500'
                            : task.priority === 'medium'
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{task.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Due: {format(parseISO(task.dueDate), 'MMM d')}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-sm py-4">No tasks yet. Create one to get started!</p>
                )}
              </div>
            </div>

            {/* Today's Schedule */}
            <div className="bg-card card-shadow rounded-xl p-6 border border-border/50 animate-slide-in">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foreground">Today's Schedule</h2>
                <Link
                  href="/calendar"
                  className="text-primary hover:text-primary/80 text-sm font-medium smooth-transition"
                >
                  View Calendar →
                </Link>
              </div>
              <div className="space-y-3">
                {todayEvents.length > 0 ? (
                  todayEvents.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg hover:bg-secondary smooth-transition"
                    >
                      <div className="w-2 h-2 rounded-full mt-2 bg-primary" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{event.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(parseISO(event.startTime), 'h:mm a')} -{' '}
                          {format(parseISO(event.endTime), 'h:mm a')}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-sm py-4">No events scheduled for today</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
