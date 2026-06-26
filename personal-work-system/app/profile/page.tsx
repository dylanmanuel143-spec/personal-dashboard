'use client';

import { Sidebar } from '@/components/sidebar';
import { useApp } from '../providers';
import { useState } from 'react';
import { Save, X, Plus, Eye, EyeOff, Trash2 } from 'lucide-react';

export default function ProfilePage() {
  const { userProfile, updateUserProfile, addCredential, updateCredential, deleteCredential } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(userProfile);
  const [saved, setSaved] = useState(false);
  const [showCredentialForm, setShowCredentialForm] = useState(false);
  const [editingCredentialId, setEditingCredentialId] = useState<string | null>(null);
  const [credentialForm, setCredentialForm] = useState({
    title: '',
    username: '',
    password: '',
    website: '',
    notes: '',
  });
  const [showPasswords, setShowPasswords] = useState<{ [key: string]: boolean }>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    updateUserProfile(formData);
    setIsEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleCancel = () => {
    setFormData(userProfile);
    setIsEditing(false);
  };

  const handleCredentialChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setCredentialForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddCredential = () => {
    if (!credentialForm.title || !credentialForm.username || !credentialForm.password) {
      alert('Please fill in title, username, and password');
      return;
    }

    if (editingCredentialId) {
      updateCredential(editingCredentialId, credentialForm);
      setEditingCredentialId(null);
    } else {
      addCredential(credentialForm);
    }

    setCredentialForm({
      title: '',
      username: '',
      password: '',
      website: '',
      notes: '',
    });
    setShowCredentialForm(false);
  };

  const handleEditCredential = (credential: any) => {
    setCredentialForm(credential);
    setEditingCredentialId(credential.id);
    setShowCredentialForm(true);
  };

  const handleDeleteCredential = (id: string) => {
    if (confirm('Are you sure you want to delete this credential?')) {
      deleteCredential(id);
    }
  };

  const handleCancelCredential = () => {
    setCredentialForm({
      title: '',
      username: '',
      password: '',
      website: '',
      notes: '',
    });
    setEditingCredentialId(null);
    setShowCredentialForm(false);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8 max-w-2xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Profile</h1>
            <p className="text-muted-foreground">Manage your personal information</p>
          </div>

          {/* Success Message */}
          {saved && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 animate-fade-in">
              Profile updated successfully! ✓
            </div>
          )}

          {/* Profile Card */}
          <div className="bg-card card-shadow rounded-xl p-8 border border-border/50">
            {!isEditing ? (
              <>
                {/* View Mode */}
                <div className="mb-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-6">
                      <div className="text-6xl">{formData.avatar}</div>
                      <div>
                        <h2 className="text-2xl font-bold text-foreground">{formData.name}</h2>
                        <p className="text-muted-foreground">{formData.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
                    >
                      Edit Profile
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Bio */}
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">
                        Bio
                      </label>
                      <p className="text-foreground bg-secondary/50 p-4 rounded-lg">
                        {formData.bio || 'No bio added yet'}
                      </p>
                    </div>

                    {/* Join Date */}
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">
                        Member Since
                      </label>
                      <p className="text-foreground bg-secondary/50 p-4 rounded-lg">
                        {new Date(formData.joinDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Credentials Section */}
                <div className="border-t border-border pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-foreground">Stored Credentials</h3>
                    <button
                      onClick={() => {
                        setShowCredentialForm(true);
                        setCredentialForm({
                          title: '',
                          username: '',
                          password: '',
                          website: '',
                          notes: '',
                        });
                        setEditingCredentialId(null);
                      }}
                      className="px-3 py-1 bg-primary text-primary-foreground rounded-lg hover-lift text-sm font-medium flex items-center gap-2"
                    >
                      <Plus size={16} />
                      Add Credential
                    </button>
                  </div>

                  {userProfile.credentials && userProfile.credentials.length > 0 ? (
                    <div className="space-y-3">
                      {userProfile.credentials.map((cred) => (
                        <div
                          key={cred.id}
                          className="p-4 bg-secondary/50 rounded-lg border border-border/50 hover:border-primary/30 smooth-transition"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h4 className="font-semibold text-foreground">{cred.title}</h4>
                              {cred.website && (
                                <p className="text-sm text-muted-foreground">{cred.website}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEditCredential(cred)}
                                className="px-2 py-1 text-sm bg-primary/20 text-primary rounded hover:bg-primary/30 smooth-transition"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteCredential(cred.id)}
                                className="p-1 text-destructive hover:bg-destructive/10 rounded smooth-transition"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </div>
                          <div className="text-sm space-y-1">
                            <p>
                              <span className="text-muted-foreground">Username:</span>{' '}
                              <span className="font-mono text-foreground">{cred.username}</span>
                            </p>
                            <p>
                              <span className="text-muted-foreground">Password:</span>{' '}
                              <span className="font-mono text-foreground">
                                {showPasswords[cred.id] ? cred.password : '••••••••'}
                              </span>
                              <button
                                onClick={() =>
                                  setShowPasswords((prev) => ({
                                    ...prev,
                                    [cred.id]: !prev[cred.id],
                                  }))
                                }
                                className="ml-2 inline-flex items-center text-primary hover:text-primary/80"
                              >
                                {showPasswords[cred.id] ? (
                                  <EyeOff size={14} />
                                ) : (
                                  <Eye size={14} />
                                )}
                              </button>
                            </p>
                            {cred.notes && (
                              <p>
                                <span className="text-muted-foreground">Notes:</span>{' '}
                                <span className="text-foreground">{cred.notes}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      No credentials saved yet. Add one to get started.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Edit Mode */}
                <div className="space-y-6">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Bio
                    </label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      rows={4}
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                      placeholder="Tell us about yourself..."
                    />
                  </div>

                  {/* Avatar */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Avatar Emoji
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        name="avatar"
                        value={formData.avatar}
                        onChange={handleChange}
                        maxLength={2}
                        className="flex-1 px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <div className="text-4xl flex items-center">{formData.avatar}</div>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 justify-end pt-4">
                    <button
                      onClick={handleCancel}
                      className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-secondary smooth-transition flex items-center gap-2"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium flex items-center gap-2"
                    >
                      <Save size={18} />
                      Save Changes
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Credential Form Modal */}
          {showCredentialForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
              <div className="bg-card rounded-xl p-8 max-w-md w-full card-shadow border border-border/50 animate-fade-in">
                <h2 className="text-2xl font-bold text-foreground mb-6">
                  {editingCredentialId ? 'Edit Credential' : 'Add New Credential'}
                </h2>

                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={credentialForm.title}
                      onChange={handleCredentialChange}
                      placeholder="e.g., Gmail, GitHub"
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {/* Website */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Website / URL
                    </label>
                    <input
                      type="url"
                      name="website"
                      value={credentialForm.website}
                      onChange={handleCredentialChange}
                      placeholder="https://example.com"
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {/* Username */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Username / Email *
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={credentialForm.username}
                      onChange={handleCredentialChange}
                      placeholder="your username"
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Password *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={credentialForm.password}
                      onChange={handleCredentialChange}
                      placeholder="••••••••"
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Notes
                    </label>
                    <textarea
                      name="notes"
                      value={credentialForm.notes}
                      onChange={handleCredentialChange}
                      placeholder="Any additional notes..."
                      rows={3}
                      className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 justify-end pt-4">
                    <button
                      onClick={handleCancelCredential}
                      className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-secondary smooth-transition flex items-center gap-2"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                    <button
                      onClick={handleAddCredential}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium flex items-center gap-2"
                    >
                      <Save size={18} />
                      {editingCredentialId ? 'Update' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
