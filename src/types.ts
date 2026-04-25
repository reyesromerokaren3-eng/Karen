/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  category: 'Ropa' | 'Accesorios';
  price: number;
  image: string;
  description: string;
  tags: string[];
}

export interface UserPreferences {
  style: string;
  colors: string[];
  interests: string[];
}

export interface UserProfile {
  name: string;
  email: string;
  documentId?: string;
  preferences: UserPreferences;
  isRegistered: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
