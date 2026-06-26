'use client';

import { Sidebar } from '@/components/sidebar';
import { useFiles } from '../providers';
import { useState } from 'react';
import { Plus, Folder, File, Trash2, FolderOpen, ChevronRight } from 'lucide-react';

export default function MaterialsPage() {
  const { files, addFile, deleteFile, getFilesByParent } = useFiles();
  const [currentParent, setCurrentParent] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'file' as 'file' | 'folder',
  });

  const [breadcrumb, setBreadcrumb] = useState<Array<{ id: string | null; name: string }>>([
    { id: null, name: 'Materials' },
  ]);

  const currentFiles = getFilesByParent(currentParent);
  const folders = currentFiles.filter((f) => f.type === 'folder');
  const items = currentFiles.filter((f) => f.type === 'file');

  const handleAddItem = () => {
    if (formData.name.trim()) {
      addFile({
        name: formData.name,
        type: formData.type,
        parentId: currentParent,
      });

      setFormData({ name: '', type: 'file' });
      setShowForm(false);
    }
  };

  const handleOpenFolder = (folderId: string, folderName: string) => {
    setCurrentParent(folderId);
    setBreadcrumb((prev) => [...prev, { id: folderId, name: folderName }]);
  };

  const handleNavigate = (id: string | null, index: number) => {
    setCurrentParent(id);
    setBreadcrumb((prev) => prev.slice(0, index + 1));
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Learning Materials</h1>
              <p className="text-muted-foreground">
                Organize your PDFs, images, and study materials
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
            >
              <Plus size={20} />
              New
            </button>
          </div>

          {/* Breadcrumb */}
          <div className="mb-6 flex items-center gap-2 text-sm">
            {breadcrumb.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <button
                  onClick={() => handleNavigate(item.id, index)}
                  className="text-primary hover:text-primary/80 smooth-transition"
                >
                  {item.name}
                </button>
                {index < breadcrumb.length - 1 && (
                  <ChevronRight size={16} className="text-muted-foreground" />
                )}
              </div>
            ))}
          </div>

          {/* Add Item Form */}
          {showForm && (
            <div className="mb-8 bg-card card-shadow rounded-xl p-6 border border-border/50 animate-fade-in">
              <h3 className="font-bold text-foreground mb-4">Add Item</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Item name..."
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />

                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Type
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setFormData((prev) => ({ ...prev, type: 'folder' }))}
                      className={`p-4 rounded-lg border-2 smooth-transition flex items-center justify-center gap-2 ${
                        formData.type === 'folder'
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary'
                      }`}
                    >
                      <Folder size={20} />
                      <span className="font-medium">Folder</span>
                    </button>
                    <button
                      onClick={() => setFormData((prev) => ({ ...prev, type: 'file' }))}
                      className={`p-4 rounded-lg border-2 smooth-transition flex items-center justify-center gap-2 ${
                        formData.type === 'file'
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary'
                      }`}
                    >
                      <File size={20} />
                      <span className="font-medium">File</span>
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    onClick={() => {
                      setShowForm(false);
                      setFormData({ name: '', type: 'file' });
                    }}
                    className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-secondary smooth-transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddItem}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover-lift font-medium"
                  >
                    Create
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Folders */}
          {folders.length > 0 && (
            <div className="mb-8">
              <h3 className="font-bold text-foreground mb-4">Folders</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {folders.map((folder) => (
                  <div
                    key={folder.id}
                    onClick={() => handleOpenFolder(folder.id, folder.name)}
                    className="bg-card card-shadow rounded-xl p-6 border border-border/50 cursor-pointer hover-lift group flex items-start justify-between"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="p-3 bg-primary/20 rounded-lg">
                        <FolderOpen className="text-primary" size={24} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{folder.name}</p>
                        <p className="text-xs text-muted-foreground">Folder</p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteFile(folder.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 smooth-transition p-2 hover:bg-red-100 rounded text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Files */}
          {items.length > 0 && (
            <div>
              <h3 className="font-bold text-foreground mb-4">Files</h3>
              <div className="space-y-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-card card-shadow rounded-lg p-4 border border-border/50 hover:shadow-md smooth-transition flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <File className="text-primary flex-shrink-0" size={20} />
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteFile(item.id)}
                      className="opacity-0 group-hover:opacity-100 smooth-transition p-2 hover:bg-red-100 rounded text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentFiles.length === 0 && !showForm && (
            <div className="bg-card card-shadow rounded-xl p-12 border border-border/50 text-center">
              <FolderOpen className="mx-auto mb-4 text-muted-foreground" size={48} />
              <p className="text-muted-foreground mb-2">This folder is empty</p>
              <p className="text-sm text-muted-foreground">
                Create a new folder or file to get started
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
