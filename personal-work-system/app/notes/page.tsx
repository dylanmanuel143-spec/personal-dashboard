'use client';

import { Sidebar } from '@/components/sidebar';
import { useNotes } from '../providers';
import { useState } from 'react';
import { Plus, Trash2, ArrowLeft, Save, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function NotesPage() {
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
  });

  const handleAddNote = () => {
    if (formData.title.trim() || formData.content.trim()) {
      addNote({
        title: formData.title || 'Untitled Note',
        content: formData.content,
      });

      setFormData({ title: '', content: '' });
      setShowForm(false);
    }
  };

  const handleSaveEdit = () => {
    if (editingNote) {
      updateNote(editingNote.id, {
        title: formData.title,
        content: formData.content,
      });
      setEditingNote(null);
      setFormData({ title: '', content: '' });
    }
  };

  const handleEditClick = (note: any) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      content: note.content,
    });
    setSelectedNote(null);
  };

  const handleCancel = () => {
    setEditingNote(null);
    setFormData({ title: '', content: '' });
  };

  const selectedNoteData = notes.find((n) => n.id === selectedNote);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Notes</h1>
              <p className="text-muted-foreground">
                {notes.length} notes • Write and organize your thoughts
              </p>
            </div>
            {!editingNote && !showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
              >
                <Plus size={20} />
                New Note
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Notes List */}
            {!editingNote && (
              <div className="lg:col-span-1">
                <div className="bg-card card-shadow rounded-xl p-6 border border-border/50 h-fit sticky top-6">
                  <h2 className="font-bold text-foreground mb-4">Your Notes</h2>
                  <div className="space-y-2 max-h-96 overflow-auto">
                    {notes.length > 0 ? (
                      notes.map((note) => (
                        <div
                          key={note.id}
                          onClick={() => setSelectedNote(note.id)}
                          className={`p-3 rounded-lg cursor-pointer smooth-transition group flex items-start justify-between gap-2 ${
                            selectedNote === note.id
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary hover:bg-secondary/80 text-foreground'
                          }`}
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{note.title}</p>
                            <p className="text-xs opacity-70 truncate">{note.content.slice(0, 40)}</p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNote(note.id);
                              if (selectedNote === note.id) {
                                setSelectedNote(null);
                              }
                            }}
                            className="opacity-0 group-hover:opacity-100 smooth-transition flex-shrink-0"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-sm py-4">No notes yet</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Editor / Viewer */}
            <div className={editingNote ? 'lg:col-span-3' : 'lg:col-span-2'}>
              {editingNote ? (
                <div className="bg-card card-shadow rounded-xl p-6 border border-border/50 animate-fade-in">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-bold text-foreground">Edit Note</h2>
                    <button
                      onClick={handleCancel}
                      className="p-1 hover:bg-secondary rounded text-muted-foreground"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Note title..."
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-lg font-semibold"
                    />

                    <textarea
                      value={formData.content}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, content: e.target.value }))
                      }
                      placeholder="Start typing..."
                      rows={12}
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none font-mono"
                    />

                    <div className="flex gap-3 justify-end">
                      <button
                        onClick={handleCancel}
                        className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-secondary smooth-transition"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveEdit}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
                      >
                        <Save size={18} />
                        Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              ) : showForm ? (
                <div className="bg-card card-shadow rounded-xl p-6 border border-border/50 animate-fade-in">
                  <h2 className="font-bold text-foreground mb-6">Create New Note</h2>

                  <div className="space-y-4">
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Note title..."
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-lg font-semibold"
                    />

                    <textarea
                      value={formData.content}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, content: e.target.value }))
                      }
                      placeholder="Start typing..."
                      rows={12}
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none font-mono"
                    />

                    <div className="flex gap-3 justify-end">
                      <button
                        onClick={() => setShowForm(false)}
                        className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-secondary smooth-transition"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleAddNote}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
                      >
                        Create Note
                      </button>
                    </div>
                  </div>
                </div>
              ) : selectedNoteData ? (
                <div className="bg-card card-shadow rounded-xl p-6 border border-border/50 animate-fade-in">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-foreground mb-2">
                        {selectedNoteData.title}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Created {format(parseISO(selectedNoteData.createdAt), 'MMM d, yyyy • h:mm a')}
                      </p>
                      {selectedNoteData.updatedAt !== selectedNoteData.createdAt && (
                        <p className="text-sm text-muted-foreground">
                          Updated {format(parseISO(selectedNoteData.updatedAt), 'MMM d, yyyy • h:mm a')}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleEditClick(selectedNoteData)}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium text-sm"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="prose prose-sm max-w-none">
                    <div className="bg-secondary/50 p-6 rounded-lg min-h-48 whitespace-pre-wrap text-foreground font-mono text-sm leading-relaxed">
                      {selectedNoteData.content}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-card card-shadow rounded-xl p-12 border border-border/50 text-center">
                  <p className="text-muted-foreground mb-4">No note selected</p>
                  <p className="text-sm text-muted-foreground">
                    Create a new note or select one from the list to get started
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
