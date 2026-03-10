'use client';

import { useAuth } from '@/features/auth/AuthContext';
import LoginScreen from '@/features/auth/LoginScreen';
import AttendancePage from '@/features/attendance/AttendancePage';

export default function Home() {
  const { user } = useAuth();

  if (!user) {
    return <LoginScreen />;
  }

  return <AttendancePage />;
}
