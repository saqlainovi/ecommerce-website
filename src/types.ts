/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  title: string;
  titleBn: string;
  description: string;
  descriptionBn: string;
  price: number;
  category: string;
  image: string;
  video?: string;
  rating: number;
  reviewsCount: number;
  stock: number;
  available: boolean;
  features: string[];
  featuresBn: string[];
  colors?: string[];
  badge?: string;
  badgeBn?: string;
}

export interface Category {
  id: string;
  name: string;
  nameBn: string;
  icon: string;
  bannerUrl?: string; // Optional custom category background promotion banner
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  image?: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
  color?: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'out_for_delivery' | 'delivered';

export interface Order {
  id: string;
  items: OrderItem[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  gpsCoords?: {
    latitude: number;
    longitude: number;
  };
  totalAmount: number;
  paymentMethod: string;
  status: OrderStatus;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note: string;
    noteBn: string;
  }[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  profilePic: string; // URL or preset identifier
  deliveryAddress: string;
  authenticated: boolean;
  role?: 'admin' | 'client';
  provider?: 'google' | 'facebook';
  coins?: number;
  gpsCoords?: {
    latitude: number;
    longitude: number;
  };
}
