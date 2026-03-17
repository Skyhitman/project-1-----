import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Activity,
    Heart,
    Wind,
    Droplets,
    Thermometer,
    Scale,
    Pipette,
    AlertTriangle
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import AnimatedHeart from './AnimatedHeart';

interface LayoutProps {
    children: ReactNode;
}

const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/ecg', label: 'ECG / MI Risk', icon: Activity },
    { path: '/bp', label: 'Blood Pressure', icon: Heart },
    { path: '/vitals', label: 'Vitals (HR & RR)', icon: Wind },
    { path: '/spo2', label: 'SpO₂', icon: Droplets },
    { path: '/temperature', label: 'Body Temperature', icon: Thermometer },
    { path: '/bmi', label: 'BMI', icon: Scale },
    { path: '/diabetes', label: 'Blood Glucose', icon: Pipette },
    { path: '/risk', label: 'Final Risk', icon: AlertTriangle },
];

export function Layout({ children }: LayoutProps) {
    return (
        <div className="flex min-h-screen bg-[#0f0f13] text-gray-100 font-sans relative overflow-hidden">
            {/* Animated Background Heart */}
            <AnimatedHeart />

            {/* Sidebar */}
            <aside className="w-64 bg-[#1a1a24]/80 backdrop-blur-xl border-r border-white/5 fixed h-full z-20 hidden md:flex flex-col">
                <div className="p-6 border-b border-white/5">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 bg-clip-text text-transparent">
                        Health AI
                    </h1>
                    <p className="text-xs text-gray-500 mt-1">Clinical Risk Platform</p>
                </div>

                <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                twMerge(
                                    clsx(
                                        'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                                        isActive
                                            ? 'bg-gradient-to-r from-rose-500/20 to-purple-500/20 text-rose-400 border border-rose-500/30 shadow-lg shadow-rose-500/10'
                                            : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                                    )
                                )
                            }
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-white/5">
                    <div className="bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-xl p-4 border border-emerald-500/20">
                        <h4 className="text-sm font-semibold text-emerald-400 mb-1">Status</h4>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50"></span>
                            <span className="text-xs text-emerald-300/80">System Online</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 p-8 overflow-y-auto relative z-10">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
