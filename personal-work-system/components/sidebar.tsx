'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  User,
  CheckSquare,
  Calendar,
  BookOpen,
  FileText,
  Clock,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react';
import { useState } from 'react';

export function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/profile', icon: User, label: 'Profile' },
    { href: '/tasks', icon: CheckSquare, label: 'Tasks' },
    { href: '/calendar', icon: Calendar, label: 'Calendar' },
    { href: '/schedule', icon: GraduationCap, label: 'Class Schedule' },
    { href: '/materials', icon: BookOpen, label: 'Materials' },
    { href: '/notes', icon: FileText, label: 'Notes' },
    { href: '/history', icon: Clock, label: 'History' },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-40 md:hidden p-2 rounded-lg bg-primary hover-lift"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <nav
        className={`fixed left-0 top-0 h-screen w-64 bg-card border-r border-border transform transition-transform duration-300 z-30 md:z-0 md:relative md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:w-64 flex flex-col pt-6 px-4 gap-8`}
      >
        {/* Logo */}
        <div className="px-2 mb-4">
          <h1 className="text-2xl font-bold text-primary">✨ WorkFlow</h1>
          <p className="text-xs text-muted-foreground mt-1">Organize Everything</p>
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col gap-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg smooth-transition ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-foreground hover:bg-secondary'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-2 py-4 border-t border-border text-xs text-muted-foreground">
          <p>Built with ✨</p>
        </div>
      </nav>
    </>
  );
}
