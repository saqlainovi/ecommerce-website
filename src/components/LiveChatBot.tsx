/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Bot, HelpCircle, CornerDownLeft } from 'lucide-react';
import { Product, ChatMessage } from '../types';

interface LiveChatBotProps {
  products: Product[];
  lang: 'en' | 'bn';
  translations: any;
}

export default function LiveChatBot({ products, lang, translations }: LiveChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const t = (en: string, bn: string) => (lang === 'en' ? en : bn);

  // Initial welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'agent',
          text: translations[lang].chatbotGreetings,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }
  }, [lang, translations, messages.length]);

  // Handle scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const quickQuestionsList = [
    {
      q: t('What is the price of Mini Fan?', 'মিনি ফ্যানের দাম কত BDT?'),
      tag: 'fan'
    },
    {
      q: t('WiFi Repeater specs & delivery charge?', 'ওয়াইফাই রিপিটারের চার্জ কেমন?'),
      tag: 'repeater'
    },
    {
      q: t('Do you have Mini Security Cameras available?', 'মিনি সিকিউরিটি ক্যামেরা কি স্টকে আছে?'),
      tag: 'camera'
    },
    {
      q: t('How to track my order status?', 'আমি অর্ডার ট্র্যাক করব কীভাবে?'),
      tag: 'track'
    }
  ];

  const processResponse = (userInput: string) => {
    setIsTyping(true);
    const text = userInput.toLowerCase();

    let reply = '';
    // Custom responsive matching
    if (text.includes('fan') || text.includes('ফ্যান') || text.includes('বাতাস')) {
      const fan = products.find(p => p.id === 'p1');
      if (fan) {
        reply = t(
          `The ${fan.title} is available for ৳${fan.price} BDT. It features 5 adjustable speed modes and intelligent digital power percentage screen display. It has a real-time rating of 4.8★.`,
          `${fan.titleBn} বর্তমানে মাত্র ৳${fan.price} টাকায় পাওয়া যাচ্ছে। এতে রয়েছে ৫টি গতির মোড এবং ডিজিটাল ডিসপ্লে। গ্রাহক রেটিং ৪.৮★।`
        );
      } else {
        reply = t('Our smart fans are currently out of stock or being updated.', 'দুঃখিত, আমাদের স্মার্ট ফ্যানগুলো বর্তমানে কালেকশনে নেই।');
      }
    } else if (text.includes('repeater') || text.includes('wifi') || text.includes('রিপিটার') || text.includes('ওয়াইফাই') || text.includes('নেটওয়ার্ক')) {
      const rep = products.find(p => p.id === 'p2');
      if (rep) {
        reply = t(
          `Our dual-antenna WiFi repeater is priced at ৳${rep.price} BDT. Offers 300Mbps boost coverage speeds with instant secure WPS configuration setup.`,
          `ডুয়াল-অ্যান্টেনা ওয়াই-ফাই রিপিটারটির বিশেষ অফার দাম ৳${rep.price} টাকা। এটি ৩০০ এমবিপিএস গতি বৃদ্ধি করবে এবং ওয়ান-ক্লিক ডব্লিউপিএস সাপোর্ট করে।`
        );
      }
    } else if (text.includes('camera') || text.includes('cam') || text.includes('ক্যামেরা') || text.includes('সিকিউরিটি')) {
      const cam1 = products.find(p => p.id === 'p3');
      const cam2 = products.find(p => p.id === 'p4');
      reply = t(
        `We have two top-rated security micro-cameras:
1. ${cam1?.title} (৳${cam1?.price}) - 180° rotatable clip camera.
2. ${cam2?.title} (৳${cam2?.price}) - Magnetic smartphone live viewer camera. Which one do you prefer?`,
        `আমাদের কাছে ২ টি সেরা সিকিউরিটি ক্যামেরা রয়েছে:
১. ${cam1?.titleBn} (৳${cam1?.price} টাকা) - ১৮০ ডিগ্রি ঘূর্ণনযোগ্য ক্লিপ ক্যামেরা।
২. ${cam2?.titleBn} (৳${cam2?.price} টাকা) - লাইভ ফিড আইপি ক্যামেরা। আপনার কোনটি পছন্দ?`
      );
    } else if (text.includes('track') || text.includes('অর্ডার') || text.includes('ট্র্যাক')) {
      reply = t(
        'To track your order, please click on the "Track Order" link in the header or visit your Account Profile menu. You can view the live progress stepper tracking from Pending, Confirmed, Shipped, to Delivered!',
        'আপনার অর্ডার ট্র্যাক করতে ওয়েবসাইটের হেডার থেকে "অর্ডার ট্র্যাকিং" অথবা প্রোফাইল সেকশনে যান। সেখানে পেন্ডিং, কনফার্মড, শিফট এবং ডেলিভারির রিয়েল-টাইম লাইভ ট্র্যাকার দেখতে পাবেন!'
      );
    } else if (text.includes('bkash') || text.includes('পেমেন্ট') || text.includes('টাকা') || text.includes('payment') || text.includes('nogod')) {
      reply = t(
        'We support multiple secure paths: Cash on Delivery (COD), bKash Online Wallet payment with mock OTP/PIN security, and reliable Visa / Mastercard Credit cards gateways.',
        'আমরা ক্যাশ অন ডেলিভারি (COD), বিকাশ ই-ওয়ালেট পেমেন্ট (পিন ও ওটিপি এর সাথে) এবং ভিসা/মাস্টারকার্ড ডেবিট কার্ড সাপোর্ট করি।'
      );
    } else if (text.includes('delivery') || text.includes('ডেলিভারি') || text.includes('চার্জ')) {
      reply = t(
        'Our shipping fee is flat ৳60 Inside Dhaka city limits, and ৳120 BDT for any location outside of Dhaka. Cash on delivery is fully supported!',
        'আমাদের শিপিং চার্জ ঢাকা সিটির ভিতরে ফ্ল্যাট ৳৬০ এবং ঢাকার বাহিরে যেকোনো প্রান্তে ৳১২০ টাকা। ক্যাশ অন ডেলিভারি সম্পূর্ণভাবে অ্যাভেলেবল!'
      );
    } else {
      reply = t(
        "Thank you for contacting Desh-Bidesh Store! Our team has received your message and will also follow up. All our products listed in the grid are authentic with ready stock & flat shipping guarantees.",
        "দেশ-বিদেশ স্টোরে যোগাযোগ করার জন্য ধন্যবাদ! আপনার বার্তাটি নথিভুক্ত করা হয়েছে। আমাদের কালেকশনের সব পণ্য আসল, ওয়ারেন্টি সমৃদ্ধ এবং রেডি স্টক গ্যারান্টি যুক্ত।"
      );
    }

    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'agent',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }, 1200);
  };

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    processResponse(textToSend);
  };

  return (
    <div id="live-chat-support-widget" className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          id="chat-trigger-btn"
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ef4a23] text-white shadow-2xl hover:bg-[#d63d19] hover:scale-105 active:scale-95 transition-all duration-300 relative cursor-pointer"
          title="Live Support Chat"
        >
          <MessageSquare className="h-6 w-6 animate-pulse" />
          <span className="absolute -top-1 -right-1 flex h-4 w-4 rounded-full bg-green-500 border-2 border-white">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          </span>
        </button>
      )}

      {/* Responsive Chat Box */}
      {isOpen && (
        <div id="chat-window" className="flex h-[480px] w-[340px] flex-col rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden transition-all duration-300 md:w-[380px] animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#081621] p-4 text-white">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 rounded-full bg-[#ef4a23] flex items-center justify-center font-bold">
                <Bot className="h-5 w-5" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border border-white"></span>
              </div>
              <div>
                <h4 className="text-sm font-semibold tracking-wide">
                  {translations[lang].chatbotTitle}
                </h4>
                <div className="flex items-center gap-1.5">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-ping"></div>
                  <p className="text-[10px] text-gray-300">{t('Agent Online', 'অনলাইন সাহায্য কেন্দ্র')}</p>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1.5 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-3 scrollbar-thin">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#ef4a23] text-white rounded-tr-none'
                      : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  <span className={`block text-[8px] mt-1 text-right ${
                    msg.sender === 'user' ? 'text-orange-200' : 'text-gray-400'
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {/* Simulated Live typing feedback bar */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-400 border border-gray-100 rounded-2xl rounded-tl-none px-4 py-2.5 shadow-sm text-xs flex items-center gap-1 font-medium">
                  <span className="text-[10px]">{t('Agent is typing', 'সহযোগিতা কেন্দ্র লিখছে')}</span>
                  <span className="h-2 w-2 rounded-full bg-gray-300 animate-bounce delay-100"></span>
                  <span className="h-2 w-2 rounded-full bg-gray-300 animate-bounce delay-200"></span>
                  <span className="h-2 w-2 rounded-full bg-gray-300 animate-bounce delay-300"></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef}></div>
          </div>

          {/* Quick suggestions pills */}
          <div className="border-t border-gray-100 bg-white p-2">
            <p className="text-[10px] text-gray-400 px-2 pb-1 font-semibold flex items-center gap-1">
              <HelpCircle className="h-3.5 w-3.5 text-blue-500" />
              {translations[lang].quickQuestions}:
            </p>
            <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-1">
              {quickQuestionsList.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(item.q)}
                  className="rounded-full bg-gray-100 border border-gray-200 text-[10px] text-gray-600 px-2 py-1 select-none text-left cursor-pointer hover:bg-orange-50 hover:text-[#ef4a23] hover:border-orange-200 transition-colors"
                >
                  {item.q}
                </button>
              ))}
            </div>
          </div>

          {/* Form Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputValue);
            }}
            className="flex items-center border-t border-gray-200 bg-white p-3 gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={translations[lang].chatPlaceholder}
              className="flex-1 rounded-lg border border-gray-200 bg-gray-50 p-2.5 text-xs text-gray-800 focus:bg-white focus:border-[#ef4a23] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#081621] text-white hover:bg-[#ef4a23] transition-colors duration-200 disabled:bg-gray-200 disabled:text-gray-400 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
