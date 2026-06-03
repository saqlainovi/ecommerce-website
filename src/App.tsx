/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, FormEvent } from 'react';
import { 
  ShoppingCart, Star, Heart, Edit3, Check, X, Plus, LogIn, MapPin, 
  Bell, Search, ChevronRight, BarChart3, HelpCircle, Eye, RefreshCw, 
  Wind, Wifi, Camera, Home, Activity, Trash2, SlidersHorizontal, CheckCircle2,
  Coins, Share2, Award, Gift, Phone, User, Tag
} from 'lucide-react';
import { Product, Category, Review, Order, OrderStatus, UserProfile } from './types';
import { CATEGORIES, INITIAL_PRODUCTS, INITIAL_REVIEWS, PRESET_AVATARS, TRANSLATIONS } from './mockData';
import LiveChatBot from './components/LiveChatBot';
import CheckoutSection from './components/CheckoutSection';
import AdminPanel from './components/AdminPanel';
import AuthPanel from './components/AuthPanel';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { dbAPI, authAPI, isFirebaseActive } from './firebase';

const getEmbedVideoUrl = (url: string | undefined): { type: 'youtube' | 'vimeo' | 'direct' | 'none', src: string } => {
  if (!url) return { type: 'none', src: '' };
  
  const trimUrl = url.trim();
  if (!trimUrl) return { type: 'none', src: '' };

  // YouTube checks
  if (trimUrl.includes('youtube.com') || trimUrl.includes('youtu.be')) {
    let videoId = '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = trimUrl.match(regExp);
    if (match && match[2].length === 11) {
      videoId = match[2];
    }
    return {
      type: 'youtube',
      src: videoId ? `https://www.youtube.com/embed/${videoId}` : trimUrl
    };
  }

  // Vimeo checks
  if (trimUrl.includes('vimeo.com')) {
    const regExp = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/;
    const match = trimUrl.match(regExp);
    if (match && match[3]) {
      return {
        type: 'vimeo',
        src: `https://player.vimeo.com/video/${match[3]}`
      };
    }
  }

  // Direct MP4 / general video
  return {
    type: 'direct',
    src: trimUrl
  };
};

