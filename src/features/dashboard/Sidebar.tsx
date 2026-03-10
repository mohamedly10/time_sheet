'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
    LayoutGrid, Clock, CheckCircle2, Users, ChevronRight, LogOut, ShieldCheck
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { useLanguage } from '@/core/LanguageContext';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const { t, isRtl } = useLanguage();

    const navItems = [
        { icon: LayoutGrid, label: t('dashboard'), href: '#' },
        { icon: Clock, label: t('attendance'), href: '#attendance', active: true },
        { icon: Users, label: t('employees'), href: '#' },
        { icon: CheckCircle2, label: t('approvals'), href: '#' },
    ];

    const roleLabels: Record<string, string> = {
        secretary: t('secretary'),
        dept_manager: t('dept_manager'),
        sector_manager: t('sector_manager'),
    };

    return (
        <motion.aside
            initial={{ x: isRtl ? 300 : -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className={`no-print fixed ${isRtl ? 'right-0' : 'left-0'} top-0 h-full w-72 bg-[#231E0F] flex flex-col z-40 shadow-2xl shadow-black/50`}
        >
            {/* Brand Header */}
            <div className="px-8 pt-10 pb-8">
                <div className="flex items-center gap-4 group">
                    <div className="w-12 h-12 rounded-[20px] bg-[#FEC400] flex items-center justify-center flex-shrink-0 shadow-lg shadow-[#FEC400]/20 group-hover:rotate-12 transition-transform duration-500">
                        <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                            <rect x="4" y="4" width="8" height="8" rx="2.5" fill="#231E0F" />
                            <rect x="16" y="4" width="8" height="8" rx="2.5" fill="#231E0F" opacity="0.4" />
                            <rect x="4" y="16" width="8" height="8" rx="2.5" fill="#231E0F" opacity="0.4" />
                            <rect x="16" y="16" width="8" height="8" rx="2.5" fill="#231E0F" />
                        </svg>
                    </div>
                    <div className="text-start">
                        <p className="text-white text-lg font-black tracking-tight leading-none uppercase">TimeSheet</p>
                        <p className="text-[#FEC400] text-[10px] font-black tracking-[0.2em] uppercase mt-1">Enterprise</p>
                    </div>
                </div>
            </div>

            {/* User Elevation Card */}
            <div className="px-6 py-4">
                <div className="bg-white/5 border border-white/5 rounded-[28px] p-5 flex items-center gap-4 transition-all hover:bg-white/10 group">
                    <div className="w-11 h-11 rounded-2xl bg-[#FEC400] overflow-hidden flex items-center justify-center flex-shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                        <span className="text-[#231E0F] font-black text-lg">
                            {user?.name.charAt(0) ?? 'U'}
                        </span>
                    </div>
                    <div className="min-w-0 text-start flex-1">
                        <p className="text-white text-sm font-black truncate tracking-wide">{user?.name}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <ShieldCheck size={10} className="text-[#FEC400]" />
                            <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">{roleLabels[user?.role ?? ''] ?? user?.role}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Space */}
            <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
                {navItems.map((item, idx) => (
                    <motion.a
                        key={item.label}
                        href={item.href}
                        initial={{ opacity: 0, x: isRtl ? 20 : -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + idx * 0.05 }}
                        whileHover={{ x: isRtl ? -4 : 4 }}
                        className={`flex items-center gap-4 px-5 py-4 rounded-[22px] transition-all cursor-pointer relative group ${item.active
                                ? 'bg-[#FEC400] text-[#231E0F] shadow-xl shadow-[#FEC400]/10'
                                : 'text-white/40 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        <item.icon size={20} className={item.active ? 'text-[#231E0F]' : 'text-[#FEC400]/60 group-hover:text-[#FEC400] transition-colors'} />
                        <span className="text-sm font-black uppercase tracking-widest flex-1 text-start">{item.label}</span>
                        {item.active && (
                            <motion.div layoutId="activeNav" className={`absolute ${isRtl ? 'left-4' : 'right-4'} opacity-40`}>
                                <ChevronRight size={16} className={isRtl ? 'rotate-180' : ''} />
                            </motion.div>
                        )}
                    </motion.a>
                ))}
            </nav>

            {/* Bottom Actions */}
            <div className="p-6 space-y-2 border-t border-white/5">
                <motion.button
                    whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.08)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={logout}
                    className="w-full flex items-center gap-4 px-6 py-4 rounded-[22px] text-white/40 hover:text-white transition-all text-xs font-black uppercase tracking-[0.2em] group"
                >
                    <LogOut size={18} className="group-hover:text-red-400 transition-colors" />
                    <span className="flex-1 text-start">{t('sign_out')}</span>
                </motion.button>
            </div>
        </motion.aside>
    );
}
