/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from 'react';
import { AreaChart, ShoppingBag, Plus, Trash2, Edit2, Play, ToggleLeft, ToggleRight, Database, FolderPlus, ArrowLeft, RefreshCw, BarChart3, ListOrdered, ClipboardList, Image } from 'lucide-react';
import { Product, Category, Order, OrderStatus } from '../types';

interface AdminPanelProps {
  products: Product[];
  categories: Category[];
  orders: Order[];
  lang: 'en' | 'bn';
  translations: any;
  onAddProduct: (product: any) => void;
  onUpdateProduct: (product: Product) => void;
  onUpdateProductStock: (id: string, newStock: number) => void;
  onToggleProductAvailable: (id: string) => void;
  onDeleteProduct: (id: string) => void;
  onAddCategory: (category: any) => void;
  onDeleteCategory: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, note: string, noteBn: string) => void;
  playNotifySound: () => void;
  onClose: () => void;

  userProfile?: any;
  userWishlist?: string[];
  onUpdateProfile?: (profile: any) => void;

  // Banner slides deals CRUD custom operations
  carouselDeals: any[];
  onAddCarouselDeal: (deal: any) => void;
  onUpdateCarouselDeal: (deal: any) => void;
  onDeleteCarouselDeal: (id: string) => void;

  // Notice board, logo and theme customization
  noticeSettings: { textEn: string; textBn: string; active: boolean };
  onUpdateNoticeSettings: (settings: any) => void;
  shopLogo: { text: string; subEn: string; subBn: string; emoji: string; imageUrl?: string };
  onUpdateShopLogo: (logo: any) => void;
  bannerSettings: { textPosition: 'left' | 'center' | 'right'; heightPreset: 'default' | 'tall'; gradientPreset: 'desh-dark' | 'sunset-glow' | 'cyberpunk' | 'mint-forest' };
  onUpdateBannerSettings: (settings: any) => void;
}

