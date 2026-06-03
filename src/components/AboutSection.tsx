import React from 'react';

interface AboutSectionProps {
  lang: 'en' | 'bn';
  t: (en: string, bn: string) => string;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ lang, t }) => {
  return (
    <div className="bg-white rounded-3xl border border-gray-150 p-6 md:p-10 shadow-sm space-y-8 animate-in fade-in duration-300">
      <div className="text-center space-y-3.5 max-w-2xl mx-auto select-none">
        <span className="p-2 sm:p-3 bg-[#ef4a23]/10 text-[#ef4a23] rounded-2xl font-bold inline-block text-xl">
          🏢
        </span>
        <h2 className="text-lg sm:text-2xl font-black text-[#081621] uppercase tracking-wider">
          {t('About Our Company', 'আমাদের কোম্পানি পরিচিতি')}
        </h2>
        <p className="text-xs text-gray-400 font-mono">
          {t('A Legacy of Premium Tech and Consumer Electronics in Bangladesh', 'বাংলাদেশে উন্নত প্রযুক্তির বিশ্বস্ত গ্যাজেট সেবাদাতা')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-4">
        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <h3 className="font-extrabold text-sm text-[#081621]">
            {t('Who We Are', 'আমরা কে এবং আমাদের লক্ষ্য')}
          </h3>
          <p>
            {t(
              'Established in 2020, our brand has grown into the leading e-commerce platform for tech enthusiasts, gamers, and builders seeking premium computer hardware and accessories in Bangladesh.',
              '২০২০ সালে পথচলা শুরু করে আমাদের ব্র্যান্ড আজ বাংলাদেশের টেকপ্রেমী, গেমার এবং পিসি নির্মাতাদের কাছে একটি অন্যতম নির্ভরযোগ্য গন্তব্যে পরিণত হয়েছে। আমরা সবসময় গুণগত মান রক্ষা করতে দায়বদ্ধ।'
            )}
          </p>
          <p>
            {t(
              'We handpick authentic items with direct importer warranties, ensuring that our customers receive only standard items alongside unmatched customer support, nationwide delivery, and active loyalty rewards.',
              'আমরা প্রতিটি গ্যাজেট সরাসরি আমদানিকারকের ওয়ারেন্টি সহ প্রদান করি, যা আমাদের গ্রাহকদের সর্বোচ্চ মান ও দীর্ঘস্থায়ী সেবার নিশ্চয়তা দেয়। সাথে রয়েছে দ্রুততম কুরিয়ার ডেলিভারি ও আকর্ষণীয় লয়্যালটি পয়েন্ট।'
            )}
          </p>
          <div className="p-4 bg-orange-50/40 border border-orange-100 rounded-2xl">
            <p className="font-extrabold text-[#ef4a23] uppercase text-[10px] tracking-wider mb-1">
              🌟 {t('Premium Loyalty Program', 'প্রিমিয়াম লয়্যালটি প্রোগ্রাম')}
            </p>
            <p className="text-gray-500 font-semibold leading-relaxed">
              {t(
                'Earn virtual gold coins on every verified purchase or feedback product review and redeem them for real cash discount coupons inside your profile wallet dashboard!',
                'প্রকৃত ডিভাইস ক্রয়ের পর পেজে এসে রিভিও দিয়ে লাইভ ছবি আপলোড করলেই সাথে সাথে পেয়ে যান ৩০ লয়্যালটি কয়েন! যা কুপন কোড বানিয়ে ক্যাশ ডিসকাউন্ট পেতে ব্যবহার করতে পারেন সহজে।'
              )}
            </p>
          </div>
        </div>

        <div className="relative rounded-3xl overflow-hidden border border-gray-150 h-64 sm:h-80 shadow-md">
          <img
            src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&q=80"
            alt="Our Tech Team Workspace"
            className="w-full h-full object-cover filter brightness-[0.8]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081621] via-transparent to-transparent opacity-60"></div>
          <div className="absolute bottom-4 left-4 text-white z-10 select-none">
            <p className="font-mono text-[9px] uppercase tracking-wider text-orange-400 font-black">{t('Est. 2020', 'শুরু ২০২০ সালে')}</p>
            <h4 className="font-black text-xs">{t('Serving 10,000+ Satisfied Handsets & Accessories Buyers', '১০,০০০+ হ্যাপি টেক গ্রাহকদের সেবা')}</h4>
          </div>
        </div>
      </div>

      {/* Corporate Value Pillars */}
      <div className="border-t border-gray-100 pt-8">
        <h3 className="font-extrabold text-[#081621] text-xs uppercase tracking-widest text-center mb-6">{t('Our Core Value Commitments', 'আমাদের প্রধান মূলমন্ত্র')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-center select-none">
          <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
            <span className="text-2xl">⚡</span>
            <h4 className="font-black text-slate-800">{t('Express Courier Delivery', 'সবচেয়ে দ্রুততম ডেলিভারি')}</h4>
            <p className="text-gray-400 text-[11px] leading-relaxed">{t('We dispatch within 24 hours of confirmation.', 'অর্ডার নিশ্চিত করার ২৪ ঘণ্টার মধ্যে আমরা কুরিয়ারে বুকিং করি।')}</p>
          </div>
          <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
            <span className="text-2xl">🛡️</span>
            <h4 className="font-black text-slate-800">{t('Genuine Official Warranty', 'শতভাগ অরিজিনাল ওয়ারেন্টি')}</h4>
            <p className="text-gray-400 text-[11px] leading-relaxed">{t('All devices are protected with valid brands cover.', 'আমদানিকারকের সরাসরি ব্র্যান্ড ওয়ারেন্টির শতভাগ নিশ্চয়তা।')}</p>
          </div>
          <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
            <span className="text-2xl">🛠️</span>
            <h4 className="font-black text-slate-800">{t('24/7 AI & Live Support', 'চব্বিশ ঘণ্টা লাইভ কাস্টমার সাপোর্ট')}</h4>
            <p className="text-gray-400 text-[11px] leading-relaxed">{t('Our intelligent NLP and live experts are always online.', 'যেকোনো জিজ্ঞাসায় সাহায্য করতে আমাদের সাপোর্ট চ্যাটবট সর্বদা প্রস্তুত।')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
