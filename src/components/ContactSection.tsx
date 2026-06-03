import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

interface ContactSectionProps {
  lang: 'en' | 'bn';
  t: (en: string, bn: string) => string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ lang, t }) => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 4000);
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-150 p-6 md:p-10 shadow-sm space-y-8 animate-in fade-in duration-300">
      <div className="text-center space-y-3.5 max-w-2xl mx-auto select-none">
        <span className="p-2 sm:p-3 bg-[#ef4a23]/10 text-[#ef4a23] rounded-2xl font-bold inline-block text-xl">
          📞
        </span>
        <h2 className="text-lg sm:text-2xl font-black text-[#081621] uppercase tracking-wider">
          {t('Contact Us', 'যোগাযোগ করুন')}
        </h2>
        <p className="text-xs text-gray-400 font-mono">
          {t('Need assistance? Get in touch with our help center or drop a message!', 'যেকোনো সাহায্য, মতামত কিংবা জিজ্ঞাসায় আমাদের লিখুন বা ফোন করুন')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left column: Quick communication channels */}
        <div className="space-y-4 md:col-span-1 select-none">
          <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl space-y-4.5 text-xs text-slate-700">
            <h3 className="font-extrabold text-[#081621] uppercase text-[10px] tracking-widest border-b border-gray-200 pb-2.5">
              {t('Head Office Details', 'যোগাযোগের মাধ্যম')}
            </h3>

            <div className="flex items-start gap-3">
              <MapPin className="h-4.5 w-4.5 text-[#ef4a23] shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-slate-800">{t('Dhaka Flagship Outlet', 'ঢাকা ফ্ল্যাগশিপ আউটলেট')}</p>
                <p className="text-gray-400 mt-1 leading-relaxed">
                  {t('Multiplan Centre, Lv 9, Shop 980-985, Elephant Road, Dhaka, Bangladesh', 'মাল্টিপ্ল্যান সেন্টার, লেভেল ৯, দোকান ৯৮০-৯৮৫, এলিফ্যান্ট রোড, ঢাকা-১২০৫')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-4.5 w-4.5 text-[#ef4a23] shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-slate-800">{t('Hotline Support Phone', 'হটলাইন ফোন নম্বর')}</p>
                <p className="text-gray-400 mt-1 font-mono">+880 1987-654321</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="h-4.5 w-4.5 text-[#ef4a23] shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-slate-800">{t('Corporate Support Email', 'অফিসিয়াল ইমেইল')}</p>
                <p className="text-gray-400 mt-1 font-mono">support@ovi-gadgets.com.bd</p>
              </div>
            </div>
          </div>

          {/* Business hours info */}
          <div className="p-4 bg-orange-50/20 border border-orange-100 rounded-2xl text-[11px] leading-relaxed select-none text-slate-600">
            <p className="font-black text-[#ef4a23] uppercase text-[8px] tracking-widest mb-1">⏰ {t('Customer Hours', 'সেবার সময়সূচী')}</p>
            <p className="font-bold">{t('Saturday to Thursday: 10:00 AM - 8:00 PM', 'শনিবার থেকে বৃহস্পতিবার: সকাল ১০:০০ টা - রাত ৮:০০ টা')}</p>
            <p className="text-gray-500 font-medium">{t('Live Chat Bot runs 24 hours including delivery holidays.', 'সাপোর্ট চ্যাটবট ছুটির দিনসহ ২৪ ঘণ্টা সার্বক্ষণিক সচল রয়েছে।')}</p>
          </div>
        </div>

        {/* Middle/Right columns: Interactive Email Contact form */}
        <div className="md:col-span-2 bg-slate-50 border border-slate-100 p-6 rounded-3xl relative">
          {submitted ? (
            <div className="absolute inset-0 bg-white/95 rounded-3xl z-10 flex flex-col items-center justify-center text-center p-6 space-y-3.5 select-none animate-in fade-in">
              <span className="text-4xl">📧</span>
              <h4 className="font-black text-emerald-700 text-sm uppercase tracking-wide">
                {t('Message Transmitted Safely!', 'আপনার বার্তা সফলভাবে পাঠানো হয়েছে!')}
              </h4>
              <p className="text-xs text-slate-555 max-w-sm font-semibold leading-relaxed">
                {t(
                  'Thank you for reaching out! Our client help desk team will review your comments and reply back via email within the next 4-8 hours.',
                  'আমাদের সাথে যোগাযোগ করার জন্য ধন্যবাদ! আপনার মেইলের উত্তর আগামী ৪-৮ ঘণ্টার মধ্যে মেইল ইনবক্সে পেয়ে যাবেন।'
                )}
              </p>
              <div className="h-1.5 w-24 bg-emerald-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 animate-pulse w-full"></div>
              </div>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs select-text">
            <h3 className="font-extrabold text-[#081621] text-sm tracking-tight border-b border-gray-250/50 pb-2 mb-2 select-none">
              ✉️ {t('Send a Quick Message', 'যেকোনো মতামত কিংবা জরুরি জিজ্ঞাসা জানান')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-550 font-extrabold mb-1">{t('Your Name', 'আপনার নাম')} <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ovi Ahmed"
                  className="w-full border rounded-lg p-2 focus:outline-none bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-gray-550 font-extrabold mb-1">{t('Your Email Address', 'আপনার ইমেইল')} <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. ovi@example.com"
                  className="w-full border rounded-lg p-2 focus:outline-none bg-white font-mono font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-550 font-extrabold mb-1">{t('Message Topic / Subject', 'বিষয়/টপিক')} <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                value={formData.subject}
                onChange={e => setFormData({ ...formData, subject: e.target.value })}
                placeholder="e.g. Delivery status enquiry / Official Dealership inquiry"
                className="w-full border rounded-lg p-2 focus:outline-none bg-white font-medium"
              />
            </div>

            <div>
              <label className="block text-gray-550 font-extrabold mb-1">{t('Your Message Body', 'বার্তার বিবরণ')} <span className="text-red-500">*</span></label>
              <textarea
                rows={4}
                required
                value={formData.message}
                onChange={e => setFormData({ ...formData, message: e.target.value })}
                placeholder={t('Type your detailed enquiries here...', 'এখানে বিস্তারিত লিখুন...')}
                className="w-full border rounded-lg p-2 focus:outline-none bg-white font-medium"
              />
            </div>

            <button
              type="submit"
              className="bg-[#081621] hover:bg-[#ef4a23] text-white font-black px-5 py-3 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase text-[10px]"
            >
              <Send className="h-3.5 w-3.5" />
              {t('Send Message Now', 'বার্তা পাঠান')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