export default function AdminPanel({
  products,
  categories,
  orders,
  lang,
  translations,
  onAddProduct,
  onUpdateProduct,
  onUpdateProductStock,
  onToggleProductAvailable,
  onDeleteProduct,
  onAddCategory,
  onDeleteCategory,
  onUpdateOrderStatus,
  playNotifySound,
  onClose,
  
  userProfile,
  userWishlist = [],
  onUpdateProfile,

  carouselDeals,
  onAddCarouselDeal,
  onUpdateCarouselDeal,
  onDeleteCarouselDeal,

  noticeSettings,
  onUpdateNoticeSettings,
  shopLogo,
  onUpdateShopLogo,
  bannerSettings,
  onUpdateBannerSettings
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'categories' | 'orders' | 'banners' | 'customers' | 'settings'>('stats');

  // Product Addition forms states
  const [bannerFormOpen, setBannerFormOpen] = useState(false);
  const [newBannerEn, setNewBannerEn] = useState('');
  const [newBannerBn, setNewBannerBn] = useState('');
  const [newBannerCode, setNewBannerCode] = useState('');
  const [newBannerMedia, setNewBannerMedia] = useState('');

  // Editing banner modes states
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [editBannerEn, setEditBannerEn] = useState('');
  const [editBannerBn, setEditBannerBn] = useState('');
  const [editBannerCode, setEditBannerCode] = useState('');
  const [editBannerMedia, setEditBannerMedia] = useState('');

  const [prodFormOpen, setProdFormOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTitleBn, setNewTitleBn] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDescBn, setNewDescBn] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newCategory, setNewCategory] = useState(categories[0]?.id || '');
  const [newStock, setNewStock] = useState('20');
  const [newBadge, setNewBadge] = useState('Special');
  const [newBadgeBn, setNewBadgeBn] = useState('বিশেষ ছাড়');
  const [newFeatures, setNewFeatures] = useState('');
  const [newFeaturesBn, setNewFeaturesBn] = useState('');
  const [newImage, setNewImage] = useState('⚙️');
  const [newVideo, setNewVideo] = useState('');

  // Product Editing form states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTitleBn, setEditTitleBn] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editDescBn, setEditDescBn] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editStock, setEditStock] = useState('0');
  const [editBadge, setEditBadge] = useState('');
  const [editBadgeBn, setEditBadgeBn] = useState('');
  const [editFeatures, setEditFeatures] = useState('');
  const [editFeaturesBn, setEditFeaturesBn] = useState('');
  const [editImage, setEditImage] = useState('⚙️');
  const [editVideo, setEditVideo] = useState('');

  // Category addition states
  const [newCatName, setNewCatName] = useState('');
  const [newCatNameBn, setNewCatNameBn] = useState('');
  const [newCatBannerUrl, setNewCatBannerUrl] = useState('');

  const t = (en: string, bn: string) => (lang === 'en' ? en : bn);

  // Sales Analytics details
  const totalSalesAmount = orders
    .filter(o => o.status === 'delivered')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const estimatedRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  const handleProductSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newPrice || !newCategory) return;

    onAddProduct({
      id: 'p_custom_' + Date.now(),
      title: newTitle,
      titleBn: newTitleBn || newTitle,
      description: newDesc,
      descriptionBn: newDescBn || newDesc,
      price: Number(newPrice),
      category: newCategory,
      image: newImage || '⚙️',
      video: newVideo || '',
      rating: 5.0,
      reviewsCount: 0,
      stock: Number(newStock),
      available: Number(newStock) > 0,
      features: newFeatures.split('\n').filter(Boolean),
      featuresBn: newFeaturesBn.split('\n').filter(Boolean),
      badge: newBadge,
      badgeBn: newBadgeBn
    });

    // Reset
    setNewTitle('');
    setNewTitleBn('');
    setNewDesc('');
    setNewDescBn('');
    setNewPrice('');
    setNewStock('20');
    setNewFeatures('');
    setNewFeaturesBn('');
    setNewImage('⚙️');
    setNewVideo('');
    setProdFormOpen(false);
    playNotifySound();
  };

  const handleProductUpdateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editTitle || !editPrice || !editCategory) return;

    onUpdateProduct({
      ...editingProduct,
      title: editTitle,
      titleBn: editTitleBn || editTitle,
      description: editDesc,
      descriptionBn: editDescBn || editDesc,
      price: Number(editPrice),
      category: editCategory,
      image: editImage || '⚙️',
      video: editVideo || '',
      stock: Number(editStock),
      available: Number(editStock) > 0,
      badge: editBadge,
      badgeBn: editBadgeBn,
      features: editFeatures.split('\n').filter(Boolean),
      featuresBn: editFeaturesBn.split('\n').filter(Boolean)
    });

    setEditingProduct(null);
    playNotifySound();
  };

  const handleCategorySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim() || !newCatNameBn.trim()) return;

    onAddCategory({
      id: 'cat_custom_' + Date.now(),
      name: newCatName,
      nameBn: newCatNameBn,
      icon: 'Folder',
      bannerUrl: newCatBannerUrl.trim() || 'https://images.unsplash.com/photo-1618945032043-a0981cf03b15?w=1200&q=80'
    });

    setNewCatName('');
    setNewCatNameBn('');
    setNewCatBannerUrl('');
    playNotifySound();
  };

  const handleAdvanceOrderStatus = (order: Order) => {
    const statusFlow: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'out_for_delivery', 'delivered'];
    const currentIdx = statusFlow.indexOf(order.status);
    if (currentIdx === -1 || currentIdx === statusFlow.length - 1) return;

    const nextStatus = statusFlow[currentIdx + 1];
    
    // Auto-generate status update description details
    let noteEn = '';
    let noteBn = '';
    switch (nextStatus) {
      case 'confirmed':
        noteEn = 'Your order has been verified and confirmed by dispatch.';
        noteBn = 'আপনার অর্ডার সফলভাবে যাচাই করা হয়েছে এবং নিশ্চিত করা হয়েছে।';
        break;
      case 'shipped':
        noteEn = 'The package was handed over to Steadfast Courier Services.';
        noteBn = 'কুরিয়ার সার্ভিসে আপনার পার্সেলটি সফলভাবে হস্তান্তর করা হয়েছে।';
        break;
      case 'out_for_delivery':
        noteEn = 'Our delivery partner is out for delivery in your area.';
        noteBn = 'রিয়েল-টাইম ডেলিভারি রাইডার আপনার গন্তব্যের উদ্দেশ্যে রওনা হয়েছেন।';
        break;
      case 'delivered':
        noteEn = 'Order successfully delivered. Thank you!';
        noteBn = 'ডেলিভারি সম্পন্ন হয়েছে। আমাদের সাথে থাকার জন্য ধন্যবাদ!';
        break;
    }

    onUpdateOrderStatus(order.id, nextStatus, noteEn, noteBn);
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 p-4 md:p-8 font-sans select-none animate-in fade-in max-w-7xl mx-auto rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 pb-5 mb-6 gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-[#081621] tracking-tight">{translations[lang].adminTitle}</h2>
          <p className="text-xs text-gray-400 mt-1">⚙️ {t('Configure, inventory control, and test real-time ordering status tracks.', 'মজুদ পণ্য যোগ/ডিলিট, ক্যাটাগরি তৈরি এবং ওয়ান-ক্লিক ট্র্যাকিং পরিবর্তন করার ড্যাশবোর্ড।')}</p>
        </div>
        <button
          onClick={onClose}
          className="bg-[#081621] text-white hover:bg-[#ef4a23] text-xs font-bold px-4.5 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('Back to Shop', 'শপ ড্যাশবোর্ডে ফিরে যান')}
        </button>
      </div>

      {/* Mini tabs options */}
      <div className="flex flex-wrap gap-1 border-b border-gray-200 pb-2 mb-6">
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${
            activeTab === 'stats' ? 'bg-[#081621] text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          {translations[lang].salesStats}
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${
            activeTab === 'products' ? 'bg-[#081621] text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
          }`}
        >
          <Database className="h-4 w-4" />
          {translations[lang].productCrudTitle}
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${
            activeTab === 'categories' ? 'bg-[#081621] text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
          }`}
        >
          <FolderPlus className="h-4 w-4" />
          {translations[lang].categoryManage}
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${
            activeTab === 'orders' ? 'bg-[#081621] text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          {translations[lang].ordersList}
          {orders.filter(o => o.status === 'pending').length > 0 && (
            <span className="h-2 w-2 rounded-full bg-red-500 inline-block animate-ping"></span>
          )}
        </button>

        <button
          onClick={() => {
            setActiveTab('banners');
            playNotifySound();
          }}
          className={`flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${
            activeTab === 'banners' ? 'bg-[#081621] text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
          }`}
        >
          <Image className="h-4 w-4" />
          {t('Offer Banners & Slides', 'ব্যানার ও অফার')}
        </button>

        <button
          onClick={() => {
            setActiveTab('customers');
            playNotifySound();
          }}
          className={`flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${
            activeTab === 'customers' ? 'bg-[#081621] text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
          }`}
        >
          👥 {t('Customer Loyalty Logs', 'গ্রাহক লয়্যালটি ডাটাবেজ')}
        </button>

        <button
          onClick={() => {
            setActiveTab('settings');
            playNotifySound();
          }}
          className={`flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer transition-colors ${
            activeTab === 'settings' ? 'bg-[#081621] text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
          }`}
        >
          ⚙️ {t('Theme & Shop Customizer', 'থিম ও শপ কাস্টমাইজেশন')}
        </button>
      </div>

      {/* Tabs panels contents */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{translations[lang].revenue}</span>
                <h3 className="text-2xl font-black text-[#081621] mt-1">৳{estimatedRevenue}</h3>
                <span className="text-[9px] text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded-full inline-block mt-2">
                  ✓ ৳{totalSalesAmount} {t('Delivered Completed', 'ডেলিভারি সম্পন্ন')}
                </span>
              </div>
              <div className="h-12 w-12 rounded-xl bg-orange-50 text-[#ef4a23] flex items-center justify-center font-black text-xl">৳</div>
            </div>

            <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{translations[lang].totalOrders}</span>
                <h3 className="text-2xl font-black text-[#081621] mt-1">{orders.length} Orders</h3>
                <span className="text-[9px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-full inline-block mt-2">
                  ⏱ {orders.filter(o => o.status === 'pending').length} {t('Awaiting Action', 'অপেক্ষারত অর্ডার')}
                </span>
              </div>
              <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <ShoppingBag className="h-6 w-6" />
              </div>
            </div>

            <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{translations[lang].totalProducts}</span>
                <h3 className="text-2xl font-black text-[#081621] mt-1">{products.length} Gadgets</h3>
                <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-2">
                  ✓ {products.filter(p => p.stock > 0).length} {t('Active In-Stock', 'স্টকে এভেলেবল রয়েছে')}
                </span>
              </div>
              <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Database className="h-6 w-6" />
              </div>
            </div>
          </div>

          {/* Styled vector chart */}
          <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-sm">
            <h4 className="font-extrabold text-[#081621] text-xs uppercase tracking-wider mb-4">{t('Simulated Revenue Stream Chart (Current Year)', 'বিক্রয়ের তুলনামূলক গ্রাফিক্যাল চার্ট')}</h4>
            <div className="h-44 flex items-end gap-2.5 border-b border-l border-gray-100 pb-2 pl-2">
              {[30, 45, 65, 40, 50, 75, 95, 80, 110, 120, 150].map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    style={{ height: `${val}%` }}
                    className="w-full bg-indigo-500 rounded-t-md hover:bg-[#ef4a23] transition-colors relative group cursor-pointer"
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white font-mono text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      ৳{val * 500}
                    </div>
                  </div>
                  <span className="text-[8px] text-gray-400 font-bold uppercase">M{idx+1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Category Form */}
          <div className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm h-fit">
            <h3 className="text-sm font-black text-[#081621] mb-4 uppercase tracking-wide">{t('Add Category', 'নতুন ক্যাটাগরি তৈরি')}</h3>
            <form onSubmit={handleCategorySubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] text-gray-500 font-bold mb-1 uppercase">{translations[lang].newCategoryPlaceholder}</label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                  placeholder="e.g. Smart Watches"
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#ef4a23]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-500 font-bold mb-1 uppercase">{translations[lang].newCategoryPlaceholderBn}</label>
                <input
                  type="text"
                  required
                  value={newCatNameBn}
                  onChange={e => setNewCatNameBn(e.target.value)}
                  placeholder="যেমন: স্মার্ট ওয়াচ"
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#ef4a23]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-500 font-bold mb-1 uppercase">{t('Transition Poster Image/Video Banner URL', 'ক্যাটাগরি ট্রানজিশন পোস্টার ব্যানার URL')}</label>
                <input
                  type="text"
                  value={newCatBannerUrl}
                  onChange={e => setNewCatBannerUrl(e.target.value)}
                  placeholder="e.g. https://images.unsplash.com/... or a standard video url"
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#ef4a23]"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#ef4a23] text-white font-bold p-3 rounded-lg text-xs hover:bg-[#d63d19] transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                {translations[lang].addCategoryBtn}
              </button>
            </form>
          </div>

          {/* Categories List table */}
          <div className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-black text-[#081621] mb-4 uppercase tracking-wide">{t('Current Active Categories', 'বর্তমান ক্যাটাগরি সমূহ')}</h3>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {categories.map((cat) => (
                <div key={cat.id} className="flex justify-between items-center py-3">
                  <div className="flex items-center gap-3">
                    {cat.bannerUrl && (
                      <img
                        src={cat.bannerUrl}
                        alt=""
                        className="h-8 w-14 object-cover rounded-md bg-slate-50 border border-gray-150 shrink-0"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1618945032043-a0981cf03b15?w=50&q=80';
                        }}
                      />
                    )}
                    <div>
                      <p className="text-xs font-bold text-gray-800">{cat.name}</p>
                      <p className="text-[10px] text-gray-400">{cat.nameBn}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (categories.length <= 1) {
                        alert(t('You must retain at least 1 category.', 'কমপক্ষে ১টি ক্যাটাগরি ডিলিট ছাড়া রাখতে হবে।'));
                        return;
                      }
                      onDeleteCategory(cat.id);
                      playNotifySound();
                    }}
                    className="h-8.5 w-8.5 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center pb-2">
            <h3 className="text-sm font-extrabold text-[#081621] uppercase tracking-wide">{t('Store Catalog List', 'পণ্য সামগ্রীর তালিকা')}</h3>
            <button
              onClick={() => setProdFormOpen(!prodFormOpen)}
              className="bg-[#ef4a23] text-white hover:bg-[#d63d19] text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="h-4 w-4" />
              {translations[lang].addBtn}
            </button>
          </div>

          {/* Custom collapsible addition sheet */}
          {prodFormOpen && (
            <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-6 shadow-inner animate-in slide-in-from-top-6 duration-200">
              <h4 className="text-xs font-black text-gray-700 mb-4 uppercase tracking-wider">{t('Create New Catalog Entry Form', 'নতুন পণ্য সংযোজন ফর্ম')}</h4>
              <form onSubmit={handleProductSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1 text-gray-500">{translations[lang].fieldTitle}</label>
                  <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Product Name English" className="w-full border rounded p-2 focus:outline-none focus:border-[#ef4a23]" />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-gray-500">{translations[lang].fieldTitleBn}</label>
                  <input type="text" required value={newTitleBn} onChange={e => setNewTitleBn(e.target.value)} placeholder="পণ্য সামগ্রী নাম বাংলায়" className="w-full border rounded p-2 focus:outline-none focus:border-[#ef4a23]" />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-gray-500">{translations[lang].fieldDesc}</label>
                  <textarea rows={2} required value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Features summary English" className="w-full border rounded p-2 focus:outline-none focus:border-[#ef4a23]" />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-gray-500">{translations[lang].fieldDescBn}</label>
                  <textarea rows={2} required value={newDescBn} onChange={e => setNewDescBn(e.target.value)} placeholder="বৈশিষ্ট্য বিবরণ বাংলায়" className="w-full border rounded p-2 focus:outline-none focus:border-[#ef4a23]" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-500">{translations[lang].fieldPrice}</label>
                    <input type="number" required value={newPrice} onChange={e => setNewPrice(e.target.value)} placeholder="0.00" className="w-full border rounded p-2 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-gray-500">{translations[lang].fieldCategory}</label>
                    <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="w-full border rounded p-2 bg-white focus:outline-none">
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-500">{translations[lang].fieldStock}</label>
                    <input type="number" required value={newStock} onChange={e => setNewStock(e.target.value)} className="w-full border rounded p-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold mb-1 text-gray-500">Badge (EN)</label>
                      <input type="text" value={newBadge} onChange={e => setNewBadge(e.target.value)} className="w-full border rounded p-2" />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1 text-gray-500">Badge (BN)</label>
                      <input type="text" value={newBadgeBn} onChange={e => setNewBadgeBn(e.target.value)} className="w-full border rounded p-2" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-500">{t('Product Image (Preset Emoji or Direct URL)', 'পণ্যের ছবি (ইমোজি অথবা সরাসরি অনলাইনের চিত্র লিংক)')}</label>
                    <input type="text" value={newImage} onChange={e => setNewImage(e.target.value)} placeholder="e.g. ⌚ or https://example.com/item.png" className="w-full border rounded p-2 bg-slate-50 font-mono" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-gray-500">{t('Product Video (Direct mp4 Link, YouTube or Vimeo URL)', 'পণ্যের ভিডিও (সরাসরি mp4 লিংক, YouTube বা Vimeo লিংক)')}</label>
                    <input type="text" value={newVideo} onChange={e => setNewVideo(e.target.value)} placeholder="e.g. https://www.youtube.com/watch?v=xxx or direct mp4" className="w-full border rounded p-2 bg-slate-50 font-mono" />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-gray-500">{t('Key specs English (Separate with enters)', 'মূল বৈশিষ্ট্য ইংরেজিতে (লাইন ব্রেক দিয়ে লিখুন)')}</label>
                  <textarea rows={2} value={newFeatures} onChange={e => setNewFeatures(e.target.value)} placeholder="Rechargeable battery&#10;5 speeds mode" className="w-full border rounded p-2" />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-gray-500">{t('Key specs Bengali (Separate with enters)', 'মূল বৈশিষ্ট্য বাংলায় (লাইন ব্রেক দিয়ে লিখুন)')}</label>
                  <textarea rows={2} value={newFeaturesBn} onChange={e => setNewFeaturesBn(e.target.value)} placeholder="৩০০০ মিলিঅ্যাম্পিয়ার ব্যাটারি&#10;৫টি গতির স্পিড" className="w-full border rounded p-2" />
                </div>

                <div className="col-span-1 md:col-span-2 flex justify-end gap-3.5 pt-3 border-t border-gray-100">
                  <button type="button" onClick={() => setProdFormOpen(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded cursor-pointer font-bold">{translations[lang].cancelBtn}</button>
                  <button type="submit" className="px-5 py-2.5 bg-[#ef4a23] text-white rounded font-bold hover:bg-[#d63d19] cursor-pointer shadow">{translations[lang].saveBtn}</button>
                </div>
              </form>
            </div>
          )}

          {/* Product edit/update overlay panel */}
          {editingProduct && (
            <div className="bg-[#081621] text-white border-2 border-slate-700 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-5">
                <div>
                  <h4 className="text-xs font-black text-[#ef4a23] uppercase tracking-wider">{t('Edit Existing Inventory Item', 'পণ্য সামগ্রীর তথ্য পরিবর্তন ফর্ম')}</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5">ID: {editingProduct.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="text-gray-400 hover:text-white text-xs font-bold cursor-pointer bg-transparent border-0 px-2 py-1"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleProductUpdateSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1 text-gray-400">{translations[lang].fieldTitle}</label>
                  <input type="text" required value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2 focus:outline-none focus:border-[#ef4a23]" />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-gray-400">{translations[lang].fieldTitleBn}</label>
                  <input type="text" required value={editTitleBn} onChange={e => setEditTitleBn(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2 focus:outline-none" />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-gray-400">{translations[lang].fieldDesc}</label>
                  <textarea rows={2} required value={editDesc} onChange={e => setEditDesc(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2 focus:outline-none" />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-gray-400">{translations[lang].fieldDescBn}</label>
                  <textarea rows={2} required value={editDescBn} onChange={e => setEditDescBn(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2 focus:outline-none" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-400">{translations[lang].fieldPrice} (৳)</label>
                    <input type="number" required value={editPrice} onChange={e => setEditPrice(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-gray-400">{translations[lang].fieldCategory}</label>
                    <select value={editCategory} onChange={e => setEditCategory(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2 focus:outline-none">
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-400">{translations[lang].fieldStock}</label>
                    <input type="number" required value={editStock} onChange={e => setEditStock(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold mb-1 text-gray-400">Badge (EN)</label>
                      <input type="text" value={editBadge} onChange={e => setEditBadge(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2" />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1 text-gray-400">Badge (BN)</label>
                      <input type="text" value={editBadgeBn} onChange={e => setEditBadgeBn(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-1 text-gray-400">{t('Product Image (Preset Emoji or Direct URL)', 'পণ্যের ছবি (ইমোজি অথবা সরাসরি অনলাইনের চিত্র লিংক)')}</label>
                    <input type="text" value={editImage} onChange={e => setEditImage(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2 font-mono" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-gray-400">{t('Product Video (Direct mp4 Link, YouTube or Vimeo URL)', 'পণ্যের ভিডিও (সরাসরি mp4 লিংক, YouTube বা Vimeo লিংক)')}</label>
                    <input type="text" value={editVideo} onChange={e => setEditVideo(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2 font-mono" />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-gray-400">{t('Key specs English (Separate with enters)', 'মূল বৈশিষ্ট্য ইংরেজিতে (লাইন ব্রেক দিয়ে লিখুন)')}</label>
                  <textarea rows={2} value={editFeatures} onChange={e => setEditFeatures(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2" />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-gray-400">{t('Key specs Bengali (Separate with enters)', 'মূল বৈশিষ্ট্য বাংলায় (লাইন ব্রেক দিয়ে লিখুন)')}</label>
                  <textarea rows={2} value={editFeaturesBn} onChange={e => setEditFeaturesBn(e.target.value)} className="w-full border border-slate-700 bg-[#0d2232] text-white rounded p-2" />
                </div>

                <div className="col-span-1 md:col-span-2 flex justify-end gap-3.5 pt-3 border-t border-slate-800">
                  <button type="button" onClick={() => setEditingProduct(null)} className="px-4 py-2 text-gray-400 hover:text-white rounded cursor-pointer font-bold">{translations[lang].cancelBtn}</button>
                  <button type="submit" className="px-5 py-2.5 bg-[#ef4a23] text-white rounded font-bold hover:bg-[#d63d19] cursor-pointer shadow-md">{translations[lang].saveBtn}</button>
                </div>
              </form>
            </div>
          )}

          {/* Inventory Table lists */}
          <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden overflow-x-auto text-xs">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-100 border-b border-gray-200 text-gray-500 select-none">
                  <th className="p-3.5 pl-5">{t('Product Title', 'পণ্যের নাম')}</th>
                  <th className="p-3.5">{t('Category', 'ক্যাটাগরি')}</th>
                  <th className="p-3.5">{t('Default Price', 'নির্ধারিত মূল্য')}</th>
                  <th className="p-3.5">{t('Stock Qty', 'স্টক পরিমাণ')}</th>
                  <th className="p-3.5">{t('Availability', 'যোগাযোগ')}</th>
                  <th className="p-3.5 pr-5 text-right">{t('Action', 'আইটেম বাতিল')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3.5 pl-5">
                      <div className="flex items-center gap-2">
                        {prod.image && (prod.image.startsWith('http') || prod.image.includes('/') || prod.image.includes('.')) ? (
                          <img
                            src={prod.image}
                            alt="product thumbnail"
                            className="h-8 w-8 object-contain rounded-lg border border-gray-150 inline-block bg-slate-100"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=100&q=80';
                            }}
                          />
                        ) : (
                          <span className="text-xl inline-block select-none">{prod.image || '⚙️'}</span>
                        )}
                        <div>
                          <p className="font-bold text-gray-800 line-clamp-1">{lang === 'en' ? prod.title : prod.titleBn}</p>
                          <p className="text-[10px] text-gray-400 font-mono">ID: {prod.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 uppercase font-semibold text-gray-500 text-[10px] tracking-wider">{prod.category}</td>
                    <td className="p-3.5 font-extrabold text-[#ef4a23]">৳{prod.price}</td>
                    <td className="p-3.5 font-bold">
                      <input
                        type="number"
                        min="0"
                        value={prod.stock}
                        onChange={(e) => {
                          onUpdateProductStock(prod.id, Number(e.target.value));
                        }}
                        className="w-14 border rounded p-1.5 focus:outline-none"
                      />
                    </td>
                    <td className="p-3.5">
                      <button
                        onClick={() => {
                          onToggleProductAvailable(prod.id);
                          playNotifySound();
                        }}
                        className="text-gray-500 hover:text-indigo-600 transition-colors cursor-pointer bg-transparent border-0"
                        title="Toggle visibility"
                      >
                        {prod.available ? (
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <ToggleRight className="h-6 w-6 text-emerald-500" />
                            {translations[lang].statusInStock}
                          </span>
                        ) : (
                          <span className="text-red-500 font-bold flex items-center gap-1">
                            <ToggleLeft className="h-6 w-6 text-gray-300" />
                            {translations[lang].statusOutOfStock}
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => {
                          setEditingProduct(prod);
                          setEditTitle(prod.title);
                          setEditTitleBn(prod.titleBn);
                          setEditDesc(prod.description);
                          setEditDescBn(prod.descriptionBn);
                          setEditPrice(String(prod.price));
                          setEditCategory(prod.category);
                          setEditStock(String(prod.stock));
                          setEditBadge(prod.badge || '');
                          setEditBadgeBn(prod.badgeBn || '');
                          setEditFeatures(prod.features ? prod.features.join('\n') : '');
                          setEditFeaturesBn(prod.featuresBn ? prod.featuresBn.join('\n') : '');
                          setEditImage(prod.image || '⚙️');
                          setEditVideo(prod.video || '');
                          playNotifySound();
                        }}
                        className="h-8 w-8 text-[#081621] rounded hover:bg-slate-100 cursor-pointer inline-flex items-center justify-center transition-colors mr-1 bg-transparent border-0"
                        title="Edit product"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          onDeleteProduct(prod.id);
                          playNotifySound();
                        }}
                        className="h-8 w-8 text-red-500 rounded hover:bg-red-50 cursor-pointer inline-flex items-center justify-center transition-colors bg-transparent border-0"
                        title="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-6">
          <h3 className="text-sm font-extrabold text-[#081621] uppercase tracking-wide border-b border-gray-100 pb-2">{t('Real-Time Incoming Checkout Queue', 'আগত কাস্টমার অর্ডার তালিকা')}</h3>
          
          {orders.length === 0 ? (
            <div className="text-center p-12 bg-white rounded-2xl border border-gray-150 shadow-inner">
              <ClipboardList className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-xs font-bold text-gray-500">{t('No customer orders submitted yet.', 'কোন কাস্টমার অর্ডার ডাটাবেজে রেকর্ড করা হয়নি।')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6 shadow-sm space-y-4 hover:border-gray-300 transition-colors">
                  <div className="flex flex-col md:flex-row justify-between border-b border-gray-100 pb-3 gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-[#081621]">Order #{order.id}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                          order.status === 'delivered' ? 'bg-green-50 text-green-600 border border-green-100' :
                          order.status === 'out_for_delivery' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                          order.status === 'shipped' ? 'bg-blue-50 text-blue-600' :
                          order.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1">{t('Placed: ', 'অর্ডারের তারিখ: ')} {new Date(order.createdAt).toLocaleString([], { hour: '2-digit', minute: '2-digit', year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="text-xs text-gray-400">{t('Update Tracking Stepper:', 'অর্ডার ট্র্যাকার আপডেট করুন:')}</span>
                      {order.status !== 'delivered' ? (
                        <button
                          onClick={() => {
                            handleAdvanceOrderStatus(order);
                            playNotifySound();
                          }}
                          className="bg-[#ef4a23] hover:bg-[#d63d19] text-white text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Play className="h-3 w-3" />
                          {order.status === 'pending' ? t('Verify & Confirm', 'অর্ডার নিশ্চিৎ করুন') :
                           order.status === 'confirmed' ? t('Hand over Ship', 'কুরিয়ারে শিপ করুন') :
                           order.status === 'shipped' ? t('Send Out for Rider', 'ডেলিভারি রাইডার দিন') :
                           t('Complete Order', 'ডেলিভারি সম্পন্ন করুন')}
                        </button>
                      ) : (
                        <span className="text-[10px] text-green-500 font-extrabold bg-green-50 border border-green-100 px-3 py-1.5 rounded-lg">
                          ✓ {t('Order Completed', 'সম্পূর্ণ ডেলিভারি')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Customer particulars */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-gray-400 font-bold">{t('Recipient Info', 'ক্রেতার নাম ও মোবাইল')}</p>
                      <p className="font-bold text-gray-800 mt-1">{order.customerName}</p>
                      <p className="text-gray-600 mt-0.5">{order.customerPhone}</p>
                      <p className="text-gray-400 mt-0.5">{order.customerEmail || 'No Email'}</p>
                    </div>

                    <div>
                      <p className="text-gray-400 font-bold">{t('Shipping address', 'ডেলিভারি নেওয়ার ঠিকানা')}</p>
                      <p className="text-gray-700 leading-normal mt-1">{order.deliveryAddress}</p>
                      {order.gpsCoords && (
                        <p className="text-[10px] text-blue-600 font-semibold mt-1 bg-blue-50 px-2 py-1 rounded inline-block">
                          📍 GPS Maps Locked! ({order.gpsCoords.latitude}, {order.gpsCoords.longitude})
                        </p>
                      )}
                    </div>

                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-3.5">
                      <p className="text-gray-400 font-bold">{t('Order Invoice Value', 'বিল ও পরিশোধ মূল্য')}</p>
                      <p className="text-base font-black text-slate-800 mt-1">৳{order.totalAmount}</p>
                      <p className="text-[10px] text-gray-500 mt-1 uppercase font-bold tracking-wider">💳 {order.paymentMethod}</p>
                    </div>
                  </div>

                  {/* Order items lists */}
                  <div className="border border-gray-100 rounded-xl overflow-hidden text-xs">
                    <div className="bg-slate-55/35 p-2 px-3 font-semibold text-gray-500 bg-slate-100 uppercase tracking-wider text-[10px]">{t('Products List', 'ক্রয়কৃত গ্যাজেট সমূহ')}</div>
                    <div className="divide-y divide-gray-100">
                      {order.items.map((item, idx) => {
                        const originalProd = products.find(p => p.id === item.productId);
                        return (
                          <div key={idx} className="flex justify-between items-center p-3">
                            <div>
                              <p className="font-bold text-gray-800">{originalProd ? (lang === 'en' ? originalProd.title : originalProd.titleBn) : item.productId}</p>
                              {item.color && <p className="text-[10px] text-gray-400 font-medium">Color choice: {item.color}</p>}
                            </div>
                            <span className="font-bold text-gray-600">৳{item.price} × {item.quantity}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. SLIDE PROMO OFFER BANNERS CONTROL GRID PANEL */}
      {activeTab === 'banners' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 text-white p-5 rounded-2xl shadow-md border border-slate-800 gap-4">
            <div>
              <h3 className="font-extrabold text-[#ef4a23] text-xs tracking-wider uppercase">
                {t('Slide Promo Banners CIDR console', 'স্লাইডার ব্যানার অফার কনসোলে স্বাগতম')}
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {t('Create, read, update, or delete homepage banner slides and coupon code attachments.', 'হোমপেজের চলমান ব্যানার অফারসমূহ ও প্রোমো কোড সমূহ সহজে পরিবর্তন বা পরিমার্জন করুন।')}
              </p>
            </div>
            
            <button
              onClick={() => {
                setEditingBannerId(null);
                setBannerFormOpen(!bannerFormOpen);
              }}
              className="bg-[#ef4a23] hover:bg-orange-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
            >
              <Plus className="h-4 w-4" />
              {bannerFormOpen ? t('Close Form', 'ফর্ম বন্ধ করুন') : t('Create New Slide', 'নতুন স্লাইড')}
            </button>
          </div>

          {/* Create or dynamic Edit Section form overlay banner */}
          {(bannerFormOpen || editingBannerId) && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingBannerId) {
                  if (!editBannerEn.trim() || !editBannerBn.trim() || !editBannerCode.trim()) {
                    alert(t('Please fill out all banner descriptors.', 'অনুগ্রহ করে সব তথ্য পূরণ করুন।'));
                    return;
                  }
                  onUpdateCarouselDeal({
                    id: editingBannerId,
                    en: editBannerEn,
                    bn: editBannerBn,
                    code: editBannerCode,
                    mediaUrl: editBannerMedia
                  });
                  setEditingBannerId(null);
                  setEditBannerMedia('');
                  playNotifySound();
                } else {
                  if (!newBannerEn.trim() || !newBannerBn.trim() || !newBannerCode.trim()) {
                    alert(t('Please fill out all banner descriptors.', 'অনুগ্রহ করে সব তথ্য পূরণ করুন।'));
                    return;
                  }
                  const newDeal = {
                    id: 'b_' + Date.now(),
                    en: newBannerEn,
                    bn: newBannerBn,
                    code: newBannerCode,
                    mediaUrl: newBannerMedia
                  };
                  onAddCarouselDeal(newDeal);
                  setNewBannerEn('');
                  setNewBannerBn('');
                  setNewBannerCode('');
                  setNewBannerMedia('');
                  setBannerFormOpen(false);
                  playNotifySound();
                }
              }}
              className="bg-white border border-gray-150 p-6 rounded-2xl shadow-sm space-y-4 animate-in slide-in-from-top-6 duration-200 text-slate-800"
            >
              <h4 className="font-extrabold text-[#081621] text-xs uppercase tracking-wider border-b border-gray-100 pb-2 flex items-center gap-2">
                <Image className="h-4 w-4 text-[#ef4a23]" />
                {editingBannerId ? t('Edit Slider Banner Post', 'স্লাইডার ব্যানার এডিট করুন') : t('Create New Promo Campaign', 'নতুন ক্যাম্পেইন ব্যানার')}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Headline in English', 'হেডলাইন (ইংরেজি)')}</label>
                  <input
                    type="text"
                    value={editingBannerId ? editBannerEn : newBannerEn}
                    onChange={(e) => {
                      if (editingBannerId) setEditBannerEn(e.target.value);
                      else setNewBannerEn(e.target.value);
                    }}
                    placeholder={t('e.g. Stay Cool this Summer! USB Rechargeable Fans', 'যেমন: Stay Cool this Summer!')}
                    className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl font-medium focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Headline in Bangla', 'হেডলাইন (বাংলা)')}</label>
                  <input
                    type="text"
                    value={editingBannerId ? editBannerBn : newBannerBn}
                    onChange={(e) => {
                      if (editingBannerId) setEditBannerBn(e.target.value);
                      else setNewBannerBn(e.target.value);
                    }}
                    placeholder={t('যেমন: গ্রীষ্মের তীব্র গরমে স্বস্তি! চার্জেবল স্মার্ট ফ্যান', 'যেমন: গ্রীষ্মের তীব্র গরমে স্বস্তি!')}
                    className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl font-medium focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Promo Coupon Voucher', 'অফার ভাউচার কোড')}</label>
                  <input
                    type="text"
                    value={editingBannerId ? editBannerCode : newBannerCode}
                    onChange={(e) => {
                      if (editingBannerId) setEditBannerCode(e.target.value);
                      else setNewBannerCode(e.target.value.toUpperCase());
                    }}
                    placeholder="e.g. CAM40, WIND15"
                    className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl font-mono focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-500">
                    📸 {t('Banner Media URL (Image or MP4 Video File Link)', 'ব্যানারের ছবি অথবা ভিডিও লিংক (ঐচ্ছিক)')}
                  </label>
                  <input
                    type="text"
                    value={editingBannerId ? editBannerMedia : newBannerMedia}
                    onChange={(e) => {
                      if (editingBannerId) setEditBannerMedia(e.target.value);
                      else setNewBannerMedia(e.target.value);
                    }}
                    placeholder="e.g. https://images.unsplash.com/photo-... or video.mp4 link"
                    className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  className="bg-[#081621] hover:bg-[#ef4a23] text-white text-xs font-bold py-2.5 px-6 rounded-xl cursor-pointer transition-colors"
                >
                  {editingBannerId ? t('Update Post', 'হালনাগাদ করুন') : t('Save Slide', 'সংরক্ষণ করুন')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingBannerId(null);
                    setBannerFormOpen(false);
                  }}
                  className="border border-gray-200 hover:bg-gray-50 text-gray-500 text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer"
                >
                  {t('Cancel', 'বাতিল')}
                </button>
              </div>
            </form>
          )}

          {/* Active Carousel Banner Slider items roster */}
          <div className="grid grid-cols-1 gap-4">
            {carouselDeals.length === 0 ? (
              <div className="bg-white border border-gray-150 p-12 text-center text-slate-400 rounded-2xl">
                <Image className="h-10 w-10 mx-auto mb-3 text-slate-200" />
                <p className="text-xs font-semibold">{t('No slider promotional posters saved. Add one now!', 'কোনো অফার প্রচার ব্যানার খুঁজে পাওয়া যায়নি।')}</p>
              </div>
            ) : (
              carouselDeals.map((deal) => (
                <div
                  key={deal.id || deal.code}
                  className="bg-white border border-gray-150 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all hover:shadow-md animate-in fade-in text-slate-800"
                >
                  <p className="hidden select-none">{/* Avoid duplicate key issues */}</p>
                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center flex-1">
                    {deal.mediaUrl && (
                      <div className="h-16 w-16 md:h-20 md:w-28 rounded-lg overflow-hidden border bg-slate-950 flex items-center justify-center relative shrink-0">
                        {deal.mediaUrl.endsWith('.mp4') || deal.mediaUrl.includes('video') ? (
                          <div className="text-[10px] font-black text-[#ef4a23] uppercase">📹 Video</div>
                        ) : (
                          <img src={deal.mediaUrl} className="h-full w-full object-cover" alt="" referrerPolicy="no-referrer" />
                        )}
                      </div>
                    )}
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-extrabold uppercase bg-red-50 text-red-500 border border-red-100 px-2.5 py-0.5 rounded-full">
                          Offer Live
                        </span>
                        <span className="text-[10px] font-mono font-black text-gray-500">
                          Voucher: <span className="bg-slate-100 text-[#081621] px-1.5 py-0.5 rounded border border-gray-200 font-bold">{deal.code}</span>
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="font-extrabold text-sm text-[#081621] leading-tight select-text">🇬🇧 {deal.en}</p>
                        <p className="font-extrabold text-xs text-gray-400 leading-tight select-text">🇧🇩 {deal.bn}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 self-end md:self-center">
                    <button
                      onClick={() => {
                        setEditingBannerId(deal.id || deal.code);
                        setEditBannerEn(deal.en);
                        setEditBannerBn(deal.bn);
                        setEditBannerCode(deal.code);
                        setEditBannerMedia(deal.mediaUrl || '');
                        setBannerFormOpen(false);
                      }}
                      className="border border-gray-200 hover:bg-slate-100 hover:border-gray-300 text-[#081621] p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center h-9 w-9 bg-slate-50"
                      title={t('Edit Post', 'সম্পাদনা')}
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(t('Are you sure you want to delete this promotional banner slide?', 'আপনি কি নিশ্চিতভাবে এই ব্যানার অফারটি বাতিল করতে চান?'))) {
                          onDeleteCarouselDeal(deal.id || deal.code);
                          playNotifySound();
                        }
                      }}
                      className="border border-red-100 bg-red-50 hover:bg-red-150 text-red-500 p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center h-9 w-9 bg-red-50"
                      title={t('Delete Post', 'মুছে ফেলুন')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="border border-gray-150 rounded-2xl bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-[#081621] uppercase tracking-wide border-b pb-2 mb-4">
              👤 {t('Simulated / Real Customer Loyalty Records', 'সিস্টেমের সক্রিয় কাস্টমার লয়্যালটি রেকর্ড')}
            </h3>

            {userProfile ? (
              <div className="space-y-6">
                {/* Customer card layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
                  {/* Account detail items */}
                  <div className="border border-slate-100 bg-slate-50/50 p-4.5 rounded-2xl space-y-2">
                    <p className="font-extrabold text-[10px] text-gray-400 uppercase tracking-wider">{t('Customer Profile Info', 'গ্রাহকের প্রোফাইল বিবরণ')}</p>
                    <p className="font-extrabold text-sm text-[#081621] select-text">{userProfile.name}</p>
                    <p className="text-xs text-gray-500 font-mono select-text">{userProfile.email}</p>
                    {userProfile.phone && (
                      <p className="text-xs font-semibold text-[#ef4a23] mt-1">📞 {userProfile.phone}</p>
                    )}
                  </div>

                  {/* Shipment defaults */}
                  <div className="border border-slate-100 bg-slate-50/50 p-4.5 rounded-2xl space-y-2">
                    <p className="font-extrabold text-[10px] text-gray-400 uppercase tracking-wider">{t('Saved Address', 'সংরক্ষিত ডেলিভারি ঠিকানা')}</p>
                    <p className="text-xs text-slate-600 leading-relaxed select-text">{userProfile.deliveryAddress || t('Not registered yet', 'নিবন্ধিত ঠিকানা নেই')}</p>
                  </div>

                  {/* Coin Editor block */}
                  <div className="border border-amber-200 bg-amber-50/20 p-4.5 rounded-2xl space-y-3">
                    <p className="font-extrabold text-[10px] text-amber-800 uppercase tracking-wider flex items-center gap-1">
                      🪙 {t('Wallet Coins Points', 'ওয়ালেট লয়্যালটি কয়েন')}
                    </p>
                    <p className="text-2xl font-black text-[#ef4a23]">{userProfile.coins ?? 150} <span className="text-xs text-slate-500 font-bold">Coins</span></p>
                    
                    {/* Interactive coin modifiers */}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (onUpdateProfile) {
                            onUpdateProfile({
                              ...userProfile,
                              coins: (userProfile.coins ?? 150) + 50
                            });
                            playNotifySound();
                          }
                        }}
                        className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-black text-[10px] py-1.5 rounded-xl transition-all cursor-pointer"
                      >
                        +50 Coins
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (onUpdateProfile) {
                            onUpdateProfile({
                              ...userProfile,
                              coins: Math.max(0, (userProfile.coins ?? 150) - 50)
                            });
                            playNotifySound();
                          }
                        }}
                        className="flex-1 bg-slate-100 border hover:bg-slate-200 text-slate-700 font-black text-[10px] py-1.5 rounded-xl transition-all cursor-pointer"
                      >
                        -50 Coins
                      </button>
                    </div>
                  </div>
                </div>

                {/* Customer Wishlist favorites display */}
                <div className="space-y-3.5 pt-4 border-t border-slate-150">
                  <h4 className="text-xs font-black text-[#081621] uppercase tracking-wider flex items-center gap-1.5 select-none">
                    ❤️ {t('Customer Saved Wishlist Favorites', 'সংরক্ষিত উইশলিস্ট তালিকা')} ({userWishlist.length})
                  </h4>

                  {userWishlist.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 border border-dashed rounded-xl select-none text-xs">
                      {t('This customer has no active items on their wishlist.', 'উইশলিস্টে কোনো পছন্দের আইটেম যোগ করা নেই।')}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {products.filter(p => userWishlist.includes(p.id)).map(prod => (
                        <div key={prod.id} className="border border-slate-100 bg-slate-50/40 p-3 text-xs rounded-xl flex items-center gap-3">
                          {prod.image && (prod.image.startsWith('http') || prod.image.includes('/')) ? (
                            <img src={prod.image} className="h-10 w-10 object-contain rounded p-0.5 bg-white border" alt="" referrerPolicy="no-referrer" />
                          ) : (
                            <span className="text-2xl bg-white p-1 rounded border">{prod.image}</span>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-extrabold text-xs text-slate-800 truncate">{lang === 'en' ? prod.title : prod.titleBn}</p>
                            <p className="font-black text-[10px] text-red-500 mt-0.5">৳{prod.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-450 text-xs">
                {t('No customer profile is currently loaded or selected directly.', 'কোন কাস্টমার প্রোফাইল লোড করা সম্ভব হয়নি।')}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. THEMES & SETTINGS CUSTOMIZATION TAB PANEL */}
      {activeTab === 'settings' && (
        <div className="space-y-6 animate-in fade-in duration-300 text-slate-800">
          <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-md border border-slate-800">
            <h3 className="font-extrabold text-[#ef4a23] text-xs tracking-wider uppercase">
              ⚙️ {t('Themes & Shop Core Configurator', 'থিম ও শপ কনফিগারেশন ড্যাশবোর্ড')}
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {t('Live customizable variables for shop notice alerts, visual themes, branding logos, and slideshow settings.', 'নোটিশ বোর্ড, শপ লোগো ইমেজ, স্লাইডার পজিশন ও সাইটের দিন/রাত মোড পরিবর্তন বা টিউন করুন সহজে।')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 1. BRANDING & LOGO UPDATER */}
            <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-sm space-y-4">
              <h4 className="font-black text-xs text-[#081621] uppercase tracking-wider border-b border-gray-100 pb-2 flex items-center gap-1.5 select-none">
                🏷️ {t('Shop Typography & Logo settings', 'ব্র্যান্ড লোগো ও টাইপোগ্রাফি')}
              </h4>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Shop Title Name', 'দোকানের নাম')}</label>
                  <input
                    type="text"
                    value={shopLogo.text}
                    onChange={(e) => onUpdateShopLogo({ ...shopLogo, text: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl font-bold focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Logo Placeholder Identifier', 'লোগো আইকন টেক্সট')}</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={shopLogo.emoji}
                      placeholder="e.g. Desh"
                      onChange={(e) => onUpdateShopLogo({ ...shopLogo, emoji: e.target.value })}
                      className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl font-mono focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Shop Logo URL (Optional)', 'লোগো ইমেজ লিংক (ঐচ্ছিক)')}</label>
                    <input
                      type="text"
                      value={shopLogo.imageUrl || ''}
                      placeholder="https://..."
                      onChange={(e) => onUpdateShopLogo({ ...shopLogo, imageUrl: e.target.value })}
                      className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Slogan Subheading (EN)', 'শপ স্লোগান (ইংরেজি)')}</label>
                  <input
                    type="text"
                    value={shopLogo.subEn}
                    onChange={(e) => onUpdateShopLogo({ ...shopLogo, subEn: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Slogan Subheading (BN)', 'শপ স্লোগান (বাংলা)')}</label>
                  <input
                    type="text"
                    value={shopLogo.subBn}
                    onChange={(e) => onUpdateShopLogo({ ...shopLogo, subBn: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#ef4a23]"
                  />
                </div>
              </div>
            </div>

            {/* 2. NOTICE BOARD PANEL MANAGER */}
            <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-sm space-y-4 font-sans">
              <div className="flex justify-between items-center border-b border-gray-100 pb-2 select-none">
                <h4 className="font-black text-xs text-[#081621] uppercase tracking-wider flex items-center gap-1.5">
                  📢 {t('Notice Board Alert Panel', 'নোটিশ বোর্ড এলার্ট')}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateNoticeSettings({ ...noticeSettings, active: !noticeSettings.active });
                    playNotifySound();
                  }}
                  className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                    noticeSettings.active ? 'bg-green-50 text-green-600 border-green-200' : 'bg-slate-100 text-slate-500 border-slate-200 bg-gray-100'
                  }`}
                >
                  {noticeSettings.active ? t('Active Alert', 'চালু আছে') : t('Deactivated', 'বন্ধ আছে')}
                </button>
              </div>
              <div className="space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Alert Message (English)', 'ইংরেজি নোটিশ')}</label>
                  <textarea
                    rows={3}
                    value={noticeSettings.textEn}
                    onChange={(e) => onUpdateNoticeSettings({ ...noticeSettings, textEn: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Alert Message (Bengali)', 'বাংলা নোটিশ')}</label>
                  <textarea
                    rows={3}
                    value={noticeSettings.textBn}
                    onChange={(e) => onUpdateNoticeSettings({ ...noticeSettings, textBn: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-gray-200 p-2.5 rounded-xl focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 3. BANNER THEME & POSITION STYLE CUSTOMIZER */}
            <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-sm space-y-5 md:col-span-2">
              <h4 className="font-black text-xs text-[#081621] uppercase tracking-wider border-b border-gray-100 pb-2 flex items-center gap-1.5 select-none">
                🎨 {t('Slider Customization & Background Theme Gradients', 'ব্যানার পজিশন ও থিম কাস্টমাইজেশন')}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Text positioning */}
                <div className="space-y-2">
                  <p className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Banner Content Alignment', 'ব্যানার লেখার অ্যালাইনমেন্ট')}</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['left', 'center', 'right'] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => {
                          onUpdateBannerSettings({ ...bannerSettings, textPosition: pos });
                          playNotifySound();
                        }}
                        className={`text-[10px] font-bold p-2.5 rounded-xl border capitalize transition-all cursor-pointer ${
                          bannerSettings.textPosition === pos ? 'bg-[#081621] text-white border-[#081621]' : 'bg-slate-50 hover:bg-slate-100 border-gray-200 text-slate-650'
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Banner height */}
                <div className="space-y-2">
                  <p className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Slider Size Dimension Height', 'ব্যানার স্লাইডারের উচ্চতা Preset')}</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['default', 'tall'] as const).map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => {
                          onUpdateBannerSettings({ ...bannerSettings, heightPreset: h });
                          playNotifySound();
                        }}
                        className={`text-[10px] font-bold p-2.5 rounded-xl border uppercase transition-all cursor-pointer ${
                          bannerSettings.heightPreset === h ? 'bg-[#081621] text-white border-[#081621]' : 'bg-slate-50 hover:bg-slate-100 border-gray-200 text-slate-650'
                        }`}
                      >
                        {h === 'default' ? t('Compact', 'কমপ্যাক্ট') : t('Tall 3D', 'উঁচু ৩ডি')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gradient schemes selection preset */}
                <div className="space-y-2">
                  <p className="block text-[10px] font-extrabold uppercase text-gray-500">{t('Slide Background Theme Ambient', 'ব্যানারের ব্যাকগ্রাউন্ড কালার থিম')}</p>
                  <select
                    value={bannerSettings.gradientPreset}
                    onChange={(e) => {
                      onUpdateBannerSettings({ ...bannerSettings, gradientPreset: e.target.value as any });
                      playNotifySound();
                    }}
                    className="w-full text-xs bg-slate-50 border p-2.5 rounded-xl font-bold text-slate-700 cursor-pointer focus:outline-none"
                  >
                    <option value="desh-dark">🖤 Obsidian Slate (Desh Classic)</option>
                    <option value="sunset-glow">🌇 Sunset Firestorm (Orange Blaze)</option>
                    <option value="cyberpunk">👾 Cyberpunk Retro (Neon Amethyst)</option>
                    <option value="mint-forest">🌿 Forest Jade (Eco Mint)</option>
                  </select>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
