'use client';

import { Sidebar } from '@/components/sidebar';
import { useHistory } from '../providers';
import { RotateCcw, Trash2, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function HistoryPage() {
  const { history, clearHistory, undo } = useHistory();

  const actionDescriptions: Record<string, string> = {
    'task_created': '📝 Task created',
    'task_updated': '✏️ Task updated',
    'task_deleted': '🗑️ Task deleted',
    'event_created': '📅 Event created',
    'event_updated': '✏️ Event updated',
    'event_deleted': '🗑️ Event deleted',
    'note_created': '📄 Note created',
    'note_updated': '✏️ Note updated',
    'note_deleted': '🗑️ Note deleted',
    'file_created': '📁 File created',
    'file_deleted': '🗑️ File deleted',
    'profile_updated': '👤 Profile updated',
  };

  const getActionDescription = (action: string): string => {
    return actionDescriptions[action] || action;
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8 max-w-3xl">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Activity History</h1>
              <p className="text-muted-foreground">
                Track all changes and actions across your workspace
              </p>
            </div>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-foreground hover:bg-red-50 hover:text-red-500 smooth-transition font-medium"
              >
                <Trash2 size={18} />
                Clear History
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-card card-shadow rounded-xl p-6 border border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Actions</p>
                  <p className="text-3xl font-bold text-primary mt-2">{history.length}</p>
                </div>
                <Clock className="text-primary/30" size={40} />
              </div>
            </div>

            <div className="bg-card card-shadow rounded-xl p-6 border border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Can Undo</p>
                  <p className="text-3xl font-bold text-primary mt-2">{history.length > 0 ? '✓' : '✗'}</p>
                </div>
                <RotateCcw className="text-primary/30" size={40} />
              </div>
            </div>

            <div className="bg-card card-shadow rounded-xl p-6 border border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Latest Action</p>
                  <p className="text-lg font-semibold text-primary mt-2">
                    {history.length > 0
                      ? format(parseISO(history[0].timestamp), 'h:mm a')
                      : 'None'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          {history.length > 0 ? (
            <div className="bg-card card-shadow rounded-xl p-6 border border-border/50">
              <div className="space-y-4">
                {history.map((entry, index) => (
                  <div
                    key={entry.id}
                    className={`flex gap-4 pb-4 ${
                      index !== history.length - 1 ? 'border-b border-border' : ''
                    }`}
                  >
                    {/* Timeline indicator */}
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary">
                        <Clock size={16} className="text-primary" />
                      </div>
                      {index !== history.length - 1 && (
                        <div className="w-0.5 h-8 bg-border my-2" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 pt-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-foreground">
                            {getActionDescription(entry.action)}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {format(parseISO(entry.timestamp), 'MMM d, yyyy • h:mm a')}
                          </p>

                          {entry.data && Object.keys(entry.data).length > 0 && (
                            <details className="mt-3 cursor-pointer">
                              <summary className="text-xs font-medium text-primary hover:text-primary/80">
                                View Details
                              </summary>
                              <div className="mt-2 p-3 bg-secondary/50 rounded-lg text-xs text-foreground font-mono overflow-auto max-h-32">
                                <pre>{JSON.stringify(entry.data, null, 2)}</pre>
                              </div>
                            </details>
                          )}
                        </div>

                        {index === 0 && (
                          <button
                            onClick={undo}
                            className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-lg hover-lift text-sm font-medium flex-shrink-0"
                          >
                            <RotateCcw size={16} />
                            Undo
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-card card-shadow rounded-xl p-12 border border-border/50 text-center">
              <Clock className="mx-auto mb-4 text-muted-foreground" size={48} />
              <p className="text-muted-foreground mb-2">No history yet</p>
              <p className="text-sm text-muted-foreground">
                Actions you take will appear here
              </p>
            </div>
          )}

          {/* Info Box */}
          <div className="mt-8 bg-primary/10 border border-primary/30 rounded-xl p-6">
            <h3 className="font-semibold text-foreground mb-2">About History</h3>
            <p className="text-sm text-foreground/80">
              Your activity history is stored locally and automatically saved. We keep track of the last 50 actions you perform. Click "Undo" on the most recent action to revert it.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
