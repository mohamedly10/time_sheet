'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Users, CheckCircle2, XCircle, Clock3, TrendingUp, ArrowUpRight } from 'lucide-react';
import { AttendanceRecord } from '@/core/types';
import { useLanguage } from '@/core/LanguageContext';

interface StatsCardsProps {
    records: AttendanceRecord[];
}

export default function StatsCards({ records }: StatsCardsProps) {
    const { t } = useLanguage();
    const total = records.length;
    const approved = records.filter((r) => r.approval_status === 'approved').length;
    const pending = records.filter((r) => r.approval_status === 'pending').length;
    const rejected = records.filter((r) => r.approval_status === 'rejected').length;

    const stats = [
        {
            label: t('total_employees'),
            value: total,
            icon: Users,
            color: '#231E0F',
            bg: '#231E0F',
            textColor: 'text-white',
            accent: '#FEC400'
        },
        {
            label: t('approved'),
            value: approved,
            icon: CheckCircle2,
            color: '#16a34a',
            bg: '#dcfce7',
            textColor: 'text-green-600',
            accent: '#22c55e'
        },
        {
            label: t('pending'),
            value: pending,
            icon: Clock3,
            color: '#d97706',
            bg: '#fef3c7',
            textColor: 'text-amber-600',
            accent: '#FEC400'
        },
        {
            label: t('rejected'),
            value: rejected,
            icon: XCircle,
            color: '#dc2626',
            bg: '#fee2e2',
            textColor: 'text-red-500',
            accent: '#ef4444'
        },
    ];

    return (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
                <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                    className={`relative rounded-[40px] p-8 flex flex-col items-start gap-4 group overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-[#231E0F]/10 border border-transparent ${i === 0
                        ? 'bg-[#231E0F] shadow-2xl shadow-[#231E0F]/30'
                        : 'bg-white shadow-xl shadow-[#231E0F]/5 hover:border-[#231E0F]/5'
                        }`}
                >
                    {/* Decorative Background Accent */}
                    <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-700 rounded-full`} style={{ background: stat.accent }} />

                    <div className="flex w-full items-center justify-between">
                        <div
                            className="w-14 h-14 rounded-[22px] flex items-center justify-center flex-shrink-0 transition-all duration-500 group-hover:rotate-12 group-hover:scale-110"
                            style={{ background: i === 0 ? 'rgba(255,255,255,0.08)' : stat.bg }}
                        >
                            <stat.icon
                                size={26}
                                color={i === 0 ? '#FEC400' : stat.color}
                            />
                        </div>
                        <div className={`opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 ${i === 0 ? 'text-white/20' : 'text-[#231E0F]/10'}`}>
                            <ArrowUpRight size={24} />
                        </div>
                    </div>

                    <div className="text-start mt-2">
                        <div className="flex items-baseline gap-2">
                            <p className={`text-4xl font-black tracking-tighter ${i === 0 ? 'text-white' : 'text-[#231E0F]'}`}>
                                {stat.value}
                            </p>
                            {i === 1 && approved > 0 && <TrendingUp size={18} className="text-green-500 animate-pulse" />}
                        </div>
                        <p className={`text-[10px] font-black uppercase tracking-[0.25em] mt-2 block ${i === 0 ? 'text-white/30' : 'text-[#231E0F]/30'}`}>
                            {stat.label}
                        </p>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