export default function App() {
  // --- Persistent Storage Hook binders ---
  const [lang, setLang] = useState<'en' | 'bn'>(() => {
    const saved = localStorage.getItem('desh_bidesh_lang');
    return (saved === 'en' || saved === 'bn') ? saved : 'en'; // default to English
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('desh_bidesh_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('desh_bidesh_categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('desh_bidesh_reviews');
    return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('desh_bidesh_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('desh_bidesh_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.coins === undefined) parsed.coins = 150;
        return parsed;
      } catch (e) {
        // Fallback
      }
    }
    return {
      name: 'Ovi Ahmed',
      email: 'ovi.softt@gmail.com',
      phone: '01712345678',
      profilePic: '🧑',
      deliveryAddress: 'Mirpur-10, Dhaka-1216',
      authenticated: false,
      coins: 150
    };
  });

  // Keep user profile in sync with local storage
  useEffect(() => {
    localStorage.setItem('desh_bidesh_profile', JSON.stringify(profile));
  }, [profile]);

  const handleLogout = () => {
    setProfile({
      name: 'Ovi Ahmed',
      email: 'ovi.softt@gmail.com',
      phone: '01712345678',
      profilePic: '🧑',
      deliveryAddress: 'Mirpur-10, Dhaka-1216',
      authenticated: false,
      role: 'client',
      coins: 150
    });
    addSysNotification("Signed out successfully of account.", "অ্যাকাউন্ট থেকে সফলভাবে লগআউট করা হয়েছে।");
    playNotifySound();
    setActivePage('shop');
  };

  const handleLoginSuccess = (userProfile: UserProfile) => {
    setProfile(userProfile);
    addSysNotification(`Welcome, ${userProfile.name}!`, `স্বাগতম, ${userProfile.name}! অ্যাকাউন্টে প্রবেশ সফল।`);
    if (userProfile.role === 'admin') {
      setActivePage('admin');
    } else {
      setActivePage('shop');
    }
    playNotifySound();
  };

  // Listen to Real Firebase Google Auth sessions
  useEffect(() => {
    const unsubscribe = authAPI.onAuthChanged((firebaseUser) => {
      if (firebaseUser) {
        console.log("Firebase Auth User Detected in UI:", firebaseUser);
        setProfile(prev => {
          const updated = {
            ...prev,
            name: firebaseUser.displayName || prev.name || 'Google User',
            email: firebaseUser.email || prev.email || '',
            profilePic: firebaseUser.photoURL || prev.profilePic || '🧑',
            authenticated: true,
            provider: 'google' as const
          };
          localStorage.setItem('desh_bidesh_profile', JSON.stringify(updated));
          return updated;
        });
      } else {
        console.log("No Firebase Session or user signed out.");
        setProfile(prev => {
          const updated = {
            ...prev,
            authenticated: false,
            provider: undefined
          };
          localStorage.setItem('desh_bidesh_profile', JSON.stringify(updated));
          return updated;
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('desh_bidesh_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [profileTab, setProfileTab] = useState<'orders' | 'wishlist' | 'coins'>('orders');
  const [unlockedCoupons, setUnlockedCoupons] = useState<string[]>(() => {
    const saved = localStorage.getItem('desh_bidesh_unlocked_coupons');
    return saved ? JSON.parse(saved) : [];
  });
  const [appliedPromo, setAppliedPromo] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('desh_bidesh_unlocked_coupons', JSON.stringify(unlockedCoupons));
  }, [unlockedCoupons]);

  const [notifications, setNotifications] = useState<{ id: string; text: string; textBn: string; read: boolean; time: string }[]>(() => {
    const saved = localStorage.getItem('desh_bidesh_notifications');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'n1', text: 'Welcome to Desh-Bidesh Store! Flat delivery rates for electronics.', textBn: 'দেশ-বিদেশ স্টোরে আপনাকে স্বাগতম! গ্যাজেটের ওপর বিশেষ ছাড় চলছে।', read: false, time: 'Just Now' }
    ];
  });

  // --- Client Side State monitors ---
  const [cart, setCart] = useState<{ item: Product; quantity: number; color?: string }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(5000);
  const [stockFilterOnly, setStockFilterOnly] = useState<boolean>(false);
  const [ratingFilter, setRatingFilter] = useState<number>(0);

  // Layout Router monitors
  const [activePage, setActivePage] = useState<'shop' | 'checkout' | 'profile' | 'admin' | 'order-track'>('shop');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedProductReviewTab, setSelectedProductReviewTab] = useState<'specs' | 'reviews'>('specs');
  
  // Custom Compare list
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [compareTableOpen, setCompareTableOpen] = useState(false);

  // Drawers and Dropdown open hooks
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Detail Screen Reviews submission states
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerScore, setReviewerScore] = useState(5);
  const [reviewerComment, setReviewerComment] = useState('');
  const [reviewerImage, setReviewerImage] = useState('');

  // Daily countdown timer remaining
  const [countdown, setCountdown] = useState({ hr: 0, min: 0, sec: 0 });

  // Notice alerts, Custom logo branding and Slide height/layout themes
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('desh_bidesh_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'light';
  });

  const [noticeSettings, setNoticeSettings] = useState(() => {
    const saved = localStorage.getItem('desh_bidesh_notice');
    return saved ? JSON.parse(saved) : {
      textEn: "📢 FLASH OFFER: Get 30 Wallet Coin Points instantly by submitting review comments with gadget pictures on purchased items!",
      textBn: "📢 ক্যাশব্যাক ও কয়েন অফার: ড্যাশবোর্ড বা কেনাকাটার পর ছবি আপলোড করে রিভিউ লিখলে ওয়ালেটে পাবেন ৩০ বোনাস পয়েন্ট!",
      active: true
    };
  });

  const [shopLogo, setShopLogo] = useState(() => {
    const saved = localStorage.getItem('desh_bidesh_logo');
    return saved ? JSON.parse(saved) : {
      text: "Desh-Bidesh Store",
      subEn: "Local & Global Gadget Connection",
      subBn: "লোকাল ও গ্লোবাল গ্যাজেট কানেকশন",
      emoji: "Desh"
    };
  });

  const [bannerSettings, setBannerSettings] = useState(() => {
    const saved = localStorage.getItem('desh_bidesh_banner_settings');
    return saved ? JSON.parse(saved) : {
      textPosition: 'left',
      heightPreset: 'default',
      gradientPreset: 'desh-dark'
    };
  });

  // Keep theme & configs in sync with storage
  useEffect(() => {
    localStorage.setItem('desh_bidesh_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_theme', themeMode);
  }, [themeMode]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_notice', JSON.stringify(noticeSettings));
  }, [noticeSettings]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_logo', JSON.stringify(shopLogo));
  }, [shopLogo]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_banner_settings', JSON.stringify(bannerSettings));
  }, [bannerSettings]);

  // Home Screen Carousel Slides (dynamic state backed by localStorage / Firebase)
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [carouselDeals, setCarouselDeals] = useState<{ id: string; en: string; bn: string; code: string; [key: string]: string }[]>(() => {
    const saved = localStorage.getItem('desh_bidesh_carousel');
    return saved ? JSON.parse(saved) : [
      { id: 'b1', en: 'Mega Gadget Fiesta! Up to 40% OFF on Security IP Cameras', bn: 'রিয়েল স্পেশাল মেগা উৎসব! সিকিউরিটি মিনি ক্যামেরায় ৪০% পর্যন্ত ডিসকাউন্ট', code: 'CAM40' },
      { id: 'b2', en: 'Stay Cool this Summer! USB Rechargeable Fans from ৳790 BDT', bn: 'গ্রীষ্মের তীব্র গরমে স্বস্তি! চার্জেবল স্মার্ট ফ্যান মাত্র ৳৭৯০ টাকা থেকে শুরু', code: 'WIND15' }
    ];
  });

  // --- Firebase Cloud Hydrator (Boots up state from Firestore or seats mock data) ---
  useEffect(() => {
    async function loadDataFromFirebase() {
      try {
        console.log("Loading datasets from Firebase cloud database if online...");
        
        // 1. Categories
        const fbCategories = await dbAPI.getCategories();
        if (fbCategories && fbCategories.length > 0) {
          setCategories(fbCategories);
        } else {
          // Hydrate Firebase with initial mock categories on first launch
          for (const cat of CATEGORIES) {
            await dbAPI.setCategory(cat);
          }
        }

        // 2. Products
        const fbProducts = await dbAPI.getProducts();
        if (fbProducts && fbProducts.length > 0) {
          setProducts(fbProducts);
        } else {
          // Hydrate Firestore with initial mockup products on first launch
          for (const prod of INITIAL_PRODUCTS) {
            await dbAPI.setProduct(prod);
          }
        }

        // 3. Reviews
        const fbReviews = await dbAPI.getReviews();
        if (fbReviews && fbReviews.length > 0) {
          setReviews(fbReviews);
        } else {
          for (const rev of INITIAL_REVIEWS) {
            await dbAPI.setReview(rev);
          }
        }

        // 4. Orders
        const fbOrders = await dbAPI.getOrders();
        if (fbOrders) {
          setOrders(fbOrders);
        }

        // 5. Slide Carousel Banners
        const fbDeals = await dbAPI.getCarouselDeals();
        if (fbDeals && fbDeals.length > 0) {
          setCarouselDeals(fbDeals);
        } else {
          const initialDeals = [
            { id: 'b1', en: 'Mega Gadget Fiesta! Up to 40% OFF on Security IP Cameras', bn: 'রিয়েল স্পেশাল মেগা উৎসব! সিকিউরিটি মিনি ক্যামেরায় ৪০% পর্যন্ত ডিসকাউন্ট', code: 'CAM40' },
            { id: 'b2', en: 'Stay Cool this Summer! USB Rechargeable Fans from ৳790 BDT', bn: 'গ্রীষ্মের তীব্র গরমে স্বস্তি! চার্জেবল স্মার্ট ফ্যান মাত্র ৳৭৯০ টাকা থেকে শুরু', code: 'WIND15' }
          ];
          for (const d of initialDeals) {
            await dbAPI.setCarouselDeal(d);
          }
        }
      } catch (err) {
        console.warn("Could not sync Firestore data, offline localstorage features will keep running.", err);
      }
    }
    loadDataFromFirebase();
  }, []);

  // Sync to database and localStorage
  useEffect(() => {
    localStorage.setItem('desh_bidesh_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('desh_bidesh_carousel', JSON.stringify(carouselDeals));
  }, [carouselDeals]);

  // Audio synthesizer alerts
  const playNotifySound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5
      
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.log("Audio block", e);
    }
  };

  // Carousel slider effect loop (safely handles zero or more active banners)
  useEffect(() => {
    if (carouselDeals.length <= 1) {
      setCarouselIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setCarouselIndex(prev => (prev + 1) % carouselDeals.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [carouselDeals.length]);

  // Hot Deal countdown clock re-calculator
  useEffect(() => {
    const calcTime = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 1000);
      const diffMs = endOfDay.getTime() - now.getTime();
      
      if (diffMs > 0) {
        const hr = Math.floor(diffMs / (1000 * 60 * 60));
        const min = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const sec = Math.floor((diffMs % (1000 * 60)) / 1000);
        setCountdown({ hr, min, sec });
      }
    };
    calcTime();
    const interval = setInterval(calcTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const t = (en: string, bn: string) => (lang === 'en' ? en : bn);

  // --- Dynamic Operations ---
  const handleAddToCart = (product: Product, selectColor?: string) => {
    if (product.stock === 0) {
      alert(t('This item is currently out of stock.', 'দুঃখিত, এই পণ্যটি স্টক আউট রয়েছে।'));
      return;
    }
    setCart(prev => {
      const exists = prev.find(i => i.item.id === product.id && i.color === selectColor);
      if (exists) {
        return prev.map(i => (i.item.id === product.id && i.color === selectColor) ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { item: product, quantity: 1, color: selectColor || product.colors?.[0] }];
    });
    
    // Add real-time Notification alert
    addSysNotification(
      `Added "${product.title}" to cart successfully.`,
      `কার্টে চমৎকার পণ্য "${product.titleBn}" সফলভাবে যোগ হয়েছে।`
    );
    setCartDrawerOpen(true);
    playNotifySound();
  };

  const handleUpdateCartQty = (idx: number, adjust: number) => {
    setCart(prev => {
      const target = prev[idx];
      const newQty = target.quantity + adjust;
      if (newQty <= 0) {
        return prev.filter((_, i) => i !== idx);
      }
      if (newQty > target.item.stock) {
        alert(t(`Cannot exceed available stock limit (${target.item.stock} pieces).`, `স্টকে থাকা সর্বমোট পরিমাণের বেশি অর্ডারযোগ্য নয় (${target.item.stock} পিস)।`));
        return prev;
      }
      return prev.map((item, i) => i === idx ? { ...item, quantity: newQty } : item);
    });
    playNotifySound();
  };

  const handleToggleWishlist = (id: string, nameEn: string, nameBn: string) => {
    setWishlist(prev => {
      if (prev.includes(id)) {
        addSysNotification(`Removed "${nameEn}" from wishlist.`, `উইশলিস্ট থেকে "${nameBn}" বাতিল করা হয়েছে।`);
        return prev.filter(i => i !== id);
      } else {
        addSysNotification(`Added "${nameEn}" to wishlist.`, `উইশলিস্টে "${nameBn}" যোগ করা হয়েছে।`);
        playNotifySound();
        return [...prev, id];
      }
    });
  };

  const addSysNotification = (text: string, textBn: string) => {
    setNotifications(prev => [
      { id: Date.now().toString(), text, textBn, read: false, time: t('Just Now', 'এইমাত্র') },
      ...prev
    ]);
  };

  // Compare Handler
  const handleToggleCompare = (product: Product) => {
    if (compareList.find(p => p.id === product.id)) {
      setCompareList(prev => prev.filter(p => p.id !== product.id));
    } else {
      if (compareList.length >= 3) {
        alert(TRANSLATIONS[lang].compareLimit);
        return;
      }
      setCompareList(prev => [...prev, product]);
      setCompareTableOpen(true);
      playNotifySound();
    }
  };

  // Place Order Action Gateway bridge
  const handlePlaceOrder = (shipping: any, paymentMethod: string) => {
    const orderItems = cart.map(c => ({
      productId: c.item.id,
      quantity: c.quantity,
      price: c.item.price,
      color: c.color
    }));

    const newOrder: Order = {
      id: 'DB' + Math.floor(1000 + Math.random() * 9000),
      items: orderItems,
      customerName: shipping.name,
      customerEmail: shipping.email,
      customerPhone: shipping.phone,
      deliveryAddress: shipping.address,
      gpsCoords: shipping.gpsCoords,
      totalAmount: grandTotal,
      paymentMethod: paymentMethod,
      status: 'pending',
      statusHistory: [
        {
          status: 'pending',
          timestamp: new Date().toISOString(),
          note: 'Your order was successfully transmitted and is pending confirmation.',
          noteBn: 'আপনার অর্ডার সফলভাবে গৃহীত হয়েছে এবং অনুমোদনের অপেক্ষায় আছে।'
        }
      ],
      createdAt: new Date().toISOString()
    };

    // Update stocks
    setProducts(prevProducts => {
      return prevProducts.map(p => {
        const cartMatch = cart.find(c => c.item.id === p.id);
        if (cartMatch) {
          const updatedStock = Math.max(0, p.stock - cartMatch.quantity);
          const updatedProd = {
            ...p,
            stock: updatedStock,
            available: updatedStock > 0
          };
          dbAPI.setProduct(updatedProd); // Write updated product stock to cloud!
          return updatedProd;
        }
        return p;
      });
    });

    setOrders(prev => [newOrder, ...prev]);
    dbAPI.setOrder(newOrder); // Write order to cloud!
    setCart([]); // Clear cart
    setAppliedPromo(''); // Clear checkout promo code
    
    // Earn coins dynamically on purchase (1 coin for every 10 taka spent)
    const earnedCoins = Math.max(5, Math.floor(grandTotal / 10));
    setProfile(prev => ({
      ...prev,
      deliveryAddress: shipping.address || prev.deliveryAddress,
      phone: shipping.phone || prev.phone,
      coins: (prev.coins ?? 150) + earnedCoins
    }));

    // Add Alert notification
    addSysNotification(
      `Order ${newOrder.id} created! Earned +${earnedCoins} Loyalty Coins.`,
      `আপনার অর্ডার ${newOrder.id} সফল হয়েছে এবং অ্যাকাউন্ট ওয়ালেটে +${earnedCoins} পয়েন্ট যোগ হয়েছে।`
    );

    setActivePage('profile');
    setProfileTab('orders'); // Open orders tab instantly
    playNotifySound();
  };

  // Admin orders modifier
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus, note: string, noteBn: string) => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        addSysNotification(
          `Order ${orderId} tracking status updated to: ${status.toUpperCase()}.`,
          `অর্ডার ${orderId} এর কুরিয়ার শিপমেন্ট স্ট্যাটাস পরিবর্তন হয়েছে: ${status.toUpperCase()}`
        );
        playNotifySound();
        const updated = {
          ...order,
          status,
          statusHistory: [
            ...order.statusHistory,
            { status, timestamp: new Date().toISOString(), note, noteBn }
          ]
        };
        dbAPI.setOrder(updated); // Sync updated order state to cloud!
        return updated;
      }
      return order;
    }));
  };

  // Detail screen review compiler loader
  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    if (!reviewerName.trim() || !reviewerComment.trim()) {
      alert(t('Please provide your name and message.', 'দয়া করে নাম এবং মন্তব্য পূরণ করুন।'));
      return;
    }

    const newRev: Review = {
      id: 'rev_' + Date.now(),
      productId: selectedProduct.id,
      userName: reviewerName,
      rating: reviewerScore,
      comment: reviewerComment,
      image: reviewerImage || undefined,
      createdAt: new Date().toISOString()
    };

    const updatedReviews = [newRev, ...reviews];
    setReviews(updatedReviews);
    dbAPI.setReview(newRev); // Write new review comment to cloud!

    // Recalculate average star reviews count
    setProducts(prev => prev.map(p => {
      if (p.id === selectedProduct.id) {
        const itemReviews = updatedReviews.filter(r => r.productId === p.id);
        const avgScore = Number((itemReviews.reduce((sum, r) => sum + r.rating, 0) / itemReviews.length).toFixed(1));
        const updatedProd = {
          ...p,
          rating: avgScore,
          reviewsCount: itemReviews.length
        };
        dbAPI.setProduct(updatedProd); // Write modified star level calculation to cloud!
        return updatedProd;
      }
      return p;
    }));

    // Trigger details modal reload
    setSelectedProduct(prev => {
      if (!prev) return null;
      const itemReviews = updatedReviews.filter(r => r.productId === prev.id);
      const avgScore = Number((itemReviews.reduce((sum, r) => sum + r.rating, 0) / itemReviews.length).toFixed(1));
      return {
        ...prev,
        rating: avgScore,
        reviewsCount: itemReviews.length
      };
    });

    setReviewerName('');
    setReviewerComment('');
    setReviewerImage('');
    
    // Earn 30 Coins bonus!
    setProfile(prev => ({ ...prev, coins: (prev.coins ?? 0) + 30 }));

    addSysNotification(
      `Earned 30 Coins! Review added to "${selectedProduct.title}".`,
      `৩০ কয়েন বোনাস পেয়েছেন! "${selectedProduct.titleBn}" পণ্যের রিভিউ যুক্ত হয়েছে।`
    );
    playNotifySound();
  };

  // --- Filtering calculations ---
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchQuery = 
        searchQuery.trim() === '' ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.titleBn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.descriptionBn.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
      const matchPrice = p.price <= maxPriceFilter;
      const matchStock = !stockFilterOnly || p.stock > 0;
      const matchRating = p.rating >= ratingFilter;

      return matchQuery && matchCategory && matchPrice && matchStock && matchRating;
    });
  }, [products, searchQuery, selectedCategory, maxPriceFilter, stockFilterOnly, ratingFilter]);

  // Invoice calculations
  const cartSubtotal = cart.reduce((sum, i) => sum + i.item.price * i.quantity, 0);
  const baseDeliveryCharge = cartSubtotal > 0 ? (profile.deliveryAddress.toLowerCase().includes('dhaka') ? 60 : 120) : 0;
  const deliveryCharge = appliedPromo === 'FREEDEL' ? 0 : baseDeliveryCharge;
  
  const promoDiscount = useMemo(() => {
    if (appliedPromo === 'DISCOUNT50') return 50;
    if (appliedPromo === 'DISCOUNT100') return 100;
    return 0;
  }, [appliedPromo]);

  const grandTotal = Math.max(0, cartSubtotal + deliveryCharge - promoDiscount);

  return (
    <div className={`transition-colors duration-300 min-h-screen font-sans ${themeMode === 'dark' ? 'bg-[#121c2c] text-[#f1f5f9]' : 'bg-[#f2f4f8] text-slate-900'}`}>
      
      {/* 1. Header Toolbar layout */}
      <header className="bg-[#081621] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4 select-none">
          {/* Logo */}
          <div className="flex items-center justify-between w-full md:w-auto">
            <div
              onClick={() => { setActivePage('shop'); setSelectedProduct(null); }}
              className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 active:scale-98 transition-all"
            >
              {shopLogo.imageUrl ? (
                <div className="h-10 w-10 rounded-xl overflow-hidden border border-gray-700 bg-white shadow flex items-center justify-center shrink-0">
                  <img src={shopLogo.imageUrl} className="h-full w-full object-contain" alt="Shop Brand Logo" referrerPolicy="no-referrer" />
                </div>
              ) : (
                <div className="h-10 w-10 flex items-center justify-center bg-[#ef4a23] rounded-xl font-black text-white text-[10px] uppercase tracking-tighter shadow shrink-0">
                  {shopLogo.emoji}
                </div>
              )}
              <div>
                <h1 className="text-base font-bold tracking-tight leading-none text-white flex items-center">
                  {shopLogo.text}
                  <span className="text-[#ef4a23] ml-1">.BD</span>
                </h1>
                <p className="text-[10px] text-gray-400 font-mono mt-0.5">{lang === 'en' ? shopLogo.subEn : shopLogo.subBn}</p>
              </div>
            </div>

            {/* Language toggle on Mobile */}
            <div className="flex items-center gap-1.5 md:hidden">
              <div className="flex bg-gray-950 border border-gray-800 p-0.5 rounded-lg select-none">
                <button
                  type="button"
                  onClick={() => { setLang('en'); playNotifySound(); }}
                  className={`px-2 py-1 text-[9px] font-black rounded ${lang === 'en' ? 'bg-[#ef4a23] text-white shadow' : 'text-gray-400 hover:text-white'}`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => { setLang('bn'); playNotifySound(); }}
                  className={`px-2 py-1 text-[9px] font-black rounded ${lang === 'bn' ? 'bg-[#ef4a23] text-white shadow' : 'text-gray-400 hover:text-white'}`}
                >
                  বাংলা
                </button>
              </div>
            </div>
          </div>

          {/* Search bar widget */}
          <div className="w-full md:max-w-md flex relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                if (activePage !== 'shop') {
                  setActivePage('shop');
                  setSelectedProduct(null);
                }
              }}
              placeholder={TRANSLATIONS[lang].searchPlaceholder}
              className="w-full text-xs p-3 pl-4 rounded-xl text-gray-800 bg-gray-50 border-0 focus:bg-white focus:outline-none placeholder-gray-400 select-all pr-10 shadow-inner"
            />
            <Search className="absolute right-3.5 top-3 text-gray-400 h-4 w-4" />
          </div>

          {/* Navigation Action icons Bar */}
          <div className="flex items-center gap-4.5 justify-center w-full md:w-auto font-sans text-xs">
            {/* Segmented Language Selector Desktop */}
            <div className="hidden md:flex bg-gray-950 border border-gray-800 p-0.5 rounded-xl select-none items-center">
              <button
                type="button"
                onClick={() => { setLang('en'); playNotifySound(); }}
                className={`px-3.5 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-[#ef4a23] text-white shadow-md' : 'text-gray-400 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => { setLang('bn'); playNotifySound(); }}
                className={`px-3.5 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                  lang === 'bn' ? 'bg-[#ef4a23] text-white shadow-md' : 'text-gray-400 hover:text-white'
                }`}
              >
                বাংলা
              </button>
            </div>

            {/* Segmented Theme Selector Desktop (Day / Night) */}
            <div className="flex bg-gray-950 border border-gray-800 p-0.5 rounded-xl select-none items-center">
              <button
                type="button"
                onClick={() => { setThemeMode('light'); playNotifySound(); }}
                className={`p-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
                  themeMode === 'light' ? 'bg-amber-400 text-[#081621] font-extrabold shadow-sm' : 'text-gray-400 hover:text-amber-400'
                }`}
                title="Suns Day Mode"
              >
                ☀️ {lang === 'en' ? 'Day' : 'দিন'}
              </button>
              <button
                type="button"
                onClick={() => { setThemeMode('dark'); playNotifySound(); }}
                className={`p-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
                  themeMode === 'dark' ? 'bg-indigo-600 text-white font-extrabold shadow-sm' : 'text-gray-400 hover:text-indigo-400'
                }`}
                title="Cosmic Night Mode"
              >
                🌙 {lang === 'en' ? 'Night' : 'রাত'}
              </button>
            </div>

            {/* Compare Spec link */}
            {compareList.length > 0 && (
              <button
                onClick={() => setCompareTableOpen(true)}
                className="relative bg-orange-500/10 border border-orange-500/30 text-[#ef4a23] p-1.5 rounded-lg flex items-center justify-center cursor-pointer hover:bg-orange-500/15"
                title="Compare features"
              >
                <RefreshCw className="h-4.5 w-4.5" />
                <span className="absolute -top-1.5 -right-1.5 bg-[#ef4a23] text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center border border-white">
                  {compareList.length}
                </span>
              </button>
            )}

            {/* Notifications Dropdown trigger */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative text-gray-300 hover:text-white cursor-pointer"
              >
                <Bell className="h-5.5 w-5.5" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[8px] h-3.5 w-3.5 rounded-full flex items-center justify-center animate-bounce">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {/* Notification feed tray */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-3 bg-white text-slate-800 shadow-2xl border border-gray-100 rounded-xl w-72 overflow-hidden z-50">
                  <div className="bg-slate-100 p-3 flex justify-between items-center border-b border-gray-200">
                    <span className="font-extrabold text-xs">{TRANSLATIONS[lang].notificationTitle}</span>
                    <button
                      onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                      className="text-[9px] text-blue-600 font-bold hover:underline cursor-pointer"
                    >
                      {t('Mark read', 'সব পঠিত')}
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100 max-h-56 overflow-y-auto scrollbar-thin">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-gray-400 leading-normal">{TRANSLATIONS[lang].noNotification}</p>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className={`p-3 hover:bg-slate-50 transition-colors ${!n.read ? 'bg-orange-50/20' : ''}`}>
                          <p className="text-[10px] leading-relaxed text-gray-700 font-medium">{lang === 'en' ? n.text : n.textBn}</p>
                          <span className="block text-[8px] text-gray-400 mt-1">{n.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Shopping Cart count trigger */}
            <button
              onClick={() => setCartDrawerOpen(true)}
              className="relative text-gray-300 hover:text-white cursor-pointer"
            >
              <ShoppingCart className="h-5.5 w-5.5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#ef4a23] text-white text-[8px] font-bold h-4 w-4 rounded-full flex items-center justify-center border border-white">
                  {cart.reduce((sum, c) => sum + c.quantity, 0)}
                </span>
              )}
            </button>

            {/* Real-time Coins Counter Badge button */}
            <button
              onClick={() => {
                setActivePage('profile');
                setProfileTab('coins');
                playNotifySound();
              }}
              className="flex items-center gap-1.5 text-yellow-500 hover:text-yellow-400 border border-yellow-500/20 bg-yellow-500/5 hover:bg-yellow-500/10 p-1 px-2.5 rounded-lg text-xs cursor-pointer transition-colors"
              title="View my Coins Loyalty Wallet"
            >
              <Coins className="h-4 w-4 text-yellow-500 animate-pulse" />
              <span className="font-bold text-[10px] font-mono">{profile.coins ?? 150}</span>
            </button>

            {/* User Account avatar link */}
            <button
              onClick={() => {
                setActivePage(p => p === 'profile' ? 'shop' : 'profile');
                setProfileTab('orders'); // Default to settings/orders
              }}
              className="flex items-center gap-1.5 text-gray-300 hover:text-white cursor-pointer border border-gray-800 p-1 px-2.5 rounded-lg text-xs"
            >
              {profile.profilePic && (profile.profilePic.startsWith('http') || profile.profilePic.includes('/')) ? (
                <img src={profile.profilePic} alt="User profile" className="h-4.5 w-4.5 rounded-full object-cover inline-block" referrerPolicy="no-referrer" />
              ) : (
                <span className="text-base select-none">{profile.profilePic || '🧑'}</span>
              )}
              <span className="hidden md:inline font-semibold text-[10px] max-w-16 line-clamp-1">{profile.name.split(' ')[0]}</span>
            </button>

            {/* Administrative console trigger */}
            <button
              onClick={() => setActivePage(p => p === 'admin' ? 'shop' : 'admin')}
              className={`p-1.5 px-3 rounded-lg font-bold text-[10px] uppercase flex items-center gap-1 cursor-pointer transition-colors ${
                activePage === 'admin' ? 'bg-[#ef4a23] text-white' : 'bg-gray-800 hover:bg-gray-700 text-yellow-500 border border-gray-700'
              }`}
            >
              💼 {activePage === 'admin' ? t('Exit Admin', 'অ্যাডমিন থেকে বের হন') : t('System Admin', 'অ্যাডমিন প্রবেশ')}
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Routing Panels views */}
      <main className="max-w-7xl mx-auto px-4 py-6 md:py-8 font-sans">
        
        {/* Live Dynamic Notice Board Alert panel strip (Admins configured) */}
        {noticeSettings && noticeSettings.active && (
          <div className="mb-6 bg-red-500/10 border border-[#ef4a23]/30 p-4 rounded-2xl flex items-center justify-between gap-3 text-xs text-red-500 animate-in slide-in-from-top duration-300 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="text-base shrink-0 animate-bounce">📢</span>
              <p className="font-extrabold text-slate-800 dark:text-gray-200 leading-relaxed text-[11px] select-text">
                {lang === 'en' ? noticeSettings.textEn : noticeSettings.textBn}
              </p>
            </div>
            <button
              onClick={() => {
                setNoticeSettings((prev: any) => ({ ...prev, active: false }));
                playNotifySound();
              }}
              className="font-bold text-[#ef4a23] hover:text-red-700 cursor-pointer p-1 text-[11px]"
              title={t('Dismiss Alert', 'বন্ধ করুন')}
            >
              ✕
            </button>
          </div>
        )}
        
        {/* SHOP MAIN PAGE */}
        {activePage === 'shop' && !selectedProduct && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Top Banners, Promotion Countdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Promotional Slide Banner */}
              <div className={`lg:col-span-2 text-white rounded-3xl p-6.5 md:p-8 flex flex-col justify-between relative overflow-hidden shadow-lg border border-gray-800 transition-all duration-300 ease-in-out ${
                bannerSettings?.gradientPreset === 'sunset-glow' ? 'bg-gradient-to-r from-orange-600 via-rose-600 to-amber-500 border-orange-500/20' :
                bannerSettings?.gradientPreset === 'cyberpunk' ? 'bg-gradient-to-tr from-indigo-900 via-purple-900 to-pink-700 border-indigo-500/20' :
                bannerSettings?.gradientPreset === 'mint-forest' ? 'bg-gradient-to-br from-emerald-800 via-teal-900 to-cyan-800 border-emerald-500/20' :
                'bg-[#081621] border-gray-800'
              } ${
                bannerSettings?.heightPreset === 'tall' ? 'min-h-[260px] md:min-h-[350px]' : 'min-h-[180px] md:min-h-[235px]'
              }`}>
                <div className="absolute right-[-10px] top-[-10px] h-40 w-40 rounded-full bg-[#ef4a23]/10 blur-2xl z-0"></div>
                
                {/* Custom media URL background backdrop if configured */}
                {carouselDeals && carouselDeals[carouselIndex] && carouselDeals[carouselIndex].mediaUrl && (
                  <div className="absolute inset-0 w-full h-full object-cover opacity-35 z-0 select-none pointer-events-none">
                    {carouselDeals[carouselIndex].mediaUrl.endsWith('.mp4') || carouselDeals[carouselIndex].mediaUrl.includes('video') ? (
                      <video
                        src={carouselDeals[carouselIndex].mediaUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={carouselDeals[carouselIndex].mediaUrl}
                        className="w-full h-full object-cover"
                        alt=""
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                )}
                
                <div className={`space-y-3.5 z-10 w-full flex flex-col ${
                  bannerSettings?.textPosition === 'center' ? 'items-center text-center mx-auto' :
                  bannerSettings?.textPosition === 'right' ? 'items-end text-right ml-auto' :
                  'items-start text-left mr-auto'
                }`}>
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#ef4a23] bg-[#ef4a23]/10 border border-[#ef4a23]/30 px-2.5 py-1 rounded-full inline-block">
                    {t('Special Flash Expo Deal', 'আজকের বিশেষ গ্যাজেট মেলা')}
                  </span>
                  <h2 className="text-xl md:text-2xl font-black leading-tight max-w-lg select-text">
                    {carouselDeals && carouselDeals[carouselIndex] ? carouselDeals[carouselIndex][lang] : t('Special Big Expo Sale! Best Gadget prices ever', 'আজকের বিশেষ মেগা গ্যাজেট অফারে বিশেষ কমিশন !')}
                  </h2>
                </div>

                <div className={`flex items-center gap-3 mt-6 z-10 select-none ${
                  bannerSettings?.textPosition === 'center' ? 'justify-center mx-auto' :
                  bannerSettings?.textPosition === 'right' ? 'justify-end ml-auto' :
                  'justify-start mr-auto'
                }`}>
                  <p className="text-[10px] text-gray-300 uppercase font-black tracking-wider flex items-center gap-2">
                    {t('Offer Voucher Code: ', 'প্রোমো কোড ব্যবহার করুন: ')}
                    <span className="text-white bg-gray-900 border border-gray-700 px-2.5 py-1.5 rounded-lg font-mono font-black select-all">
                      {carouselDeals && carouselDeals[carouselIndex] ? carouselDeals[carouselIndex].code : 'DESH10'}
                    </span>
                  </p>
                </div>
              </div>

              {/* Countdown Flash Deals ticker box */}
              <div className="bg-white border border-gray-150 rounded-3xl p-6 flex flex-col justify-between shadow-sm relative overflow-hidden text-slate-800">
                <div>
                  <h4 className="text-sm font-extrabold text-[#081621] tracking-tight">{TRANSLATIONS[lang].flashDeals}</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-normal">{t('Special offer items countdown expires tonight!', 'আজ রাত ১২টার পর স্টক থাকা সাপেক্ষে পণ্যগুলো রেগুলার মূল্যে ফিরে যাবে !')}</p>
                </div>

                <div className="my-5 flex justify-center gap-2 select-none">
                  <div className="text-center font-bold">
                    <span className="bg-[#081621] text-white p-3 rounded-xl block font-mono text-xl">{String(countdown.hr).padStart(2,'0')}</span>
                    <span className="text-[9px] text-gray-400 block mt-1">HOURS</span>
                  </div>
                  <div className="text-center font-bold">
                    <span className="bg-[#081621] text-white p-3 rounded-xl block font-mono text-xl">{String(countdown.min).padStart(2,'0')}</span>
                    <span className="text-[9px] text-gray-400 block mt-1">MINS</span>
                  </div>
                  <div className="text-center font-bold">
                    <span className="bg-[#ef4a23] text-white p-3 rounded-xl block font-mono text-xl">{String(countdown.sec).padStart(2,'0')}</span>
                    <span className="text-[9px] text-gray-400 block mt-1">SECS</span>
                  </div>
                </div>

                <div className="text-[10px] font-bold text-center text-[#ef4a23]">
                  ⚡ {t('Up to 40% Instant Cash Discount', 'সর্বোচ্চ ৪০% পর্যন্ত ইন্সট্যান্ট ডিসকাউন্ট অফার')}
                </div>
              </div>
            </div>

            {/* Category horizontal badges */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 select-none mb-6">
              <div
                onClick={() => setSelectedCategory('all')}
                className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer border shadow-sm transition-all ${
                  selectedCategory === 'all' ? 'bg-[#ef4a23] text-white border-[#ef4a23] scale-103' : 'bg-white border-gray-250 text-gray-650 hover:bg-orange-50/10 hover:border-orange-200'
                }`}
              >
                <span className="text-xs font-black">{TRANSLATIONS[lang].allCategories}</span>
              </div>
              {categories.map(cat => (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer border shadow-sm transition-all ${
                    selectedCategory === cat.id ? 'bg-[#ef4a23] text-white border-[#ef4a23] scale-103' : 'bg-white border-gray-250 text-gray-650 hover:bg-orange-50/10 hover:border-orange-200'
                  }`}
                >
                  <span className="text-xs font-black">{lang === 'en' ? cat.name : cat.nameBn}</span>
                </div>
              ))}
            </div>

            <div className="w-full space-y-12 mt-8">
              {(() => {
                const activeCats = selectedCategory === 'all'
                  ? categories
                  : categories.filter(c => c.id === selectedCategory);

                if (activeCats.length === 0) {
                  return (
                    <div className="text-center p-12 bg-white rounded-3xl border border-gray-150">
                      <HelpCircle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                      <p className="text-xs font-bold text-gray-500">{t('No matching products found.', 'আপনার পছন্দসই কোন গ্যাজেট খুঁজে পাওয়া যায়নি।')}</p>
                    </div>
                  );
                }

                // Gather all products that match search query
                const searchFiltered = products.filter(p => {
                  if (searchQuery === '') return true;
                  const query = searchQuery.toLowerCase();
                  return p.title.toLowerCase().includes(query) ||
                    p.titleBn.toLowerCase().includes(query) ||
                    p.description.toLowerCase().includes(query) ||
                    p.descriptionBn.toLowerCase().includes(query);
                });

                if (searchFiltered.length === 0) {
                  return (
                    <div className="text-center p-12 bg-white rounded-3xl border border-gray-150">
                      <HelpCircle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                      <p className="text-xs font-bold text-gray-500">{t('No products match your search query. Try typing something else!', 'আপনার সার্চের সাথে মিলে এমন কোন পণ্য পাওয়া যায়নি। দয়া করে অন্য কিছু লিখে সার্চ করুন।')}</p>
                    </div>
                  );
                }

                return activeCats.map((cat, idx) => {
                  const catProducts = searchFiltered.filter(p => p.category === cat.id);
                  if (catProducts.length === 0) return null;

                  // Find next category for transition promo
                  const nextIdx = (categories.findIndex(c => c.id === cat.id) + 1) % categories.length;
                  const nextCat = categories[nextIdx];

                  return (
                    <div key={cat.id} className="space-y-6 pt-4 animate-in fade-in duration-300">
                      {/* Segment title banner */}
                      <div className="flex items-center justify-between border-b border-gray-150 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="p-2 sm:p-2.5 bg-[#ef4a23]/10 text-[#ef4a23] rounded-xl font-bold select-none text-sm">
                            🏷️
                          </span>
                          <div>
                            <h3 className="text-sm sm:text-base font-black text-[#081621] uppercase tracking-wider">
                              {lang === 'en' ? cat.name : cat.nameBn}
                            </h3>
                            <p className="text-[10px] text-gray-400 font-mono">
                              {t(`Explore our high-quality ${cat.name} devices`, `${cat.nameBn} ক্যাটাগরির সেরা পণ্যসমূহ`)}
                            </p>
                          </div>
                        </div>
                        <span className="text-[9px] sm:text-[10px] bg-sky-50 text-sky-700 border border-sky-200 font-black px-3 py-1 rounded-full uppercase tracking-wider select-none">
                          {catProducts.length} {t('Items available', 'টি পণ্য')}
                        </span>
                      </div>

                      {/* Expanded cards Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {catProducts.map(prod => (
                          <div
                            key={prod.id}
                            className="bg-white rounded-2xl border border-gray-150 shadow-sm hover:shadow-xl hover:translate-y-[-4px] active:scale-99 transition-all p-4.5 flex flex-col justify-between"
                          >
                            {/* Upper badge section */}
                            <div className="flex justify-between items-start select-none">
                              <span className="text-[9px] bg-red-100 text-red-600 font-extrabold px-2.5 py-1 rounded bg-orange-50/50 border border-orange-100">
                                {lang === 'en' ? prod.badge : prod.badgeBn}
                              </span>
                              <button
                                onClick={() => handleToggleWishlist(prod.id, prod.title, prod.titleBn)}
                                className="text-gray-300 hover:text-red-500 cursor-pointer"
                              >
                                <Heart className={`h-5 w-5 ${wishlist.includes(prod.id) ? 'fill-red-500 text-red-500' : ''}`} />
                              </button>
                            </div>

                            {/* Image Illustration placeholder */}
                            <div
                              onClick={() => { setSelectedProduct(prod); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                              className="h-36 bg-slate-50 flex items-center justify-center p-3 rounded-xl my-4 text-center select-none cursor-pointer hover:bg-slate-100 transition-all duration-250 overflow-hidden"
                            >
                              {prod.image && (prod.image.startsWith('http') || prod.image.includes('/') || prod.image.includes('.')) ? (
                                <img
                                  src={prod.image}
                                  alt={prod.title}
                                  className="h-full w-full object-contain mix-blend-multiply drop-shadow-sm transform hover:scale-105 transition-transform"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    e.currentTarget.src = 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=140&q=80';
                                  }}
                                />
                              ) : (
                                <span className="text-5xl select-none">{prod.image || '⚙️'}</span>
                              )}
                            </div>

                            {/* Text summary info */}
                            <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                              <div>
                                <h4
                                  onClick={() => { setSelectedProduct(prod); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                  className="text-xs font-extrabold text-[#081621] hover:text-[#ef4a23] cursor-pointer line-clamp-2 leading-snug"
                                >
                                  {lang === 'en' ? prod.title : prod.titleBn}
                                </h4>
                                <div className="flex items-center gap-1 select-none my-1">
                                  <span className="flex text-amber-400">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <Star key={i} className={`h-3 w-3 ${i < Math.floor(prod.rating) ? 'fill-amber-400' : 'text-gray-200'}`} />
                                    ))}
                                  </span>
                                  <span className="text-[10px] text-gray-400 font-bold">({prod.reviewsCount})</span>
                                </div>
                              </div>

                              {/* Specification keys */}
                              <ul className="text-[10px] text-gray-500 space-y-1 my-2 leading-relaxed">
                                {(lang === 'en' ? prod.features : prod.featuresBn).slice(0, 3).map((f, i) => (
                                  <li key={i} className="flex items-start gap-1 font-semibold text-slate-600 line-clamp-1">
                                    <span className="text-orange-500 text-xs">•</span> {f}
                                  </li>
                                ))}
                              </ul>

                              {/* Star Tech Pricing Details */}
                              <div className="border-t border-gray-100 pt-3 flex flex-col select-none">
                                <div className="flex justify-between items-baseline gap-1">
                                  <div>
                                    <span className="block text-[8px] text-gray-400 font-bold uppercase">{TRANSLATIONS[lang].cashPrice}</span>
                                    <span className="text-sm font-black text-[#ef4a23]">৳{prod.price}</span>
                                  </div>
                                  <div className="text-right">
                                    <span className="block text-[8px] text-gray-400 font-bold uppercase">{t('Special Price', 'বিশেষ রেগুলার')}</span>
                                    <span className="text-xs text-gray-550 line-through">৳{Math.floor(prod.price * 1.25)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Buy/Add Action bar */}
                            <div className="grid grid-cols-2 gap-2 mt-4">
                              <button
                                onClick={() => handleAddToCart(prod)}
                                className="bg-slate-100 text-[#081621] hover:bg-slate-200 transition-colors font-bold text-[10px] py-2.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                {TRANSLATIONS[lang].addCart}
                              </button>
                              
                              <button
                                onClick={() => {
                                  handleAddToCart(prod);
                                  setActivePage('checkout');
                                }}
                                className="bg-[#081621] hover:bg-[#ef4a23] text-white transition-colors font-bold text-[10px] py-2.5 rounded-lg cursor-pointer flex items-center justify-center"
                              >
                                {TRANSLATIONS[lang].buyNow}
                              </button>
                            </div>

                            {/* Compare link helper */}
                            <div className="mt-2.5 text-center select-none">
                              <button
                                onClick={() => handleToggleCompare(prod)}
                                className={`text-[9px] font-extrabold ${
                                  compareList.find(p => p.id === prod.id) ? 'text-[#ef4a23]' : 'text-gray-400 hover:text-indigo-650'
                                }`}
                              >
                                {compareList.find(p => p.id === prod.id) ? t('✓ Added to Compare List', '✓ ফিচার তালিকায় যোগ করা হয়েছে') : t('➕ Compare Specs', '➕ বৈশিষ্ট পর্যালোচনা করুন')}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Interactive NEXT CATEGORY transition poster/banner */}
                      {nextCat && (
                        <div
                          onClick={() => {
                            setSelectedCategory(nextCat.id);
                            window.scrollTo({ top: 380, behavior: 'smooth' });
                            playNotifySound();
                          }}
                          className="relative mt-12 h-44 sm:h-52 rounded-3xl overflow-hidden shadow border border-gray-150 cursor-pointer group hover:shadow-lg transition-all duration-300"
                        >
                          {/* Banner background layout */}
                          <img
                            src={cat.bannerUrl || 'https://images.unsplash.com/photo-1618945032043-a0981cf03b15?w=1200&q=80'}
                            alt="Category transformation deal poster"
                            className="absolute inset-0 w-full h-full object-cover filter brightness-[0.4] group-hover:scale-101.5 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />

                          {/* Gradient visual layer */}
                          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/20 to-transparent z-1" />

                          {/* Text indicators */}
                          <div className="absolute inset-0 z-2 p-6 flex flex-col justify-center space-y-1 sm:space-y-2 max-w-xl">
                            <span className="text-[8px] sm:text-[9px] w-fit bg-[#ef4a23] text-white px-3 py-1 rounded-full font-black uppercase tracking-wider animate-pulse">
                              {t('Up Next', 'এর পরের ক্যাটাগরি')}
                            </span>
                            <h4 className="text-sm sm:text-xl font-black text-white leading-normal drop-shadow">
                              {lang === 'en'
                                ? `Check out our next category: ${nextCat.name} devices`
                                : `আমাদের পরবর্তী কালেকশন দেখুন: প্রিমিয়াম ${nextCat.nameBn}`}
                            </h4>
                            <p className="text-[10px] text-gray-250 line-clamp-2">
                              {t(
                                `Enjoy instant membership flat rate deliveries on premium components in Bangladesh. Build your setup smarter, faster, and healthier today!`,
                                `সরাসরি ক্যাশ অন ডেলিভারিতে হোম ডেলিভারি সুবিধা উপভোগ করুন যেকোনো জেলা থেকে। উন্নতমানের টেক গ্যাজেট সংগ্রহে যোগ করতে ক্লিক করুন।`
                              )}
                            </p>
                            <div className="flex items-center gap-1 text-[10px] sm:text-xs text-orange-400 font-extrabold hover:text-white transition-colors pt-1">
                              {t('Explore Collection Now', 'কালেকশন দেখতে এখানে চাপুন')} &rarr;
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* DETAILS SPECIFICATION PAGE VIEW OVERLAY */}
        {selectedProduct && (
          <div className="bg-white rounded-3xl border border-gray-150 p-6 md:p-8 shadow-md space-y-8 animate-in fade-in duration-300">
            {/* Nav path button */}
            <button
              onClick={() => setSelectedProduct(null)}
              className="text-xs font-bold text-[#081621] hover:text-[#ef4a23] flex items-center gap-1 cursor-pointer select-none"
            >
              ← {t('Back to gadgets list/shop', 'শপে ফিরে যান')}
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Image box detail and warranty badges */}
              <div className="space-y-4 select-none bg-slate-50 border border-slate-100 rounded-3xl p-6.5 flex flex-col items-center justify-center relative">
                <span className="absolute left-4 top-4 bg-red-100 text-red-650 font-black text-[9px] border border-red-200 px-3 py-1.5 rounded-lg">
                  {lang === 'en' ? selectedProduct?.badge : selectedProduct?.badgeBn}
                </span>
                
                <div className="w-full flex items-center justify-center p-4">
                  {selectedProduct?.image && (selectedProduct.image.startsWith('http') || selectedProduct.image.includes('/') || selectedProduct.image.includes('.')) ? (
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.title}
                      className="max-h-64 max-w-full object-contain rounded-2xl shadow-sm mix-blend-multiply transition-all duration-300"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=300&q=80';
                      }}
                    />
                  ) : (
                    <span className="text-8xl inline-block mt-4 select-none">{selectedProduct?.image || '⚙️'}</span>
                  )}
                </div>

                <div className="text-center pt-8">
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{t('Stock availability state', 'পণ্য মজুদের পরিমাণ')}</p>
                  <p className="text-sm font-black text-green-600 mt-1">✓ {selectedProduct?.stock} {t('Pieces ready in hub', 'পিস স্টকে প্রস্তুত রয়েছে')}</p>
                </div>
              </div>

              {/* Title details selection details pricing */}
              <div className="space-y-5 text-slate-800">
                <div>
                  <h3 className="text-lg md:text-xl font-black text-[#081621] leading-snug">
                    {lang === 'en' ? selectedProduct?.title : selectedProduct?.titleBn}
                  </h3>
                  <div className="flex items-center gap-2 mt-2 select-none">
                    <span className="flex text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-4.5 w-4.5 ${i < Math.floor(selectedProduct?.rating || 5) ? 'fill-amber-400' : 'text-gray-250'}`} />
                      ))}
                    </span>
                    <span className="text-xs text-gray-400 font-bold">{selectedProduct?.rating}★ ({selectedProduct?.reviewsCount} {TRANSLATIONS[lang].reviews})</span>
                  </div>
                </div>

                {/* Cash vs regular price box */}
                <div className="p-4 bg-orange-50/20 border border-orange-100 rounded-2xl flex justify-between items-center select-none">
                  <div>
                    <span className="text-[10px] text-gray-405 font-bold uppercase tracking-wide block">{TRANSLATIONS[lang].cashPrice}</span>
                    <span className="text-xl font-black text-[#ef4a23]">৳{selectedProduct?.price} BDT</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-405 font-bold uppercase tracking-wide block">{t('Special Price Regular', 'বিশেষ রেগুলার অফার')}</span>
                    <span className="text-base text-gray-400 line-through font-mono">৳{Math.floor((selectedProduct?.price || 100) * 1.25)}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-100 pb-1.5">{TRANSLATIONS[lang].productDescription}</h4>
                  <p className="text-xs leading-relaxed text-gray-650">
                    {lang === 'en' ? selectedProduct?.description : selectedProduct?.descriptionBn}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleAddToCart(selectedProduct)}
                    className="flex-1 bg-[#ef4a23] hover:bg-[#d63d19] text-white font-bold h-13 rounded-xl cursor-pointer shadow flex items-center justify-center gap-2 text-xs transition-colors"
                  >
                    <ShoppingCart className="h-4.5 w-4.5" />
                    {TRANSLATIONS[lang].addCart}
                  </button>
                  <button
                    onClick={() => {
                      handleAddToCart(selectedProduct);
                      setActivePage('checkout');
                    }}
                    className="flex-1 bg-[#081621] hover:bg-slate-900 text-white font-bold h-13 rounded-xl cursor-pointer text-xs"
                  >
                    {TRANSLATIONS[lang].buyNow}
                  </button>
                </div>

                {/* Visual Social Share & Coin rewards panel */}
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl space-y-2 text-slate-800">
                  <div className="flex justify-between items-center select-none">
                    <div className="flex items-center gap-1 text-[#081621]">
                      <Share2 className="h-4 w-4 text-amber-600 animate-pulse" />
                      <h4 className="text-xs font-black uppercase tracking-wider">{t('Share product to earn coins!', 'পণ্য শেয়ার করে কয়েন জিতুন!')}</h4>
                    </div>
                    <span className="bg-yellow-500 text-[#081621] font-extrabold px-1.5 py-0.5 rounded-full text-[9px]">
                      +15 Coins
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    {t('Share this exclusive tech gadget description link with friends to credit 15 Loyalty Coins instantly into your balance.', 'এই আকর্ষণীয় গেজেটের বিবরণ লিংক বন্ধুদের সাথে শেয়ার করলেই পাবেন ১৫ কয়েন বোনাস।')}
                  </p>
                  <div className="flex gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => {
                        setProfile(prev => ({ ...prev, coins: (prev.coins ?? 150) + 15 }));
                        addSysNotification(`Earned 15 coins for sharing ${selectedProduct.title}!`, `${selectedProduct.titleBn} শেয়ার করার জন্য ১৫ কয়েন ওয়ালেটে জমা হয়েছে!`);
                        playNotifySound();
                      }}
                      className="flex-1 h-8 bg-white border border-gray-300 hover:bg-slate-50 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer select-none"
                    >
                      🔗 {t('Copy Link', 'লিংক কপি করুন')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfile(prev => ({ ...prev, coins: (prev.coins ?? 150) + 15 }));
                        addSysNotification(`Earned 15 coins for sharing ${selectedProduct.title}!`, `${selectedProduct.titleBn} শেয়ার করার জন্য ১৫ কয়েন ওয়ালেটে জমা হয়েছে!`);
                        playNotifySound();
                      }}
                      className="flex-1 h-8 bg-indigo-500/10 text-indigo-700 font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer select-none hover:bg-indigo-500/15"
                    >
                      💬 Facebook / WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Video demo rendering */}
            {selectedProduct?.video && getEmbedVideoUrl(selectedProduct.video).type !== 'none' && (() => {
              const videoInfo = getEmbedVideoUrl(selectedProduct.video);
              return (
                <div className="pt-8 border-t border-gray-150 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ef4a23] animate-pulse" />
                    <h4 className="text-xs font-black uppercase tracking-widest text-[#081621] flex items-center gap-1.5 select-none">
                      🎥 {t('Interactive Video Demonstration', 'পণ্যটির সরাসরি ভিডিও পর্যবেক্ষণ')}
                    </h4>
                  </div>
                  
                  <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-slate-200 bg-slate-950 shadow-xl aspect-video mx-auto">
                    {videoInfo.type === 'youtube' || videoInfo.type === 'vimeo' ? (
                      <iframe
                        src={videoInfo.src}
                        title="Product demo video"
                        className="absolute inset-0 w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={videoInfo.src}
                        controls
                        className="absolute inset-0 w-full h-full object-contain"
                      />
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Bottom tab sections spec list review adding */}
            <div className="pt-8 border-t border-gray-100">
              <div className="flex gap-2 border-b border-gray-200 pb-2 mb-6 select-none">
                <button
                  onClick={() => setSelectedProductReviewTab('specs')}
                  className={`px-4 py-2.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                    selectedProductReviewTab === 'specs' ? 'bg-[#081621] text-white' : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {TRANSLATIONS[lang].specifications}
                </button>
                <button
                  onClick={() => setSelectedProductReviewTab('reviews')}
                  className={`px-4 py-2.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                    selectedProductReviewTab === 'reviews' ? 'bg-[#081621] text-white' : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {TRANSLATIONS[lang].reviews} ({selectedProduct?.reviewsCount})
                </button>
              </div>

              {selectedProductReviewTab === 'specs' ? (
                /* Specifications lists */
                <div className="border border-gray-150 rounded-2xl overflow-hidden text-xs max-w-2xl select-text leading-loose">
                  <div className="grid grid-cols-1 md:grid-cols-3 bg-gray-50 border-b border-gray-150 p-3 font-extrabold text-[#081621]">
                    <div className="md:col-span-1">{t('Parameter Feature', 'বৈশিষ্টাবলী')}</div>
                    <div className="md:col-span-2">{t('Technical Detail specifications list', 'প্রযুক্তিগত বিস্তারিত তালিকা')}</div>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {(lang === 'en' ? selectedProduct?.features : selectedProduct?.featuresBn).map((f, i) => (
                      <div key={i} className="grid grid-cols-1 md:grid-cols-3 p-3.5 hover:bg-slate-50 transition-colors">
                        <div className="md:col-span-1 font-bold text-gray-500">{t(`High Tech Metric ${i+1}`, `টেকনিক্যাল সূচক ${i+1}`)}</div>
                        <div className="md:col-span-2 font-semibold text-slate-800">{f}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-8 max-w-2xl text-xs text-slate-800">
                  <div>
                    <h4 className="font-extrabold text-[#081621] border-b border-gray-100 pb-2 mb-4 leading-normal text-sm">{TRANSLATIONS[lang].customerFeedback}</h4>
                    <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto pr-1">
                      {reviews.filter(r => r.productId === selectedProduct.id).length === 0 ? (
                        <p className="text-gray-400 py-3 leading-normal">{TRANSLATIONS[lang].noReviewsYet}</p>
                      ) : (
                        reviews.filter(r => r.productId === selectedProduct.id).map(r => (
                          <div key={r.id} className="py-3.5 space-y-1 select-none">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-gray-800 flex items-center gap-1">
                                {r.userName}
                                {orders.some(o => o.items.some(it => it.productId === selectedProduct.id)) && (
                                  <span className="text-[9px] font-black uppercase text-green-600 bg-green-50 border border-green-100 px-1.5 rounded" title="Verified Buyer">✓ Verified Buyer</span>
                                )}
                              </span>
                              <span className="flex text-amber-400">
                                {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}
                              </span>
                            </div>
                            <p className="text-gray-650 leading-relaxed font-semibold">{r.comment}</p>
                            
                            {/* Review Image display */}
                            {r.image && (
                              <div className="mt-2 h-20 w-32 rounded-lg overflow-hidden border bg-gray-50 flex items-center justify-center shrink-0">
                                <img src={r.image} className="h-full w-full object-cover cursor-zoom-in" alt="Review pic" referrerPolicy="no-referrer" />
                              </div>
                            )}

                            <span className="block text-[8px] text-gray-400 mt-1">{new Date(r.createdAt).toLocaleDateString()}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Add review form input restricted to Buyers only */}
                  {orders.some(o => o.items.some(it => it.productId === selectedProduct.id)) ? (
                    <form onSubmit={handleReviewSubmit} className="bg-green-500/5 border border-green-200/50 p-5 rounded-2xl space-y-4">
                      <h4 className="font-black text-[#081621] uppercase tracking-wider flex items-center gap-1">
                        ✍️ {TRANSLATIONS[lang].writeReview} <span className="text-[9px] lowercase text-[#ef4a23]">(earn 30 loyalty coins!)</span>
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-650 font-bold mb-1">{TRANSLATIONS[lang].yourName} <span className="text-red-500">*</span></label>
                          <input
                            type="text"
                            required
                            value={reviewerName}
                            onChange={e => setReviewerName(e.target.value)}
                            placeholder="e.g. Ovi Ahmed"
                            className="w-full border rounded p-2 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-650 font-bold mb-1">{TRANSLATIONS[lang].rating}</label>
                          <select
                            value={reviewerScore}
                            onChange={e => setReviewerScore(Number(e.target.value))}
                            className="w-full border rounded p-2 font-mono bg-white"
                          >
                            <option value="5">★★★★★ (5/5)</option>
                            <option value="4">★★★★☆ (4/5)</option>
                            <option value="3">★★★☆☆ (3/5)</option>
                            <option value="2">★★☆☆☆ (2/5)</option>
                            <option value="1">★☆☆☆☆ (1/5)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-gray-650 font-bold mb-1">{TRANSLATIONS[lang].comment} <span className="text-red-500">*</span></label>
                          <textarea
                            rows={3}
                            required
                            value={reviewerComment}
                            onChange={e => setReviewerComment(e.target.value)}
                            placeholder={t('Type your review text here...', 'আপনার পছন্দসই পণ্যটির ভালো বা খারাপ দিকগুলো নিয়ে আপনার মন্তব্য লিখুন...')}
                            className="w-full border rounded p-2 focus:outline-none"
                          />
                        </div>

                        {/* Review Graphic Image URL link attachment */}
                        <div className="space-y-1">
                          <label className="block text-gray-650 font-bold mb-1">
                            📸 {t('Product Photo Image URL (Optional)', 'পণ্যের ক্রয়ের ছবি লিংক (ঐচ্ছিক)')}
                          </label>
                          <input
                            type="text"
                            value={reviewerImage}
                            onChange={e => setReviewerImage(e.target.value)}
                            placeholder="e.g. https://images.unsplash.com/photo-..."
                            className="w-full border rounded p-2 focus:outline-none"
                          />
                          <p className="text-[9px] text-gray-400 mt-1 leading-normal">
                            {t('Include a reliable image link of the product you got to showcase live reviews!', 'পণ্যটির একটি লাইভ ছবি লিংক যুক্ত করুন ক্রেতাদের সাহায্য করার জন্য।')}
                          </p>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="bg-[#081621] hover:bg-[#ef4a23] text-white font-bold px-5 py-2.5 rounded-lg cursor-pointer transition-all uppercase text-[10px]"
                      >
                        {TRANSLATIONS[lang].submitReview} (+30 Coins)
                      </button>
                    </form>
                  ) : (
                    <div className="bg-yellow-500/5 border border-yellow-500/20 p-5 rounded-2xl space-y-2 text-slate-800">
                      <p className="font-extrabold text-[11px] text-amber-800 uppercase tracking-wider flex items-center gap-1.5 select-none">
                        🔒 {t('Review submission is restricted to actual purchasers only', 'রিভিউ লিখতে পণ্যটি ক্রয় করা থাকতে হবে')}
                      </p>
                      <p className="text-[10px] text-slate-550 leading-relaxed">
                        {t(
                          'You can write product review comments and upload gadget pictures to earn +30 Coins once you purchase and receive this device. Click Buy Now above to order.',
                          'আপনার ওয়ালেটে ৩০ লয়্যালটি কয়েন পয়েন্ট যোগ করার জন্য প্রথমে ডিভাইসটি ক্রয় করুন। আপনি পণ্যটি কেনার পর এই পেজে এসে মন্তব্য সহ ছবির লিংক আপলোড করতে পারবেন সহজে।'
                        )}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RECOMMENDED PRODUCTS SECTION */}
            {(() => {
              const related = products.filter(p => {
                if (!selectedProduct) return false;
                return p.category === selectedProduct.category && p.id !== selectedProduct.id;
              });
              if (related.length === 0) return null;

              return (
                <div className="border-t border-gray-150 pt-8 mt-12 space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-md sm:text-lg font-black text-[#081621] uppercase tracking-wide flex items-center gap-1.5">
                        <span>✨</span> {t('Recommended for You', 'আপনার জন্য রিকমেন্ডেড গ্যাজেট সমূহ')}
                      </h3>
                      <p className="text-[10px] text-gray-400 font-mono">
                        {t('Handpicked premium alternatives based on this item', 'এই ক্যাটাগরির অন্যান্য পছন্দের গ্যাজেটগুলো দেখে নিন')}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {related.slice(0, 4).map(prod => (
                      <div
                        key={prod.id}
                        className="bg-white rounded-2xl border border-gray-150 shadow-sm p-3.5 flex flex-col justify-between hover:shadow-md transition-all duration-300"
                      >
                        <div className="flex justify-between items-start select-none">
                          <span className="text-[8px] bg-red-100 text-red-650 font-black px-2 py-0.5 rounded bg-orange-50/50 border border-orange-100">
                            {lang === 'en' ? prod.badge : prod.badgeBn}
                          </span>
                          <button
                            onClick={() => handleToggleWishlist(prod.id, prod.title, prod.titleBn)}
                            className="text-gray-350 hover:text-red-500 cursor-pointer p-0.5"
                          >
                            <Heart className={`h-4 w-4 ${wishlist.includes(prod.id) ? 'fill-red-500 text-red-500' : ''}`} />
                          </button>
                        </div>

                        {/* Image Illustration placeholder */}
                        <div
                          onClick={() => { setSelectedProduct(prod); window.scrollTo({ top: 380, behavior: 'smooth' }); }}
                          className="h-28 bg-slate-50 flex items-center justify-center p-2 rounded-xl my-3 text-center cursor-pointer hover:bg-slate-100 transition-all duration-200 overflow-hidden"
                        >
                          {prod.image && (prod.image.startsWith('http') || prod.image.includes('/') || prod.image.includes('.')) ? (
                            <img
                              src={prod.image}
                              alt={prod.title}
                              className="h-full w-full object-contain mix-blend-multiply drop-shadow-sm"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <span className="text-3xl select-none">{prod.image || '⚙️'}</span>
                          )}
                        </div>

                        {/* Text info inside details view */}
                        <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                          <div>
                            <h4
                              onClick={() => { setSelectedProduct(prod); window.scrollTo({ top: 380, behavior: 'smooth' }); }}
                              className="text-[11px] font-extrabold text-[#081621] hover:text-[#ef4a23] cursor-pointer line-clamp-1 leading-normal"
                            >
                              {lang === 'en' ? prod.title : prod.titleBn}
                            </h4>
                            <div className="flex items-center gap-1 select-none my-0.5">
                              <span className="flex text-amber-400 gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star key={i} className={`h-2.5 w-2.5 ${i < Math.floor(prod.rating) ? 'fill-amber-400' : 'text-gray-250'}`} />
                                ))}
                              </span>
                              <span className="text-[8px] text-gray-400 font-bold">({prod.reviewsCount})</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t border-gray-100 pt-2 mt-1.5">
                            <span className="text-xs font-black text-[#ef4a23]">৳{prod.price}</span>
                            <button
                              onClick={() => {
                                handleAddToCart(prod);
                                playNotifySound();
                              }}
                              className="bg-[#081621] hover:bg-[#ef4a23] text-white font-extrabold text-[8px] px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors"
                            >
                              {t('Add to Cart', 'যোগ করুন')}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

          </div>
        )}

        {/* SECURE CHECKOUT PAGE */}
        {activePage === 'checkout' && (
          <CheckoutSection
            cart={cart}
            deliveryCharge={deliveryCharge}
            grandTotal={grandTotal}
            lang={lang}
            translations={TRANSLATIONS}
            onPlaceOrder={handlePlaceOrder}
            playNotifySound={playNotifySound}
            appliedPromo={appliedPromo}
            onApplyPromo={setAppliedPromo}
            promoDiscount={promoDiscount}
            profile={profile}
          />
        )}

        {/* USER AND NOTIFICATIONS DASHBOARD PROFILE */}
        {activePage === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-xs animate-in fade-in duration-300">
            {/* Account settings particulars card */}
            <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm h-fit space-y-6">
              <h3 className="font-extrabold text-[#081621] border-b border-gray-100 pb-2.5 text-sm uppercase tracking-wider">{TRANSLATIONS[lang].profileTitle}</h3>
              
              <div className="flex flex-col items-center justify-center space-y-3 pt-2">
                {profile.profilePic && (profile.profilePic.startsWith('http') || profile.profilePic.includes('/')) ? (
                  <img src={profile.profilePic} alt="User profile" className="h-16 w-16 rounded-full object-cover shadow border border-gray-250" referrerPolicy="no-referrer" />
                ) : (
                  <span className="text-6xl select-none scale-105 inline-block">{profile.profilePic || '🧑'}</span>
                )}
                <div className="text-center select-none">
                  <h4 className="font-extrabold text-[#081621] text-sm tracking-tight">{profile.name}</h4>
                  <p className="text-gray-400 mt-1">{profile.email}</p>
                  <div className="mt-2.5 inline-flex items-center gap-1.5 bg-yellow-400/10 border border-yellow-400/30 text-amber-700 px-3 py-1 rounded-full font-black text-[10px]">
                    <Coins className="h-3.5 w-3.5 animate-pulse" /> {profile.coins ?? 150} Points
                  </div>
                </div>
              </div>

              {/* Editable profile fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-500 font-extrabold mb-1 uppercase text-[10px]">{t('Edit Name', 'নাম পরিবর্তন করুন')}</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={e => setProfile(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full border rounded p-2 h-9 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 font-extrabold mb-1 uppercase text-[10px]">{t('Edit Phone Number', 'মোবাইল নম্বর পরিবর্তন করুন')}</label>
                  <input
                    type="tel"
                    value={profile.phone || ''}
                    onChange={e => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full border rounded p-2 h-9 text-slate-800"
                    placeholder="e.g. 01712345678"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 font-extrabold mb-1 uppercase text-[10px]">{t('Edit Address', 'ডেলিভারি ঠিকানা পরিবর্তন')}</label>
                  <textarea
                    rows={2}
                    value={profile.deliveryAddress}
                    onChange={e => setProfile(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                    className="w-full border rounded p-2 text-slate-800"
                  />
                </div>

                {/* Preset Avatar Picker */}
                <div>
                  <label className="block text-gray-400 font-bold mb-1.5 uppercase text-[9px]">{TRANSLATIONS[lang].profilePicLabel}</label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {PRESET_AVATARS.map(item => (
                      <button
                        key={item}
                        onClick={() => {
                          setProfile(prev => ({ ...prev, profilePic: item }));
                          playNotifySound();
                        }}
                        className={`text-lg p-1 hover:bg-slate-100 rounded transition-colors ${
                          profile.profilePic === item ? 'bg-orange-50 border border-orange-350 scale-103' : 'border border-transparent'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dynamic Google Firebase Authentication Panel */}
                <div className="space-y-3 pt-3 border-t border-gray-100">
                  <p className="text-gray-600 font-extrabold uppercase text-[10px] tracking-wide">Connected Accounts (Auth Setup)</p>
                  
                  {isFirebaseActive ? (
                    profile.authenticated ? (
                      <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-3.5 space-y-2">
                        <div className="flex items-center gap-1.5">
                          <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                          <p className="font-extrabold text-[10px] uppercase tracking-wider">
                            Real Connection Active
                          </p>
                        </div>
                        <p className="text-[10px] text-green-600 leading-normal">
                          Successfully authenticated with Google as <strong>{profile.email}</strong>. Records including reviews and orders are secured under your verified user credentials.
                        </p>
                        <button
                          onClick={async () => {
                            try {
                              console.log("Signing out from Firebase Auth...");
                              await authAPI.logout();
                              playNotifySound();
                            } catch (err) {
                              console.error("Sign out failed:", err);
                            }
                          }}
                          className="w-full text-center h-8 bg-red-50 hover:bg-red-100 text-red-650 font-extrabold px-3 py-1.5 rounded-lg border border-red-200 text-[9px] uppercase transition-colors cursor-pointer"
                        >
                          Sign Out Google Account
                        </button>
                      </div>
                    ) : (
                      <div className="border border-indigo-200 bg-indigo-50/40 rounded-xl p-3.5 space-y-2.5">
                        <p className="font-extrabold text-[10px] text-indigo-800 uppercase tracking-wider flex items-center gap-1">
                          🔑 Google Authentication
                        </p>
                        <p className="text-[10px] text-slate-500 leading-relaxed">
                          Securely log in with Google to tie database entries, reviews, and purchases to your unique identity.
                        </p>
                        <button
                          onClick={async () => {
                            try {
                              console.log("Triggering Google Auth Popup...");
                              await authAPI.loginWithGoogle();
                              playNotifySound();
                            } catch (err) {
                              console.error("Authentication popup aborted or failed:", err);
                            }
                          }}
                          className="w-full h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg text-[10px] uppercase transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          👤 Google Sign In
                        </button>
                      </div>
                    )
                  ) : (
                    <div className="bg-yellow-50 border border-yellow-250 p-3.5 rounded-xl space-y-1 text-yellow-800 leading-relaxed">
                      <p className="font-extrabold text-[10px] uppercase tracking-wide">⚠️ Firebase Offline Fallback</p>
                      <p className="text-[10px] text-slate-500">
                        Configure Firebase credentials in settings to authenticate with Google. Data is currently saved on offline local storage.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tabbed interface for Orders, Wishlist, Coins Loyalty Shop */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex flex-wrap gap-2 border-b border-gray-150 pb-2 select-none">
                <button
                  type="button"
                  onClick={() => {
                    setProfileTab('orders');
                    playNotifySound();
                  }}
                  className={`px-4 py-2 font-black rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                    profileTab === 'orders' ? 'bg-[#081621] text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  📦 {t('My Orders', 'আমার অর্ডারসমূহ')} ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileTab('wishlist');
                    playNotifySound();
                  }}
                  className={`px-4 py-2 font-black rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer ${
                    profileTab === 'wishlist' ? 'bg-[#081621] text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  ❤️ {t('My Wishlist', 'আমার উইশলিস্ট')} ({wishlist.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileTab('coins');
                    playNotifySound();
                  }}
                  className={`px-4 py-1.5 font-black rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer border ${
                    profileTab === 'coins' ? 'bg-[#081621] text-white border-[#081621]' : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-transparent'
                  }`}
                >
                  🪙 {t('Coins Shop', 'কয়েন শপ')}
                  <span className="bg-yellow-500 text-[#081621] font-black h-4 px-1.5 min-w-4 rounded-full text-[9px] flex items-center justify-center animate-pulse">
                    {profile.coins ?? 150}
                  </span>
                </button>
              </div>

              {/* PROFILE SUB-TAB: ORDERS */}
              {profileTab === 'orders' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <h3 className="font-extrabold text-[#081621] text-sm uppercase tracking-wider">{t('My Purchase Orders Database', 'আমার করা সব কেনাকাটার বিবরণ')}</h3>
                  {orders.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-gray-150 shadow-sm p-12 text-center text-slate-400">
                      <ShoppingCart className="h-10 w-10 mx-auto mb-3 text-slate-200" />
                      <p className="text-xs font-semibold">{t('You have not created any order yet. Check out some mini gadgets!', 'আপনি আমাদের শপ থেকে এখনো কোনো গ্যাজেট ক্রয় করেননি।')}</p>
                    </div>
                  ) : (
                    orders.map(order => (
                      <div key={order.id} className="bg-white border border-gray-150 rounded-3xl p-5 md:p-6 shadow-sm space-y-5">
                        <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
                          <div>
                            <p className="font-black text-slate-700">{TRANSLATIONS[lang].orderIdText} {order.id}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                          <p className="font-black text-slate-800 tracking-tight text-sm">৳{order.totalAmount}</p>
                        </div>

                        {/* RENDER DYNAMIC TRACKING STEPPER WINDOW */}
                        <div className="space-y-4">
                          <p className="font-extrabold text-[10px] text-slate-500 uppercase tracking-widest">{t('Live Stepper Progress Tracking Timeline', 'লাইভ ট্র্যাকিং স্ট্যাটাস')}</p>
                          <div className="grid grid-cols-5 gap-1 select-none font-bold text-[9px] relative min-h-16 pt-3">
                            
                            {/* Connecting Line vector representation */}
                            <div className="absolute left-[10%] right-[10%] top-[40%] h-1 bg-gray-200 -z-1">
                              <div
                                style={{
                                  width: order.status === 'delivered' ? '100%' :
                                         order.status === 'out_for_delivery' ? '75%' :
                                         order.status === 'shipped' ? '50%' :
                                         order.status === 'confirmed' ? '25%' : '0%'
                                }}
                                className="bg-[#ef4a23] h-full transition-all duration-500"
                              ></div>
                            </div>

                            {/* Step items mappings */}
                            {[
                              { val: 'pending', en: 'Pending', bn: 'অপেক্ষারত' },
                              { val: 'confirmed', en: 'Confirmed', bn: 'অনুমোদিত' },
                              { val: 'shipped', en: 'Shipped', bn: 'স্থানান্তরিত' },
                              { val: 'out_for_delivery', en: 'Rider Out', bn: 'ডেলিভারিতে' },
                              { val: 'delivered', en: 'Delivered', bn: 'সম্পন্ন' },
                            ].map((step, sIdx) => {
                              const statusFlow: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'out_for_delivery', 'delivered'];
                              const currentActiveIdx = statusFlow.indexOf(order.status);
                              const isDone = sIdx <= currentActiveIdx;
                              const isCurrent = sIdx === currentActiveIdx;

                              return (
                                <div key={step.val} className="flex flex-col items-center text-center space-y-2 relative">
                                  <div className={`h-8 w-8 rounded-full border-2 flex items-center justify-center font-bold text-xs shadow-md transition-all ${
                                    isCurrent ? 'bg-[#ef4a23] text-white border-[#ef4a23] scale-110 animate-bounce' :
                                    isDone ? 'bg-[#081621] text-white border-[#081621]' : 'bg-white text-gray-300 border-gray-200'
                                  }`}>
                                    {isDone ? '✓' : sIdx + 1}
                                  </div>
                                  <span className={`block max-w-16 truncate leading-tight ${isCurrent ? 'text-[#ef4a23] font-black' : isDone ? 'text-slate-700' : 'text-gray-300'}`}>
                                    {lang === 'en' ? step.en : step.bn}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Step log history list details */}
                        <div className="border border-gray-100 rounded-2xl p-4 bg-slate-50/50 space-y-2 font-medium">
                          <p className="text-slate-600 font-extrabold text-[10px] uppercase border-b border-gray-200 pb-1 mb-2">History logs feed</p>
                          {order.statusHistory.map((h, hIdx) => (
                            <div key={hIdx} className="flex items-start gap-2 select-text">
                              <span className="text-emerald-500 font-bold block mt-0.5">•</span>
                              <div>
                                <p className="font-bold text-gray-700 leading-normal">{lang === 'en' ? h.note : h.noteBn}</p>
                                <span className="block text-[8px] text-gray-400 mt-0.5">{new Date(h.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* PROFILE SUB-TAB: WISHLIST */}
              {profileTab === 'wishlist' && (
                <div className="space-y-4 animate-in fade-in duration-300 bg-white rounded-3xl border border-gray-150 p-6 shadow-sm">
                  <h3 className="font-extrabold text-[#081621] text-sm uppercase tracking-wider">{t('My Saved Wishlist Favorites', 'আমার পছন্দের তালিকায় সংরক্ষিত গ্যাজেটস')}</h3>
                  {wishlist.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 space-y-2">
                      <Heart className="h-10 w-10 mx-auto text-slate-200" />
                      <p className="text-xs font-semibold">{t('Your Wishlist is empty. Browse high-tech products and add them here!', 'আপনার পছন্দের কোনো পণ্য সংরক্ষিত নেই।')}</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {products.filter(p => wishlist.includes(p.id)).map(prod => (
                        <div key={prod.id} className="py-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                          <div className="flex gap-3 items-center">
                            {prod.image && (prod.image.startsWith('http') || prod.image.includes('/')) ? (
                              <img
                                src={prod.image}
                                alt={prod.title}
                                className="h-14 w-14 object-contain rounded-lg border border-gray-150 p-1 bg-slate-50"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <span className="text-4xl bg-slate-50 p-2 rounded-lg border">{prod.image}</span>
                            )}
                            <div>
                              <h4 className="font-extrabold text-slate-800 text-xs">{lang === 'en' ? prod.title : prod.titleBn}</h4>
                              <p className="text-rose-500 font-black mt-1">৳{prod.price}</p>
                              {prod.badge && (
                                <span className="inline-block mt-1 bg-orange-100 text-orange-700 text-[8px] font-bold px-2 py-0.5 rounded-full uppercase">
                                  {lang === 'en' ? prod.badge : prod.badgeBn}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2 w-full sm:w-auto">
                            <button
                              type="button"
                              onClick={() => {
                                handleAddToCart(prod);
                                playNotifySound();
                              }}
                              disabled={prod.stock === 0}
                              className={`flex-1 sm:flex-none p-2 px-4 rounded-xl text-[10px] font-extrabold uppercase tracking-wide transition-all ${
                                prod.stock === 0
                                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                  : 'bg-[#ef4a23] hover:bg-[#d63d19] text-white cursor-pointer'
                              }`}
                            >
                              {prod.stock === 0 ? t('Stock Out', 'স্টক শেষ') : t('Add To Cart', 'কার্টে যোগ করুন')}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setWishlist(w => w.filter(id => id !== prod.id));
                                playNotifySound();
                              }}
                              className="p-2 border hover:bg-red-50 hover:text-red-650 rounded-xl transition-colors text-slate-400 flex items-center justify-center cursor-pointer"
                              title="Delete from wishlist"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* PROFILE SUB-TAB: COINS LOYALTY EXCHANGE SHOP */}
              {profileTab === 'coins' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  {/* Current Points block */}
                  <div className="bg-gradient-to-r from-yellow-500 via-amber-500 to-[#ef4a23] text-white rounded-3xl p-6 shadow-md flex justify-between items-center select-none">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <Coins className="h-5.5 w-5.5 text-yellow-250 animate-bounce" />
                        <span className="font-extrabold uppercase tracking-widest text-[9px] text-yellow-100">{t('Real Coins & Coupons Pool', 'কয়েন পয়েন্ট ওয়ালেট')}</span>
                      </div>
                      <p className="text-3xl font-black">{profile.coins ?? 150} <span className="text-base font-medium">{t('Loyalty Coins', 'পয়েন্টস')}</span></p>
                      <p className="text-[10px] text-yellow-50 max-w-sm leading-normal">
                        {t('Gain coins automatically through ratings, sharing tech products, and placing genuine smart orders.', 'লাইভ সাইটে গ্যাজেট কেনাকাটা, রিভিউ বা শেয়ার করার মাধ্যমে আরো কয়েন উপার্জন করুন।')}
                      </p>
                    </div>
                    <span className="text-6xl font-mono opacity-25">🪙</span>
                  </div>

                  {/* Loyalty Points Earning Guide */}
                  <div className="bg-white rounded-3xl border border-gray-150 p-5 shadow-sm space-y-3">
                    <h4 className="font-extrabold text-[#081621] text-xs uppercase tracking-wide flex items-center gap-1.5">
                      <Award className="text-[#ef4a23] h-4.5 w-4.5" />
                      {t('Earning Activity Actions pool', 'কয়েন পয়েন্ট অর্জন পদ্ধতি')}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="border border-slate-150 bg-slate-50/50 rounded-2xl p-3.5 space-y-1">
                        <p className="font-extrabold text-slate-800 text-[10px] flex items-center gap-1">🛍️ {t('Per Purchase Reward', 'কেনাকাটার বোনাস')}</p>
                        <p className="text-[9px] text-slate-550 leading-relaxed">
                          {t('Earn 1 Coin on every ৳10 spent. The coins reflect immediately in your account profile upon checkout verification.', 'প্রতি ৳১০ শপিং করতে আপনি ওয়ালেটে পাবেন ১ কয়েন যা অর্ডার প্লেস হবার সাথেই যোগ হবে।')}
                        </p>
                      </div>
                      <div className="border border-slate-150 bg-slate-50/50 rounded-2xl p-3.5 space-y-1">
                        <p className="font-extrabold text-slate-800 text-[10px] flex items-center gap-1">⭐ {t('Submit Review Reward', 'ফিডব্যাক রিভিউ বোনাস')}</p>
                        <p className="text-[9px] text-slate-550 leading-relaxed">
                          {t('Earn 30 Coins upon writing comments & rating stars to help standard user validation.', 'যেকোনো মিনি গ্যাজেটের নিচে আপনার রিলেটেড মূল্যবান মন্তব্য দিলেই ক্রেডিট ওয়ালেটে পাবেন ৩০ কয়েন।')}
                        </p>
                      </div>
                      <div className="border border-slate-150 bg-slate-50/50 rounded-2xl p-3.5 space-y-1">
                        <p className="font-extrabold text-slate-800 text-[10px] flex items-center gap-1">🔗 {t('Share Products Reward', 'সোশ্যাল শেয়ারিং বোনাস')}</p>
                        <p className="text-[9px] text-slate-550 leading-relaxed">
                          {t('Earn flat 15 coins for sharing link details in friends inbox, Facebook or copy buttons.', 'গেজেট শেয়ার কপি লিংকে ক্লিক অথবা মেসেঞ্জারে শেয়ার করার জন্য প্রতিবারে পাবেন ১৫ সলিড কয়েন।')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Swap list block */}
                  <div className="bg-white rounded-3xl border border-gray-150 p-5 shadow-sm space-y-4">
                    <h4 className="font-extrabold text-[#081621] text-xs uppercase tracking-wide flex items-center gap-1.5 select-none">
                      <Gift className="text-orange-500 h-4.5 w-4.5" />
                      {t('Exchange Points for Coupon Discounts', 'পয়েন্টস দিয়ে আকর্ষণীয় কেনাকাটার কুপন সংগ্রহ করুন')}
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* FREEDEL Coupon */}
                      <div className="border border-indigo-100 bg-indigo-50/10 rounded-2xl p-4 flex flex-col justify-between items-start space-y-3.5 relative overflow-hidden">
                        <div className="space-y-1">
                          <span className="bg-indigo-600 text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Free Delivery</span>
                          <h5 className="font-black text-slate-850 text-[13px]">{t('Zero Delivery Charges', 'ডেলিভারি চার্জ ০')}</h5>
                          <p className="text-[9px] text-slate-500 leading-tight">
                            {t('Exchange 150 points for free country-wide delivery. Coupon: "FREEDEL"', '১৫০ কয়েনে পান সারা দেশে যেকোনো অর্ডারে ফ্রি ডেলিভারি চার্জ সুবিধা।')}
                          </p>
                        </div>
                        <div className="w-full flex justify-between items-center pt-2.5 border-t border-indigo-50/50">
                          <span className="font-sans font-black text-indigo-700 text-[10px]">🪙 150 Coins</span>
                          <button
                            type="button"
                            onClick={() => {
                              const currCoins = profile.coins ?? 150;
                              if (currCoins < 150) {
                                alert(t('Insufficient Coins! Share products or create orders to gain coins.', 'দুঃখিত! আপনার ওয়ালেটে পর্যাপ্ত কয়েন পয়েন্টস নেই।'));
                                return;
                              }
                              setProfile(p => ({ ...p, coins: currCoins - 150 }));
                              setUnlockedCoupons(c => c.includes('FREEDEL') ? c : [...c, 'FREEDEL']);
                              addSysNotification("Unlocked Free Delivery Coupon Code: FREEDEL", "ফ্রি ডেলিভারি চার্জ কুপন FREEDEL আনলক করা হয়েছে!");
                              playNotifySound();
                            }}
                            className={`p-1.5 px-3 rounded-lg text-[9px] font-extrabold uppercase tracking-widest transition-colors cursor-pointer ${
                              unlockedCoupons.includes('FREEDEL')
                                ? 'bg-emerald-500 text-white hover:bg-emerald-650'
                                : 'bg-indigo-650 text-white hover:bg-indigo-700'
                            }`}
                          >
                            {unlockedCoupons.includes('FREEDEL') ? t('OWNED', 'কালেক্টেড') : t('SWAP', 'সংগ্রহ')}
                          </button>
                        </div>
                      </div>

                      {/* DISCOUNT50 Coupon */}
                      <div className="border border-rose-100 bg-rose-50/10 rounded-2xl p-4 flex flex-col justify-between items-start space-y-3.5 relative overflow-hidden">
                        <div className="space-y-1">
                          <span className="bg-rose-500 text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">৳50 Discount</span>
                          <h5 className="font-black text-slate-850 text-[13px]">{t('৳50 Flat Off', '৳৫০ সলিড ছাড়')}</h5>
                          <p className="text-[9px] text-slate-500 leading-tight">
                            {t('Exchange 100 points for flat ৳50 cash-off at checkout. Coupon: "DISCOUNT50"', '১০০ কয়েনে পান সরাসরি ইনভয়েসে ৳৫০ চূড়ান্ত ক্যাশ ডিসকাউন্ট সুবিধা।')}
                          </p>
                        </div>
                        <div className="w-full flex justify-between items-center pt-2.5 border-t border-rose-50/50">
                          <span className="font-sans font-black text-rose-700 text-[10px]">🪙 100 Coins</span>
                          <button
                            type="button"
                            onClick={() => {
                              const currCoins = profile.coins ?? 150;
                              if (currCoins < 100) {
                                alert(t('Insufficient Coins! Share products or create orders to gain coins.', 'দুঃখিত! আপনার ওয়ালেটে পর্যাপ্ত কয়েন পয়েন্টস নেই।'));
                                return;
                              }
                              setProfile(p => ({ ...p, coins: currCoins - 100 }));
                              setUnlockedCoupons(c => c.includes('DISCOUNT50') ? c : [...c, 'DISCOUNT50']);
                              addSysNotification("Unlocked ৳50 Cash Discount Coupon: DISCOUNT50", "৳৫০ লয়্যাল কুপন DISCOUNT50 আনলক করা হয়েছে!");
                              playNotifySound();
                            }}
                            className={`p-1.5 px-3 rounded-lg text-[9px] font-extrabold uppercase tracking-widest transition-colors cursor-pointer ${
                              unlockedCoupons.includes('DISCOUNT50')
                                ? 'bg-emerald-500 text-white hover:bg-emerald-650'
                                : 'bg-rose-650 text-white hover:bg-rose-700'
                            }`}
                          >
                            {unlockedCoupons.includes('DISCOUNT50') ? t('OWNED', 'কালেক্টেড') : t('SWAP', 'সংগ্রহ')}
                          </button>
                        </div>
                      </div>

                      {/* DISCOUNT100 Coupon */}
                      <div className="border border-green-105 bg-green-500/5 rounded-2xl p-4 flex flex-col justify-between items-start space-y-3.5 relative overflow-hidden">
                        <div className="space-y-1">
                          <span className="bg-emerald-600 text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">৳100 Discount</span>
                          <h5 className="font-black text-slate-850 text-[13px]">{t('৳100 Mega Discount', '৳১০০ মেগা ছাড়')}</h5>
                          <p className="text-[9px] text-slate-500 leading-tight">
                            {t('Exchange 200 points for flat ৳100 cash-off at checkout. Coupon: "DISCOUNT100"', '২০০ কয়েনে পান ইনভয়েসে সরাসরি ৳১০০ মেগা ক্যাশ ডিসকাউন্ট সুবিধা।')}
                          </p>
                        </div>
                        <div className="w-full flex justify-between items-center pt-2.5 border-t border-emerald-50/50">
                          <span className="font-sans font-black text-emerald-700 text-[10px]">🪙 200 Coins</span>
                          <button
                            type="button"
                            onClick={() => {
                              const currCoins = profile.coins ?? 150;
                              if (currCoins < 200) {
                                alert(t('Insufficient Coins! Share products or create orders to gain coins.', 'দুঃখিত! আপনার ওয়ালেটে পর্যাপ্ত কয়েন পয়েন্টস নেই।'));
                                return;
                              }
                              setProfile(p => ({ ...p, coins: currCoins - 200 }));
                              setUnlockedCoupons(c => c.includes('DISCOUNT100') ? c : [...c, 'DISCOUNT100']);
                              addSysNotification("Unlocked ৳100 Cash Discount Coupon: DISCOUNT100", "৳১০০ লয়্যাল কুপন DISCOUNT100 আনলক করা হয়েছে!");
                              playNotifySound();
                            }}
                            className={`p-1.5 px-3 rounded-lg text-[9px] font-extrabold uppercase tracking-widest transition-colors cursor-pointer ${
                              unlockedCoupons.includes('DISCOUNT100')
                                ? 'bg-emerald-500 text-white hover:bg-emerald-650'
                                : 'bg-emerald-650 text-white hover:bg-emerald-700'
                            }`}
                          >
                            {unlockedCoupons.includes('DISCOUNT100') ? t('OWNED', 'কালেক্টেড') : t('SWAP', 'সংগ্রহ')}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Purchased Active List displays */}
                  {unlockedCoupons.length > 0 && (
                    <div className="bg-white rounded-3xl border border-gray-150 p-5 shadow-sm space-y-3">
                      <h4 className="font-extrabold text-[#081621] text-xs uppercase tracking-wide tracking-tight flex items-center gap-1.5 select-none">
                        🔑 {t('My Available Loyalty Promo Codes to apply at checkout', 'আমার সক্রিয় লয়্যাল কুপন কোডসমূহ')}
                      </h4>
                      <div className="flex flex-wrap gap-2.5">
                        {unlockedCoupons.map((code) => (
                          <div key={code} className="border border-green-200 bg-green-50/40 rounded-xl p-3 flex gap-4 items-center justify-between min-w-48 shadow-sm">
                            <div>
                              <p className="font-mono font-black text-[#081621] tracking-wider text-xs select-all bg-white border px-2 py-0.5 rounded shadow-inner">{code}</p>
                              <span className="block text-[8px] text-gray-400 font-bold mt-1 uppercase">✓ Copy, Click Apply below</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setAppliedPromo(code);
                                playNotifySound();
                                addSysNotification(`Quick Applied coupon "${code}"! Go to Checkout to see invoice details.`, `সহজ কুপন কোড "${code}" সক্রিয় করা হয়েছে!`);
                              }}
                              className="bg-green-600 hover:bg-green-700 text-white font-extrabold text-[8px] tracking-wider p-1 py-1.5 px-2 rounded-lg cursor-pointer"
                            >
                              {appliedPromo === code ? t('ACTIVE', 'যুক্ত!') : t('QUICK APPLY', 'ব্যবহার')}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* COMPREHENSIVE ABOUT US STATIC PANEL */}
        {activePage === 'about' && (
          <AboutSection lang={lang} t={t} />
        )}

        {/* COMPREHENSIVE CONTACT US CHANNELS FIELD */}
        {activePage === 'contact' && (
          <ContactSection lang={lang} t={t} />
        )}

        {/* ADMINISTRATIVE SYSTEM CONFIGURATION PORTAL */}
        {activePage === 'admin' && (
          <AdminPanel
            products={products}
            categories={categories}
            orders={orders}
            lang={lang}
            translations={TRANSLATIONS}
            userProfile={profile}
            userWishlist={wishlist}
            onUpdateProfile={setProfile}
            onAddProduct={(newProd) => {
              setProducts(prev => [newProd, ...prev]);
              dbAPI.setProduct(newProd); // Firebase Save Item
            }}
            onUpdateProduct={(updatedProd) => {
              setProducts(prev => prev.map(p => p.id === updatedProd.id ? updatedProd : p));
              dbAPI.setProduct(updatedProd); // Firebase Persistent Sync
            }}
            onUpdateProductStock={(id, stock) => {
              setProducts(prev => prev.map(p => {
                if (p.id === id) {
                  const updated = { ...p, stock, available: stock > 0 };
                  dbAPI.setProduct(updated); // Sync individual stock updates
                  return updated;
                }
                return p;
              }));
            }}
            onToggleProductAvailable={(id) => {
              setProducts(prev => prev.map(p => {
                if (p.id === id) {
                  const updated = { ...p, available: !p.available };
                  dbAPI.setProduct(updated); // Sync individual availability toggles
                  return updated;
                }
                return p;
              }));
            }}
            onDeleteProduct={(id) => {
              setProducts(prev => prev.filter(p => p.id !== id));
              dbAPI.removeProduct(id); // Firebase Delete Doc
            }}
            onAddCategory={(newCat) => {
              setCategories(prev => [...prev, newCat]);
              dbAPI.setCategory(newCat); // Firebase Save category
            }}
            onDeleteCategory={(id) => {
              setCategories(prev => prev.filter(c => c.id !== id));
              dbAPI.removeCategory(id); // Firebase Delete dynamic Category
            }}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            playNotifySound={playNotifySound}
            onClose={() => setActivePage('shop')}
            
            // Slide Banners parameters
            carouselDeals={carouselDeals}
            onAddCarouselDeal={(newDeal) => {
              setCarouselDeals(prev => [...prev, newDeal]);
              dbAPI.setCarouselDeal(newDeal);
            }}
            onUpdateCarouselDeal={(updated) => {
              setCarouselDeals(prev => prev.map(d => d.id === updated.id ? updated : d));
              dbAPI.setCarouselDeal(updated);
            }}
            onDeleteCarouselDeal={(id) => {
              setCarouselDeals(prev => prev.filter(d => d.id !== id));
              dbAPI.removeCarouselDeal(id);
            }}

            noticeSettings={noticeSettings}
            onUpdateNoticeSettings={setNoticeSettings}
            shopLogo={shopLogo}
            onUpdateShopLogo={setShopLogo}
            bannerSettings={bannerSettings}
            onUpdateBannerSettings={setBannerSettings}
          />
        )}
      </main>

      {/* 3. Specs comparison Matrix Drawer modal overlay */}
      {compareTableOpen && compareList.length > 0 && (
        <div id="compare-modal" className="fixed inset-0 bg-black/60 flex items-center justify-center z-[130] p-4 animate-in fade-in select-none">
          <div className="w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-200 p-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-[#081621] text-xs uppercase tracking-wider flex items-center gap-1.5">
                <RefreshCw className="h-4.5 w-4.5 animate-spin text-[#ef4a23]" />
                {TRANSLATIONS[lang].compareTitle}
              </h3>
              <button
                onClick={() => setCompareTableOpen(false)}
                className="text-gray-400 hover:text-[#ef4a23] font-bold text-xs cursor-pointer h-7 w-7 bg-gray-50 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse border border-gray-100">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="p-3 font-extrabold text-gray-500 border border-gray-100">{t('Features spec matrix', 'টেকনিক্যাল সূচক')}</th>
                    {compareList.map(item => (
                      <th key={item.id} className="p-3 text-slate-800 font-black border border-gray-100">
                        <span className="text-base mr-1 block text-center mb-1">
                          {item.image && (item.image.startsWith('http') || item.image.includes('/') || item.image.includes('.')) ? (
                            <img
                              src={item.image}
                              alt="thumbnail"
                              className="h-6 w-6 object-contain inline-block bg-slate-50 border border-gray-100 rounded"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=50&q=80';
                              }}
                            />
                          ) : (
                            <span className="text-base">{item.image}</span>
                          )}
                        </span>
                        <p className="line-clamp-1">{lang === 'en' ? item.title : item.titleBn}</p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-bold text-gray-500 border border-gray-100 bg-slate-50/50">{t('Direct cash Price', 'ক্যাশ ডিসকাউন্ট মূল্য')}</td>
                    {compareList.map(item => (
                      <td key={item.id} className="p-3 font-black text-[#ef4a23] border border-gray-100">৳{item.price} BDT</td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-bold text-gray-500 border border-gray-100 bg-slate-50/50">{t('Category list type', 'ক্যাটাগরি গ্রুপ')}</td>
                    {compareList.map(item => (
                      <td key={item.id} className="p-3 uppercase font-bold text-gray-400 border border-gray-100">{item.category}</td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-bold text-gray-500 border border-gray-100 bg-slate-50/50">{t('Star Level Score', 'গ্রাহক পর্যালোচনা')}</td>
                    {compareList.map(item => (
                      <td key={item.id} className="p-3 font-extrabold text-amber-500 border border-gray-100">{item.rating}★ ({item.reviewsCount})</td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-bold text-gray-500 border border-gray-100 bg-slate-50/50">{t('Core specifications highlights', 'মূল প্রযুক্তিগত বৈশিষ্ট্য সমূহ')}</td>
                    {compareList.map(item => (
                      <td key={item.id} className="p-3 border border-gray-100 select-all leading-relaxed">
                        <ul className="space-y-1 list-disc pl-3">
                          {(lang === 'en' ? item.features : item.featuresBn).slice(0, 3).map((f, idx) => (
                            <li key={idx}>{f}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-3">
              <button
                onClick={() => setCompareList([])}
                className="bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-650 text-[10px] font-bold px-4 py-2 rounded-lg cursor-pointer"
              >
                {t('Clear List selection trackers', 'তুলনা তালিকা সম্পূর্ণ মুছুন')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Sliding Shopping cart Drawer slide layout panel */}
      {cartDrawerOpen && (
        <div id="cart-drawer-overlay" className="fixed inset-0 bg-black/60 z-50 flex justify-end animate-in fade-in select-none">
          <div className="w-full max-w-sm bg-white h-full shadow-2xl p-6.5 flex flex-col justify-between overflow-hidden animate-in slide-in-from-right-15 duration-200">
            <div>
              <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-5">
                <h3 className="font-extrabold text-[#081621] text-xs uppercase tracking-wider flex items-center gap-1.5ClassName">
                  🛒 {TRANSLATIONS[lang].cartTitle}
                </h3>
                <button
                  onClick={() => setCartDrawerOpen(false)}
                  className="text-gray-400 hover:text-[#ef4a23] cursor-pointer text-sm font-bold h-7.5 w-7.5 bg-gray-50 rounded-full flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-20 space-y-3">
                  <span className="text-5xl block animate-bounce">🛒</span>
                  <p className="text-xs font-bold text-gray-400 leading-normal">{TRANSLATIONS[lang].cartEmpty}</p>
                </div>
              ) : (
                /* Items scrolling rows */
                <div className="divide-y divide-gray-100 max-h-[350px] overflow-y-auto pr-1">
                  {cart.map((cartItem, idx) => (
                    <div key={idx} className="py-4.5 flex gap-3 text-xs leading-normal">
                      {cartItem.item.image && (cartItem.item.image.startsWith('http') || cartItem.item.image.includes('/') || cartItem.item.image.includes('.')) ? (
                        <img
                          src={cartItem.item.image}
                          alt="thumbnail"
                          className="h-10 w-10 object-contain bg-slate-50 border p-0.5 rounded-lg select-none"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=50&q=80';
                          }}
                        />
                      ) : (
                        <span className="text-3xl inline-block bg-slate-50 border p-1 rounded-lg select-none">{cartItem.item.image}</span>
                      )}
                      <div className="flex-1 space-y-1">
                        <p className="font-bold text-slate-800 line-clamp-1">{lang === 'en' ? cartItem.item.title : cartItem.item.titleBn}</p>
                        <p className="text-[#ef4a23] font-extrabold">৳{cartItem.item.price}</p>
                        
                        {/* Adjust qty panel */}
                        <div className="flex items-center gap-2 pt-1 font-bold">
                          <button
                            onClick={() => handleUpdateCartQty(idx, -1)}
                            className="h-6 w-6 rounded bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 cursor-pointer flex items-center justify-center text-xs"
                          >
                            -
                          </button>
                          <span>{cartItem.quantity}</span>
                          <button
                            onClick={() => handleUpdateCartQty(idx, 1)}
                            className="h-6 w-6 rounded bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 cursor-pointer flex items-center justify-center text-xs"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setCart(prev => prev.filter((_, i) => i !== idx));
                          playNotifySound();
                        }}
                        className="text-gray-300 hover:text-[#ef4a23] h-fit md:p-1.5 cursor-pointer flex items-center justify-center"
                        title="Delete from cart"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Total checkout CTA footer */}
            {cart.length > 0 && (
              <div className="border-t border-gray-150 pt-4 space-y-3.5 select-none bg-slate-50/50 p-4 rounded-2xl">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-gray-500">
                    <p>{TRANSLATIONS[lang].cartTotal}</p>
                    <p className="font-extrabold text-slate-700">৳{cartSubtotal}</p>
                  </div>
                  <div className="flex justify-between border-t border-gray-100 pt-2 text-[#ef4a23] font-black text-sm">
                    <p>{TRANSLATIONS[lang].grandTotal}</p>
                    <p>৳{grandTotal} <span className="text-[8px] text-gray-400 font-medium">({t('Includes Flat Courier', 'কুরিয়ার ফি সহ')})</span></p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCartDrawerOpen(false);
                    setActivePage('checkout');
                  }}
                  className="w-full bg-[#ef4a23] text-white hover:bg-[#d63d19] font-bold text-xs py-3.5 rounded-xl cursor-pointer shadow flex items-center justify-center gap-1 transition-colors"
                >
                  {TRANSLATIONS[lang].checkoutBtn}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4.5 Brand Premium Multi-Column Footer block with social links */}
      <footer className="bg-[#081621] text-gray-400 text-xs border-t border-gray-800 mt-16 select-none font-sans">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand/Logo col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {shopLogo.imageUrl ? (
                <div className="h-8 w-8 rounded-lg overflow-hidden border border-gray-700 bg-white shadow flex items-center justify-center shrink-0">
                  <img src={shopLogo.imageUrl} className="h-full w-full object-contain" alt="Shop Brand Logo" referrerPolicy="no-referrer" />
                </div>
              ) : (
                <div className="h-8 w-8 flex items-center justify-center bg-[#ef4a23] rounded-lg font-black text-white text-[9px] uppercase tracking-tighter shrink-0">
                  {shopLogo.emoji}
                </div>
              )}
              <h2 className="text-sm font-extrabold text-white tracking-tight uppercase">
                {shopLogo.text}<span className="text-[#ef4a23]">.BD</span>
              </h2>
            </div>
            <p className="text-[11px] leading-relaxed text-gray-550 font-semibold select-text">
              {t(
                'Bangladesh\'s most trusted dynamic tech gadgets shop providing cash on delivery & reliable brand warranty for premium gear.',
                'বাংলাদেশে নির্ভরযোগ্য ওয়ারেন্টি ও ক্যাশ অন ডেলিভারি সুবিধাসহ উন্নত প্রযুক্তির টেক গ্যাজেট ও অ্যাক্সেসরিজ ক্রয়ের অন্যতম সেরা প্ল্যাটফর্ম।'
              )}
            </p>
          </div>

          {/* Quick links col */}
          <div className="space-y-3.5">
            <h4 className="text-white font-extrabold text-[11px] uppercase tracking-wider">{t('Corporate Links', 'কর্পোরেট লিংক')}</h4>
            <ul className="space-y-2 font-bold text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => { setActivePage('shop'); setSelectedProduct(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  🚀 {t('Browse Tech Catalog', 'ক্যাটালগ ব্রাউজ করুন')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { setActivePage('about'); window.scrollTo({ top: 380, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  🏢 {t('About Company Story', 'আমাদের সম্পর্কে জানুন')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { setActivePage('contact'); window.scrollTo({ top: 380, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  📞 {t('Get in Touch with Us', 'আমাদের সাথে যোগাযোগ করুন')}
                </button>
              </li>
            </ul>
          </div>

          {/* Legal and Support col */}
          <div className="space-y-3.5">
            <h4 className="text-white font-extrabold text-[11px] uppercase tracking-wider">{t('Customer Support', 'গ্রাহক সেবা')}</h4>
            <ul className="space-y-2 font-bold text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => { setActivePage('profile'); setProfileTab('orders'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  📦 {t('Track Purchase Order', 'অর্ডার ট্র্যাক করুন')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { setActivePage('profile'); setProfileTab('coins'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  🪙 {t('Loyalty Gold Coupons', 'লয়্যালটি কুপন কোড')}
                </button>
              </li>
              <li className="text-gray-500 text-[10px] select-text">
                📞 Hotline: <span className="text-orange-400 font-mono">+880 1987-654321</span>
              </li>
            </ul>
          </div>

          {/* Connect & Social links col */}
          <div className="space-y-4">
            <h4 className="text-white font-extrabold text-[11px] uppercase tracking-wider">{t('Join Our Social Community', 'সামাজিক যোগাযোগ মাধ্যম')}</h4>
            <div className="flex flex-wrap gap-2 pt-1 font-sans">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="h-8 px-3.5 bg-sky-950 hover:bg-sky-900 border border-sky-850 text-white rounded-lg font-extrabold flex items-center justify-center gap-1.5 transition-all text-[9.5px] uppercase tracking-wider shadow-sm"
              >
                <span>🌍</span> Facebook
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="h-8 px-3.5 bg-red-950 hover:bg-red-900 border border-red-900 text-white rounded-lg font-extrabold flex items-center justify-center gap-1.5 transition-all text-[9.5px] uppercase tracking-wider shadow-sm"
              >
                <span>🔴</span> YouTube
              </a>
              <a
                href="https://whatsapp.com"
                target="_blank"
                rel="noreferrer"
                className="h-8 px-3.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-990 text-white rounded-lg font-extrabold flex items-center justify-center gap-1.5 transition-all text-[9.5px] uppercase tracking-wider shadow-sm"
              >
                <span>💬</span> WhatsApp
              </a>
            </div>
            <p className="text-[10px] text-gray-400 leading-relaxed font-mono select-text mt-3">
              © {new Date().getFullYear()} {shopLogo.text}.BD. All Official Rights Conferred. Made with custom loyalty system in BD.
            </p>
          </div>

        </div>
      </footer>

      {/* 5. Live NLP Responsive Customer Chat Support Widget */}
      <LiveChatBot
        products={products}
        lang={lang}
        translations={TRANSLATIONS}
      />

    </div>
  );
}
