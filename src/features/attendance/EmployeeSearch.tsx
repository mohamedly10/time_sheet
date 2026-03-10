'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, User, Check, X } from 'lucide-react';
import { useLanguage } from '@/core/LanguageContext';
import { MOCK_EMPLOYEES } from '@/core/mockData';

interface Employee {
    id: string;
    name: string;
    department_id: string;
}

interface EmployeeSearchProps {
    onSelect: (employee: Employee | null) => void;
    selectedEmployee: Employee | null;
}

export default function EmployeeSearch({ onSelect, selectedEmployee }: EmployeeSearchProps) {
    const { t, isRtl } = useLanguage();
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    const results = useMemo(() => {
        if (query.length < 2) return [];
        return MOCK_EMPLOYEES.filter(e =>
            e.name.toLowerCase().includes(query.toLowerCase()) ||
            e.id.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5);
    }, [query]);

    return (
        <div className="relative w-full max-w-2xl mx-auto">
            {!selectedEmployee ? (
                <div className="relative group">
                    <Search className={`absolute ${isRtl ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-[#231E0F]/20 group-focus-within:text-[#FEC400] transition-colors`} size={20} />
                    <input
                        type="text"
                        placeholder={t('search_placeholder')}
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setIsOpen(true);
                        }}
                        onFocus={() => setIsOpen(true)}
                        className="w-full ps-14 pe-6 py-5 rounded-[28px] bg-white border border-[#231E0F]/5 shadow-xl shadow-[#231E0F]/5 focus:outline-none focus:ring-2 focus:ring-[#FEC400] text-lg font-bold placeholder:text-[#231E0F]/20 transition-all"
                    />

                    <AnimatePresence>
                        {isOpen && results.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute top-full left-0 right-0 mt-3 p-3 bg-white rounded-[32px] border border-[#231E0F]/5 shadow-2xl z-50 overflow-hidden"
                            >
                                {results.map((emp) => (
                                    <button
                                        key={emp.id}
                                        onClick={() => {
                                            onSelect(emp);
                                            setQuery('');
                                            setIsOpen(false);
                                        }}
                                        className="w-full flex items-center gap-4 p-4 rounded-[22px] hover:bg-[#FEC400]/10 transition-colors text-start group"
                                    >
                                        <div className="w-10 h-10 rounded-2xl bg-[#231E0F] flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                                            <User size={16} className="text-[#FEC400]" />
                                        </div>
                                        <div>
                                            <p className="font-black text-[#231E0F]">{emp.name}</p>
                                            <p className="text-[10px] font-bold text-[#231E0F]/30 uppercase tracking-widest mt-0.5">ID: {emp.id}</p>
                                        </div>
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            ) : (
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center justify-between p-4 bg-[#231E0F] rounded-[32px] shadow-2xl border border-white/5"
                >
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-3xl bg-[#FEC400] flex items-center justify-center shadow-lg shadow-[#FEC400]/20">
                            <User size={24} className="text-[#231E0F]" />
                        </div>
                        <div className="text-start">
                            <p className="text-white text-xl font-black tracking-tight">{selectedEmployee.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] font-black text-[#FEC400] uppercase tracking-widest">ID: {selectedEmployee.id}</span>
                                <div className="w-1 h-1 rounded-full bg-white/20" />
                                <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">{t('active_profile')}</span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => onSelect(null)}
                        className="w-12 h-12 rounded-2xl bg-white/10 text-white flex items-center justify-center hover:bg-red-500 hover:text-white transition-all transform hover:rotate-90"
                    >
                        <X size={20} />
                    </button>
                </motion.div>
            )}
        </div>
    );
}
