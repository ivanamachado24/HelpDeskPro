'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowRightOnRectangleIcon,
  UserIcon,
  RectangleStackIcon,
  Squares2X2Icon
} from '@heroicons/react/24/outline';

export default function Nav() {
  const path = usePathname();
  const { user, logout } = useAuth();

  return (
    <header className="glass-dark sticky top-0 z-50 animate-slide-down">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="bg-white/10 p-2 rounded-lg group-hover:bg-white/20 transition-all">
            <RectangleStackIcon className="w-6 h-6 text-white" />
          </div>
          <div className="font-bold text-xl text-white">HelpDeskPro</div>
        </Link>

        <nav className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href={user.role === 'agent' ? '/dashboard/agent' : '/dashboard/client'}
                className={`nav-item ${path?.startsWith('/dashboard') ? 'active' : ''
                  }`}
              >
                <Squares2X2Icon className="w-5 h-5" />
                <span>Dashboard</span>
              </Link>
              <button
                onClick={logout}
                className="nav-item hover:bg-red-500/20"
              >
                <ArrowRightOnRectangleIcon className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="nav-item"
            >
              <UserIcon className="w-5 h-5" />
              <span>Login</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
