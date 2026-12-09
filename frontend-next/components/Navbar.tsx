'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Tractor,
  PlusCircle,
  Sparkles,
  LogOut,
  User as UserIcon,
  LayoutDashboard,
} from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUserName(parsed.name || 'User');
      } catch {
        setUserName(null);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUserName(null);
    router.push('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-gray-950/90 backdrop-blur-md border-b border-gray-800 px-4 sm:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 text-xl font-bold text-white">
          <div className="p-2 bg-green-600 rounded-lg">
            <Tractor className="w-5 h-5 text-white" />
          </div>
          <span>
            Agri<span className="text-green-400">Rent</span>
            <span className="ml-1.5 text-xs font-semibold px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/30">
              AI
            </span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/ai-advisor"
            className="flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Advisor</span>
          </Link>

          <Link
            href="/add-equipment"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-200 hover:text-white bg-gray-900 hover:bg-gray-800 border border-gray-700 px-3 py-1.5 rounded-lg transition"
          >
            <PlusCircle className="w-4 h-4 text-green-400" />
            <span className="hidden sm:inline">List Machine</span>
          </Link>

          {userName ? (
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 text-sm font-medium text-gray-200 hover:text-white bg-gray-900 hover:bg-gray-800 border border-gray-700 px-3 py-1.5 rounded-lg transition"
              >
                <LayoutDashboard className="w-4 h-4 text-green-400" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>

              <span className="hidden md:flex items-center gap-1.5 text-sm text-gray-300">
                <UserIcon className="w-4 h-4 text-green-400" />
                {userName}
              </span>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300 px-2.5 py-1.5 rounded-lg hover:bg-red-500/10 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-sm font-semibold bg-green-600 hover:bg-green-500 text-white px-4 py-1.5 rounded-lg transition"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}