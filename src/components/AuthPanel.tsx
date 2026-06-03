import React, { useState } from 'react';
import { User, Lock, Mail, Phone, MapPin, Eye, EyeOff, UserPlus, LogIn, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthPanelProps {
  lang: 'en' | 'bn';
  t: (en: string, bn: string) => string;
  onLoginSuccess: (user: UserProfile) => void;
  playNotifySound: () => void;
  onCancel?: () => void;
}

export default function AuthPanel({ lang, t, onLoginSuccess, playNotifySound, onCancel }: AuthPanelProps) {
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Registration specifics
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Local helper to load users database
  const getUsersDb = (): any[] => {
    const saved = localStorage.getItem('desh_bidesh_users_db');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    // Preseed default users
    const initialDb = [
      {
        username: 'ovi',
        password: 'ovi',
        name: 'Ovi Ahmed',
        email: 'ovi.softt@gmail.com',
        phone: '01712345678',
        deliveryAddress: 'Mirpur-10, Dhaka-1216',
        role: 'admin',
        profilePic: '👨‍💼',
        coins: 500
      },
      {
        username: 'user',
        password: 'user',
        name: 'Regular Client',
        email: 'user@example.com',
        phone: '01912345678',
        deliveryAddress: 'Dhanmondi, Dhaka',
        role: 'client',
        profilePic: '🧑',
        coins: 150
      }
    ];
    localStorage.setItem('desh_bidesh_users_db', JSON.stringify(initialDb));
    return initialDb;
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!username.trim() || !password.trim()) {
      setErrorMsg(t('Please enter both username and password.', 'দয়া করে ইউজারনেম এবং পাসওয়ার্ড উভয়ই লিখুন।'));
      return;
    }

    const db = getUsersDb();
    // Case-insensitive username check for admin ease
    const matchedUser = db.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    );

    if (matchedUser) {
      setSuccessMsg(t('Authentication successful! Logging in...', 'লগইন সফল হয়েছে! ড্যাশবোর্ডে প্রবেশ করা হচ্ছে...'));
      playNotifySound();
      
      setTimeout(() => {
        onLoginSuccess({
          name: matchedUser.name,
          email: matchedUser.email,
          phone: matchedUser.phone,
          profilePic: matchedUser.profilePic || '🧑',
          deliveryAddress: matchedUser.deliveryAddress,
          authenticated: true,
          role: matchedUser.role,
          coins: matchedUser.coins ?? 150
        });
      }, 800);
    } else {
      setErrorMsg(t('Invalid username or password! Try again.', 'ভুল ইউজারনেম অথবা পাসওয়ার্ড! পুনরায় চেষ্টা করুন।'));
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!username.trim() || !password.trim() || !regName.trim() || !regPhone.trim()) {
      setErrorMsg(t('Please fill out all required fields marked with *', 'চিহ্নিত আবশ্যকীয় সকল তথ্য পূরণ করুন।'));
      return;
    }

    const db = getUsersDb();
    const exists = db.some((u) => u.username.toLowerCase() === username.trim().toLowerCase());
    if (exists) {
      setErrorMsg(t('Username already exists! Please choose another.', 'এই ইউজারনেমটি ইতিমধ্যে নেওয়া হয়েছে। অন্য ইউজারনেম লিখুন।'));
      return;
    }

    const newUser = {
      username: username.trim(),
      password: password,
      name: regName.trim(),
      email: regEmail.trim() || `${username}@deshbidesh.com`,
      phone: regPhone.trim(),
      deliveryAddress: regAddress.trim() || 'Dhaka, Bangladesh',
      role: 'client',
      profilePic: '🧑',
      coins: 150
    };

    const updatedDb = [...db, newUser];
    localStorage.setItem('desh_bidesh_users_db', JSON.stringify(updatedDb));
    setSuccessMsg(t('Registration successful! You can now log in.', 'অ্যাকাউন্ট তৈরি সফল হয়েছে! এখন লগইন করুন।'));
    playNotifySound();

    // Reset fields & switch to login
    setIsRegister(false);
    setPassword('');
  };

  return (
    <div className="max-w-md mx-auto my-6 bg-white border border-gray-150 p-6 sm:p-8 rounded-3xl shadow-xl space-y-6 text-slate-800 animate-in fade-in zoom-in-95 duration-200">
      <div className="text-center space-y-2">
        <div className="h-14 w-14 bg-gradient-to-tr from-[#081621] to-[#ef4a23] rounded-2xl flex items-center justify-center mx-auto shadow-md">
          <Sparkles className="h-7 w-7 text-white animate-pulse" />
        </div>
        <h3 className="font-black text-[#081621] text-lg select-none uppercase tracking-tight">
          {isRegister ? t('Create New Account', 'নতুন অ্যাকাউন্ট তৈরি করুন') : t('Sign In Gateway', 'গ্রাহক ও অ্যাডমিন লগইন')}
        </h3>
        <p className="text-[11px] text-gray-500 leading-normal">
          {isRegister 
            ? t('Join us to purchase gadgets, write reviews, and track delivery live.', 'আমাদের মেম্বার হয়ে গ্যাজেট ক্রয়, রিভিউ প্রকাশ ও ডেলিভারি ট্র্যাক করুন সহজে।') 
            : t('Use username "ovi" & password "ovi" for Administrative control power.', 'ইউজারনেম "ovi" এবং পাসওয়ার্ড "ovi" দিয়ে অ্যাডমিন প্যানেলে প্রবেশ করুন।')}
        </p>
      </div>

      {errorMsg && (
        <div className="bg-red-50 text-red-650 border border-red-200 px-4 py-2.5 rounded-xl text-[11px] font-bold text-center">
          ⚠️ {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="bg-green-50 text-green-700 border border-green-200 px-4 py-2.5 rounded-xl text-[11px] font-bold text-center">
          ✓ {successMsg}
        </div>
      )}

      <form onSubmit={isRegister ? handleRegisterSubmit : handleLoginSubmit} className="space-y-4">
        {/* Username */}
        <div className="space-y-1">
          <label className="block text-[10px] font-extrabold text-gray-500 uppercase">
            {t('Username *', 'ইউজারনেম (ইংরেজি) *')}
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-3 text-gray-400">
              <User className="h-4 w-4" />
            </span>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. ovi"
              className="w-full text-xs bg-slate-50 border border-gray-200 pl-10 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1">
          <label className="block text-[10px] font-extrabold text-gray-500 uppercase">
            {t('Password *', 'পাসওয়ার্ড *')}
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-3 text-gray-400">
              <Lock className="h-4 w-4" />
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('Enter secret password', 'পাসওয়ার্ড লিখুন')}
              className="w-full text-xs bg-slate-50 border border-gray-200 pl-10 pr-10 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer p-1"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Additional Registration fields */}
        {isRegister && (
          <div className="space-y-4 pt-2 border-t border-gray-100 animate-in slide-in-from-top-4 duration-300">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="block text-[10px] font-extrabold text-gray-500 uppercase">
                {t('Your Name *', 'আপনার পুরো নাম *')}
              </label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="e.g. Ovi Ahmed"
                className="w-full text-xs bg-slate-50 border border-gray-200 p-3 rounded-xl focus:outline-none"
              />
            </div>

            {/* Email Address */}
            <div className="space-y-1">
              <label className="block text-[10px] font-extrabold text-gray-500 uppercase">
                {t('Email Address (Optional)', 'ইমেইল অ্যাড্রেস (ঐচ্ছিক)')}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-gray-400">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="e.g. ovi.softt@gmail.com"
                  className="w-full text-xs bg-slate-50 border border-gray-200 pl-10 p-3 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-1">
              <label className="block text-[10px] font-extrabold text-gray-500 uppercase">
                {t('Mobile Number *', 'মোবাইল নম্বর *')}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-gray-400">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="e.g. 01712345678"
                  className="w-full text-xs bg-slate-50 border border-gray-200 pl-10 p-3 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1">
              <label className="block text-[10px] font-extrabold text-gray-500 uppercase">
                {t('Delivery Address (Optional)', 'ডেলিভারি ঠিকানা (ঐচ্ছিক)')}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-gray-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="e.g. Mirpur, Dhaka"
                  className="w-full text-xs bg-slate-50 border border-gray-200 pl-10 p-3 rounded-xl focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          className="w-full bg-[#081621] hover:bg-[#ef4a23] text-white font-extrabold p-3 rounded-xl uppercase tracking-wider text-xs transition-colors cursor-pointer shadow flex items-center justify-center gap-1.5"
        >
          {isRegister ? <UserPlus className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
          {isRegister ? t('Submit Registration', 'রেজিস্ট্রেশন সম্পন্ন করুন') : t('Secure Login', 'লগইন করুন')}
        </button>

        {/* Toggle Mode */}
        <div className="flex justify-between items-center text-[10px] text-gray-400 pt-3 border-t border-gray-100 select-none">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setErrorMsg('');
              setSuccessMsg('');
              playNotifySound();
            }}
            className="text-indigo-600 hover:text-indigo-800 font-bold hover:underline cursor-pointer"
          >
            {isRegister 
              ? t('Already have an account? Log In', 'ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন') 
              : t('New user? Register now!', 'নতুন মেম্বার? ফ্রী অ্যাকাউন্ট তৈরি করুন!')}
          </button>
          
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 font-bold"
            >
              {t('Cancel', 'বাতিল')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
