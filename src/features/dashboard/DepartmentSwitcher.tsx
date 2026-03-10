'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Building2, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { Department } from '@/core/types';
import { useLanguage } from '@/core/LanguageContext';

interface DepartmentSwitcherProps {
    departments: Department[];
    activeDepartmentId: string;
    onSwitch: (deptId: string) => void;
    sectorName?: string;
}

export default function DepartmentSwitcher({
    departments,
    activeDepartmentId,
    onSwitch,
    sectorName = 'القطاع الرئيسي',
}: DepartmentSwitcherProps) {
    const { isRtl } = useLanguage();

    return (
        <div className="mb-10 bg-white p-6 rounded-[40px] border border-[#231E0F]/5 shadow-sm">
            {/* Breadcrumbs Banner */}
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-[#231E0F]/30 mb-6 bg-[#F9F9F9] px-5 py-3 rounded-2xl w-fit">
                <Building2 size={12} className="text-[#FEC400]" />
                <span>{sectorName}</span>
                {isRtl ? <ChevronLeft size={12} className="opacity-40" /> : <ChevronRight size={12} className="opacity-40" />}
                <div className="flex items-center gap-2 text-[#231E0F]">
                    <Layers size={11} />
                    <span>{departments.find((d) => d.id === activeDepartmentId)?.name ?? 'الكل'}</span>
                </div>
            </div>

            {/* Premium Tab Switcher */}
            <div className="flex items-center gap-3 flex-wrap">
                {departments.map((dept) => {
                    const isActive = dept.id === activeDepartmentId;
                    return (
                        <motion.button
                            key={dept.id}
                            onClick={() => onSwitch(dept.id)}
                            whileHover={{ y: -3, scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`px-7 py-3.5 rounded-[22px] text-xs font-black uppercase tracking-widest transition-all duration-500 relative group overflow-hidden ${isActive
                                ? 'bg-[#231E0F] text-white shadow-2xl shadow-[#231E0F]/20'
                                : 'bg-[#F9F9F9] text-[#231E0F]/50 hover:bg-white hover:text-[#231E0F] hover:shadow-lg border border-transparent hover:border-[#231E0F]/5'
                                }`}
                        >
                            {/* Accent Dot for Active */}
                            {isActive && (
                                <motion.div layoutId="activeDot" className="absolute bottom-1 w-1 h-1 rounded-full bg-[#FEC400] left-1/2 -translate-x-1/2" />
                            )}
                            <span className="relative z-10">{dept.name}</span>
                        </motion.button>
                    );
                })}
            </div>
        </div>
    );
}
