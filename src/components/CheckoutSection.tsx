/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from 'react';
import { MapPin, ShieldCheck, CreditCard, ChevronRight, CheckCircle2, Loader2, Tag, Gift, Coins } from 'lucide-react';

interface CheckoutSectionProps {
  cart: { item: any, quantity: number, color?: string }[];
  deliveryCharge: number;
  grandTotal: number;
  lang: 'en' | 'bn';
  translations: any;
  onPlaceOrder: (shipping: {
    name: string;
    phone: string;
    email: string;
    address: string;
    gpsCoords?: { latitude: number, longitude: number };
  }, paymentMethod: string) => void;
  playNotifySound: () => void;
  appliedPromo: string;
  onApplyPromo: (code: string) => void;
  promoDiscount: number;
  profile: any;
}

export default function CheckoutSection({
  cart,
  deliveryCharge,
  grandTotal,
  lang,
  translations,
  onPlaceOrder,
  playNotifySound,
  appliedPromo,
  onApplyPromo,
  promoDiscount,
  profile
}: CheckoutSectionProps) {
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [address, setAddress] = useState(profile?.deliveryAddress || '');
  const [gps, setGps] = useState<{ latitude: number; longitude: number } | undefined>(undefined);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [promoInput, setPromoInput] = useState('');

  const handleApplyClick = () => {
    if (!promoInput) return;
    const cleanCode = promoInput.trim().toUpperCase();
    if (cleanCode === 'FREEDEL' || cleanCode === 'DISCOUNT50' || cleanCode === 'DISCOUNT100') {
      onApplyPromo(cleanCode);
      playNotifySound();
    } else {
      alert(lang === 'en' 
        ? 'Invalid Coupon Code. Open User Dashboard to exchange Coins for active rewards!' 
        : 'ভুল কুপন কোড! সক্রিয় রিওয়ার্ড দিয়ে কয়েন এক্সচেঞ্জ করতে ইউজার ড্যাশবোর্ড দেখুন।'
      );
    }
  };

  const [paymentOption, setPaymentOption] = useState<'cod' | 'bkash' | 'card'>('cod');
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [gatewayStep, setGatewayStep] = useState(1); // 1: number/card info, 2: OTP, 3: PIN
  const [gatewayState, setGatewayState] = useState<'idle' | 'processing' | 'success'>('idle');

  // Gateway form states
  const [bkashNumber, setBkashNumber] = useState('');
  const [bkashOtp, setBkashOtp] = useState('');
  const [bkashPin, setBkashPin] = useState('');
  
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const t = (en: string, bn: string) => (lang === 'en' ? en : bn);

  // Geo-location retrieval
  const handleGpsDetect = () => {
    setGpsLoading(true);
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError(t('Geolocation is not supported by your browser.', 'জিপিএস লোকেশন আপনার ব্রাউজার সাপোর্ট করে না।'));
      setGpsLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        };
        setGps(coords);
        setAddress(prev => {
          const suffix = ` [GPS: Lat ${coords.latitude}, Lng ${coords.longitude}]`;
          return prev.includes('[GPS:') ? prev.replace(/\s\[GPS:.*\]/, suffix) : prev + suffix;
        });
        setGpsLoading(false);
        playNotifySound();
      },
      (error) => {
        console.error("GPS error:", error);
        // Fallback simulated default GPS for AI preview if blocked
        const fallbackCoords = { latitude: 23.8103, longitude: 90.4125 }; // Dhaka Coordinates
        setGps(fallbackCoords);
        setAddress(prev => prev + ` [GPS Sim: Lat ${fallbackCoords.latitude}, Lng ${fallbackCoords.longitude}]`);
        setGpsError(t('Access blocked. Loaded standard coordinates.', 'অনুমতি মেলেনি। আনুমানিক ঢাকা জিপিএস কোঅর্ডিনেট যুক্ত করা হয়েছে।'));
        setGpsLoading(false);
        playNotifySound();
      }
    );
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
       alert(t('Please fill out Name, Phone and Delivery Address.', 'দয়া করে নাম, সচল মোবাইল নম্বর এবং ঠিকানা পূরণ করুন।'));
      return;
    }

    if (paymentOption === 'cod') {
      onPlaceOrder({ name, phone, email, address, gpsCoords: gps }, 'Cash on Delivery');
    } else {
      setGatewayStep(1);
      setGatewayOpen(true);
      setGatewayState('idle');
    }
  };

  const handleBkashGatewayNext = () => {
    if (gatewayStep === 1) {
      if (bkashNumber.length < 11) {
        alert(t('Please enter a valid 11-digit bKash number.', 'দয়া করে ১১ অক্ষরের সঠিক বিকাশ নম্বর লিখুন।'));
        return;
      }
      setGatewayStep(2);
      playNotifySound();
    } else if (gatewayStep === 2) {
      if (bkashOtp.length < 4) {
        alert(t('Please enter mock OTP code sent via SMS.', 'মোবাইলে পাঠানো ওটিপি কোডটি টাইপ করুন।'));
        return;
      }
      setGatewayStep(3);
      playNotifySound();
    } else if (gatewayStep === 3) {
      if (bkashPin.length < 4) {
        alert(t('Please enter your 5-digit PIN.', 'দয়া করে আপনার গোপন পিন নম্বর লিখুন।'));
        return;
      }
      setGatewayState('processing');
      playNotifySound();
      setTimeout(() => {
        setGatewayState('success');
        playNotifySound();
        setTimeout(() => {
          setGatewayOpen(false);
          onPlaceOrder({ name, phone, email, address, gpsCoords: gps }, 'bKash Wallet Online');
        }, 1500);
      }, 2000);
    }
  };

  const handleCardGatewayNext = () => {
    if (cardNumber.length < 16) {
      alert(t('Enter valid 16-digit credit card number.', 'সঠিক ১৬ অঙ্কের ক্রেডিট কার্ড নম্বর দিন।'));
      return;
    }
    setGatewayState('processing');
    playNotifySound();
    setTimeout(() => {
      setGatewayState('success');
      playNotifySound();
      setTimeout(() => {
        setGatewayOpen(false);
        onPlaceOrder({ name, phone, email, address, gpsCoords: gps }, 'Credit / Debit Card Online');
      }, 1500);
    }, 2000);
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 md:p-8 animate-in fade-in duration-300">
      <h3 className="text-xl font-bold text-[#081621] border-b border-gray-100 pb-3 mb-6 flex items-center gap-2">
        <MapPin className="text-[#ef4a23]" />
        {translations[lang].checkoutFormTitle}
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Forms */}
        <form onSubmit={handleCheckoutSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              {translations[lang].fullName} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Ovi Ahmed"
              className="w-full rounded-lg border border-gray-200 p-3 text-xs text-gray-800 focus:outline-none focus:border-[#ef4a23] focus:ring-1 focus:ring-orange-100 placeholder-gray-400"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                {translations[lang].phone} <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="01712xxxxxx"
                className="w-full rounded-lg border border-gray-200 p-3 text-xs text-gray-800 focus:outline-none focus:border-[#ef4a23] focus:ring-1 focus:ring-orange-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                {translations[lang].email}
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                className="w-full rounded-lg border border-gray-200 p-3 text-xs text-gray-800 focus:outline-none focus:border-[#ef4a23] focus:ring-1 focus:ring-orange-100"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-gray-600">
                {translations[lang].deliveryAddress} <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleGpsDetect}
                disabled={gpsLoading}
                className="text-[10px] text-[#ef4a23] font-bold hover:underline flex items-center gap-1 cursor-pointer disabled:text-gray-400"
              >
                {gpsLoading ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    {t('Detecting...', 'লোকেশন খোঁজা হচ্ছে...')}
                  </>
                ) : (
                  <>
                    <MapPin className="h-3 w-3" />
                    {translations[lang].gpsBtn}
                  </>
                )}
              </button>
            </div>
            <textarea
              required
              rows={3}
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder={t('House #, Road #, Area, City', 'বিল্ডিং নম্বর, রোড, এলাকা, থানা, জেলা')}
              className="w-full rounded-lg border border-gray-200 p-3 text-xs text-gray-800 focus:outline-none focus:border-[#ef4a23] focus:ring-1 focus:ring-orange-100"
            />
            {gps ? (
              <p className="text-[10px] text-green-600 font-semibold mt-1 flex items-center gap-1 bg-green-50 px-2 py-1.5 rounded-lg border border-green-100">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {translations[lang].gpsSuccess} (Lat: {gps.latitude}, Lng: {gps.longitude})
              </p>
            ) : gpsError ? (
              <p className="text-[10px] text-amber-600 font-semibold mt-1 bg-amber-50 px-2.5 py-1 rounded border border-amber-100">
                ⚠️ {gpsError}
              </p>
            ) : null}
          </div>

          {/* Payment Method selectors */}
          <div className="pt-4 border-t border-gray-100">
            <h4 className="text-xs font-bold text-gray-700 mb-2">{translations[lang].paymentMethod}</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* COD */}
              <div
                onClick={() => setPaymentOption('cod')}
                className={`border p-3.5 rounded-xl flex items-center gap-3 cursor-pointer select-none transition-all ${
                  paymentOption === 'cod' ? 'border-[#ef4a23] bg-orange-50/40 font-semibold' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`h-4.5 w-4.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  paymentOption === 'cod' ? 'border-[#ef4a23] bg-[#ef4a23]' : 'border-gray-300'
                }`}>
                  {paymentOption === 'cod' && <div className="h-1.5 w-1.5 bg-white rounded-full"></div>}
                </div>
                <div>
                  <p className="text-xs text-gray-800">{translations[lang].cod}</p>
                </div>
              </div>

              {/* bKash */}
              <div
                onClick={() => setPaymentOption('bkash')}
                className={`border p-3.5 rounded-xl flex items-center gap-3 cursor-pointer select-none transition-all ${
                  paymentOption === 'bkash' ? 'border-pink-500 bg-pink-50/20 font-semibold' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`h-4.5 w-4.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  paymentOption === 'bkash' ? 'border-pink-500 bg-pink-500' : 'border-gray-300'
                }`}>
                  {paymentOption === 'bkash' && <div className="h-1.5 w-1.5 bg-white rounded-full"></div>}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-rose-500 text-sm font-black">bkash</span>
                  <p className="text-[10px] text-gray-800">Online</p>
                </div>
              </div>

              {/* Card */}
              <div
                onClick={() => setPaymentOption('card')}
                className={`border p-3.5 rounded-xl flex items-center gap-3 cursor-pointer select-none transition-all ${
                  paymentOption === 'card' ? 'border-[#081621] bg-gray-50 font-semibold' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`h-4.5 w-4.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  paymentOption === 'card' ? 'border-[#081621] bg-[#081621]' : 'border-gray-300'
                }`}>
                  {paymentOption === 'card' && <div className="h-1.5 w-1.5 bg-white rounded-full"></div>}
                </div>
                <div className="flex items-center gap-1">
                  <CreditCard className="h-4.5 w-4.5" />
                  <p className="text-xs text-gray-800">{t('Card', 'কার্ড পেমেন্ট')}</p>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#ef4a23] text-white hover:bg-[#d63d19] font-bold text-sm py-4 rounded-xl cursor-pointer shadow-lg hover:shadow-xl active:scale-99 transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheck />
            {translations[lang].confirmOrder}
          </button>
        </form>

        {/* Sidebar Summary details */}
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 md:p-6 space-y-4">
          <h4 className="font-extrabold text-[#081621] border-b border-gray-200 pb-2.5 text-sm">{t('Invoice Summary', 'পেমেন্ট রশিদ')}</h4>
          
          <div className="max-h-48 overflow-y-auto divide-y divide-gray-200 pr-1 select-none">
            {cart.map((cartItem, idx) => (
              <div key={idx} className="flex justify-between py-2 text-xs">
                <div>
                  <p className="text-gray-800 font-bold line-clamp-1">{lang === 'en' ? cartItem.item.title : cartItem.item.titleBn}</p>
                  <p className="text-gray-400 text-[10px]">Qty: {cartItem.quantity} {cartItem.color && `| Color: ${cartItem.color}`}</p>
                </div>
                <p className="font-extrabold text-gray-700">৳{cartItem.item.price * cartItem.quantity}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-gray-200 pt-3 text-xs">
            <div className="flex justify-between text-gray-600">
              <p>{translations[lang].cartTotal}</p>
              <p className="font-semibold">৳{grandTotal - deliveryCharge + promoDiscount}</p>
            </div>
            <div className="flex justify-between text-gray-600">
              <p>{translations[lang].deliveryCharge}</p>
              <p className="font-semibold">৳{deliveryCharge}</p>
            </div>
            {promoDiscount > 0 && (
              <div className="flex justify-between text-green-600 font-bold bg-green-50/50 p-1 rounded">
                <p>🎁 Coupon Discount</p>
                <p>-৳{promoDiscount}</p>
              </div>
            )}
            <div className="flex justify-between border-t border-gray-200 pt-3 text-[#ef4a23] font-black text-base">
              <p>{translations[lang].grandTotal}</p>
              <p>৳{grandTotal}</p>
            </div>
          </div>

          {/* Promo Coupon Input block */}
          <div className="border-t border-gray-200 pt-3.5 mt-2">
            <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5 leading-none select-none">
              <Tag className="h-3 w-3 text-[#ef4a23]" />
              {t('Have a Promo or Loyalty Coupon?', 'ডিসকাউন্ট কুপন কোড প্রয়োগ')}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={t('e.g. FREEDEL', 'যেমন: FREEDEL')}
                value={promoInput}
                onChange={e => setPromoInput(e.target.value.toUpperCase().trim())}
                className="flex-1 rounded-lg border border-gray-300 p-2 font-mono text-center text-xs text-[#081621] font-bold focus:outline-none focus:border-[#ef4a23]"
              />
              <button
                type="button"
                onClick={handleApplyClick}
                className="px-3 bg-[#081621] hover:bg-slate-900 text-white font-extrabold text-[10px] rounded-lg tracking-wider transition-colors cursor-pointer"
              >
                {t('APPLY', 'চলবে')}
              </button>
            </div>
            {appliedPromo ? (
              <p className="text-[10px] text-green-600 font-extrabold mt-1.5 flex items-center gap-1 bg-green-50 px-2 py-1.5 rounded border border-green-100 select-none">
                ✓ {t(`Coupon "${appliedPromo}" applied!`, `কুপন"${appliedPromo}" সক্রিয় হয়েছে!`)}
              </p>
            ) : null}
          </div>

          <div className="p-3 bg-blue-50 border border-blue-100 text-blue-700 text-[10px] rounded-lg leading-normal">
            ⚙️ {t('Secure payment with modern standard encryption standards in coordination with banks and wallets.', 'আমাদের পেমেন্ট গেটওয়েগুলো আন্তর্জাতিক মানের নিরাপদ এসএসএল ক্রিপ্টোগ্রাফি দিয়ে সুরক্ষিত।')}
          </div>
        </div>
      </div>

      {/* Gateway Overlay simulation modal */}
      {gatewayOpen && (
        <div id="payment-gateway-wrapper" className="fixed inset-0 bg-black/65 flex items-center justify-center z-[100] p-4 select-none animate-in fade-in">
          {paymentOption === 'bkash' ? (
            /* bKash Pink Simulator Window */
            <div id="bkash-overlay" className="w-full max-w-sm rounded-[18px] bg-white overflow-hidden shadow-2xl border-4 border-pink-500 animate-in zoom-in-95 duration-200">
              {/* bKash Header bar */}
              <div className="bg-[#e2125a] text-white p-4 flex justify-between items-center">
                <span className="text-2xl font-black italic tracking-tighter">bkash</span>
                <button
                  type="button"
                  onClick={() => setGatewayOpen(false)}
                  className="bg-white/10 hover:bg-white/20 h-7 w-7 rounded-full flex items-center justify-center text-xs cursor-pointer font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Status processing */}
              {gatewayState === 'processing' ? (
                <div className="p-10 flex flex-col items-center justify-center space-y-4">
                  <Loader2 className="h-10 w-10 text-[#e2125a] animate-spin" />
                  <p className="text-xs font-bold text-gray-600">{t('Verifying with bKash API secure line...', 'বিকাশ সিকিউর সার্ভার ভেরিফিকেশন চলছে...')}</p>
                </div>
              ) : gatewayState === 'success' ? (
                <div className="p-10 flex flex-col items-center justify-center space-y-4 text-center">
                  <CheckCircle2 className="h-12 w-12 text-green-500 animate-bounce" />
                  <div>
                    <p className="text-sm font-extrabold text-gray-800">{t('Payment Successful!', 'পেমেন্ট সম্পন্ন হয়েছে!')}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{t('Redirecting back...', 'অর্ডার রেকর্ডে স্থানান্তর করা হচ্ছে...')}</p>
                  </div>
                </div>
              ) : (
                /* Step content */
                <div className="p-5 space-y-4 font-sans text-xs">
                  <div className="flex justify-between items-center text-rose-600 font-bold bg-rose-50 px-3 py-2 rounded">
                    <span>{t('Desh-Bidesh Store Checkout', 'দেশ-বিদেশ স্টোর পেমেন্ট')}</span>
                    <span>৳{grandTotal}</span>
                  </div>

                  {gatewayStep === 1 && (
                    <div className="space-y-3">
                      <p className="text-gray-500 text-[10px] leading-relaxed text-center">
                        {t('Enter your active bKash Customer Account number to initiate.', 'আপনার বিকাশ পার্সোনাল অ্যাকাউন্ট মার্চেন্ট নম্বরটি লিখুন।')}
                      </p>
                      <input
                        type="tel"
                        maxLength={11}
                        value={bkashNumber}
                        onChange={e => setBkashNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="01xxxxxxxxx"
                        className="w-full text-center tracking-widest text-[#e2125a] border-b-2 border-[#e2125a] p-2 bg-pink-50/30 text-base font-black focus:outline-none placeholder-gray-300"
                      />
                    </div>
                  )}

                  {gatewayStep === 2 && (
                    <div className="space-y-3">
                      <p className="text-gray-600 font-bold leading-normal text-center">
                        {t('Verification code (OTP) sent to', 'সিকিউরিটি পিন কোড বা ওটিপি পাঠানো হয়েছে')} {bkashNumber}
                      </p>
                      <input
                        type="tel"
                        maxLength={6}
                        value={bkashOtp}
                        onChange={e => setBkashOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="1 2 3 4 5 6"
                        className="w-full text-center tracking-[1em] text-gray-800 border-b-2 border-gray-400 p-2 text-base font-black focus:outline-none"
                      />
                      <p className="text-[9px] text-center text-gray-400 font-bold animate-pulse">⏰ {t('Code expires in 115 seconds', 'কোডের মেয়াদ ১১৫ সেকেন্ড পর শেষ হবে')}</p>
                    </div>
                  )}

                  {gatewayStep === 3 && (
                    <div className="space-y-3">
                      <p className="text-gray-600 font-bold leading-normal text-center">
                        {t('Enter your secure 5-digit secret bKash PIN', 'আপনার ৫ অক্ষরের গোপন বিকাশ পিন টাইপ করুন')}
                      </p>
                      <input
                        type="password"
                        maxLength={5}
                        value={bkashPin}
                        onChange={e => setBkashPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="• • • • •"
                        className="w-full text-center tracking-[1.5em] text-gray-800 border-b-2 border-pink-500 p-2 text-lg font-extrabold focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setGatewayOpen(false)}
                      className="flex-1 border border-gray-300 rounded p-2.5 font-bold hover:bg-gray-50 text-gray-600 cursor-pointer text-center"
                    >
                      {t('CANCEL', 'বাতিল')}
                    </button>
                    <button
                      type="button"
                      onClick={handleBkashGatewayNext}
                      className="flex-1 bg-[#e2125a] hover:bg-[#b00d45] text-white p-2.5 rounded font-black cursor-pointer text-center"
                    >
                      {gatewayStep === 3 ? t('CONFIRM', 'সম্পন্ন করুন') : t('NEXT', 'পরবর্তী')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Card Gateway Simulator */
            <div id="card-overlay" className="w-full max-w-sm rounded-2xl bg-white overflow-hidden shadow-2xl border border-gray-200 p-6 space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="text-blue-600" />
                  <p className="font-black text-sm text-gray-800">{t('Secure Credit/Debit Card Card Port', 'ক্রেডিট/ডেবিট কার্ড পেমেন্ট পোর্টাল')}</p>
                </div>
                <button
                  onClick={() => setGatewayOpen(false)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer font-bold text-sm"
                >
                  ✕
                </button>
              </div>

              {gatewayState === 'processing' ? (
                <div className="p-10 flex flex-col items-center justify-center space-y-4">
                  <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
                  <p className="text-xs font-bold text-gray-500">{t('Securing banking session with 3D Secure...', 'ব্যাংকিং গেটওয়ে পিন সেশন ভেরিফাই হচ্ছে...')}</p>
                </div>
              ) : gatewayState === 'success' ? (
                <div className="p-10 flex flex-col items-center justify-center space-y-4 text-center">
                  <CheckCircle2 className="h-12 w-12 text-green-500 animate-bounce" />
                  <p className="text-sm font-bold text-gray-800">{t('Card Authorized Successfully!', 'কার্ড পেমেন্ট সফলভাবে সম্পন্ন হয়েছে!')}</p>
                </div>
              ) : (
                <div className="space-y-3 font-sans text-xs">
                  <div className="rounded-xl bg-gradient-to-r from-blue-700 via-indigo-800 to-[#081621] p-4 text-white space-y-6 shadow-inner relative overflow-hidden">
                    <span className="absolute right-3 top-3 font-black text-[#ffffff1c] text-3xl">VISA</span>
                    <div className="h-5 w-7 bg-amber-400/80 rounded-md"></div>
                    <p className="text-sm tracking-widest font-mono select-all">
                      {cardNumber ? cardNumber.replace(/(.{4})/g, '$1 ') : '•••• •••• •••• ••••'}
                    </p>
                    <div className="flex justify-between items-center font-mono text-[9px] uppercase">
                      <div>
                        <span className="block text-gray-400">{t('Cardholder', 'নাম')}</span>
                        <span className="font-bold tracking-wide">{name || 'GUEST CUSTOMER'}</span>
                      </div>
                      <div className="text-right">
                        <span className="block text-gray-400">{t('Expires', 'মেয়াদ')}</span>
                        <span className="font-bold">{cardExpiry || 'MM/YY'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">{t('Enter CC Number (16-digits)', '১৬-অঙ্কের কার্ড নম্বর দিন')}</label>
                      <input
                        type="tel"
                        maxLength={16}
                        value={cardNumber}
                        onChange={e => setCardNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="4242 4242 4242 4242"
                        className="w-full border border-gray-200 rounded p-2 focus:outline-none focus:border-indigo-600 font-mono tracking-widest text-[#081621]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">{t('Expiry Date', 'মেয়াদ শেষ')}</label>
                        <input
                          type="text"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={e => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="w-full border border-gray-200 rounded p-2 text-center focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-gray-400 font-bold mb-1 uppercase">CVV / CVV2</label>
                        <input
                          type="password"
                          maxLength={3}
                          value={cardCvv}
                          onChange={e => setCardCvv(e.target.value.replace(/\D/g, ''))}
                          placeholder="•••"
                          className="w-full border border-gray-200 rounded p-2 text-center focus:outline-none tracking-widest"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setGatewayOpen(false)}
                      className="flex-1 border text-gray-600 hover:bg-gray-55 p-2.5 font-bold rounded cursor-pointer"
                    >
                      {t('Close', 'বন্ধ করুন')}
                    </button>
                    <button
                      type="button"
                      onClick={handleCardGatewayNext}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white p-2.5 font-bold rounded cursor-pointer"
                    >
                      {t('Authorize Charge', 'পেমেন্ট অনুমোদিত করুন')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
