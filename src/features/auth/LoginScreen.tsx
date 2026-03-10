'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from './AuthContext';
import { useLanguage } from '@/core/LanguageContext';

export default function LoginScreen() {
    const { login, isLoading } = useAuth();
    const { t } = useLanguage();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await login(email, password);
        } catch {
            setError('بيانات الاعتماد غير صالحة. يرجى المحاولة مرة أخرى.');
        }
    };

    const demoLogins = [
        { label: t('secretary'), email: 'secretary@demo.com' },
        { label: t('dept_manager'), email: 'manager@demo.com' },
        { label: t('sector_manager'), email: 'sector@demo.com' },
    ];

    return (
        <div className="min-h-screen bg-[#F9F9F9] flex items-center justify-center relative overflow-hidden font-sans">
            {/* Background Accent Blobs */}
            <div className="absolute top-[-120px] left-[-120px] w-[400px] h-[400px] rounded-full bg-[#FEC400]/20 blur-3xl pointer-events-none" />
            <div className="absolute bottom-[-100px] right-[-100px] w-[350px] h-[350px] rounded-full bg-[#231E0F]/5 blur-3xl pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md"
            >
                {/* Logo / Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.5 }}
                    className="text-center mb-8"
                >
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[#FEC400] shadow-lg shadow-[#FEC400]/30 mb-4">
                        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                            <rect x="4" y="4" width="8" height="8" rx="2" fill="#231E0F" />
                            <rect x="16" y="4" width="8" height="8" rx="2" fill="#231E0F" opacity="0.5" />
                            <rect x="4" y="16" width="8" height="8" rx="2" fill="#231E0F" opacity="0.5" />
                            <rect x="16" y="16" width="8" height="8" rx="2" fill="#231E0F" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-[#231E0F] tracking-tight">TimeSheet Pro</h1>
                    <p className="text-sm text-[#231E0F]/50 mt-1">{t('enterprise_edition')}</p>
                </motion.div>

                {/* Card */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25 }}
                    className="bg-white rounded-[28px] shadow-xl shadow-[#231E0F]/8 border border-[#231E0F]/6 p-8"
                >
                    <h2 className="text-xl font-semibold text-[#231E0F] mb-6 text-start">{t('login_title')}</h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Email */}
                        <div>
                            <label className="block text-xs font-semibold text-[#231E0F]/60 shadow-sm uppercase tracking-wider mb-2 text-start">
                                {t('email_label')}
                            </label>
                            <div className="relative">
                                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-[#231E0F]/30" size={16} />
                                <input
                                    id="login-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@company.com"
                                    required
                                    className="w-full pr-11 pl-4 py-3 rounded-2xl border border-[#231E0F]/12 bg-[#F9F9F9] text-[#231E0F] text-sm placeholder:text-[#231E0F]/30 focus:outline-none focus:ring-2 focus:ring-[#FEC400] focus:border-transparent transition-all text-start"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-xs font-semibold text-[#231E0F]/60 uppercase tracking-wider mb-2 text-start">
                                {t('password_label')}
                            </label>
                            <div className="relative">
                                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-[#231E0F]/30" size={16} />
                                <input
                                    id="login-password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    className="w-full pr-11 pl-4 py-3 rounded-2xl border border-[#231E0F]/12 bg-[#F9F9F9] text-[#231E0F] text-sm placeholder:text-[#231E0F]/30 focus:outline-none focus:ring-2 focus:ring-[#FEC400] focus:border-transparent transition-all text-start"
                                />
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-red-500 text-sm text-center"
                            >
                                {error}
                            </motion.p>
                        )}

                        {/* Submit */}
                        <motion.button
                            id="login-submit"
                            type="submit"
                            disabled={isLoading}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-3.5 bg-[#231E0F] text-white text-sm font-semibold rounded-2xl flex items-center justify-center gap-2 hover:bg-[#231E0F]/90 disabled:opacity-60 transition-all mt-2"
                        >
                            {isLoading ? (
                                <Loader2 className="animate-spin" size={18} />
                            ) : (
                                <>{t('sign_in')} <ArrowRight size={16} className="rotate-180" /></>
                            )}
                        </motion.button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6">
                        <div className="flex-1 h-px bg-[#231E0F]/10" />
                        <span className="text-xs text-[#231E0F]/40 font-medium">{t('quick_demo')}</span>
                        <div className="flex-1 h-px bg-[#231E0F]/10" />
                    </div>

                    {/* Demo Buttons */}
                    <div className="grid grid-cols-3 gap-2">
                        {demoLogins.map((d) => (
                            <motion.button
                                key={d.email}
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => { setEmail(d.email); setPassword('demo'); }}
                                className="py-2 px-3 rounded-xl bg-[#FEC400]/10 text-[#231E0F] text-xs font-semibold border border-[#FEC400]/30 hover:bg-[#FEC400]/20 transition-all text-center"
                            >
                                {d.label}
                            </motion.button>
                        ))}
                    </div>
                </motion.div>

                <p className="text-center text-xs text-[#231E0F]/30 mt-6">
                    © 2026 TimeSheet Pro · {t('enterprise_edition')}
                </p>
            </motion.div>
        </div>
    );
}
