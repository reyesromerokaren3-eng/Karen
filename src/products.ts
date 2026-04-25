/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Chaqueta de Cuero "Bogotá Night"',
    category: 'Ropa',
    price: 450000,
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=800&h=1000',
    description: 'Elegancia y resistencia para las noches capitalinas.',
    tags: ['cuero', 'invierno', 'urbano']
  },
  {
    id: '2',
    name: 'Vestido "Cartagena Flow"',
    category: 'Ropa',
    price: 280000,
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&q=80&w=800&h=1000',
    description: 'Ligereza y color inspirados en el Caribe colombiano.',
    tags: ['verano', 'playa', 'boho']
  },
  {
    id: '3',
    name: 'Zapatillas "Nike Dunk Low - LMV Edition"',
    category: 'Ropa',
    price: 650000,
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800&h=1000',
    description: 'El icono del street-style ahora en nuestro catálogo exclusivo.',
    tags: ['nike', 'dunk', 'urbano', 'sneakers']
  },
  {
    id: '4',
    name: 'Bolso "Modern Executive"',
    category: 'Accesorios',
    price: 850000,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800&h=1000',
    description: 'Diseño minimalista en piel premium para el profesional moderno.',
    tags: ['minimalista', 'cuero', 'lujo']
  },
  {
    id: '5',
    name: 'Botas "Andes Trek"',
    category: 'Ropa',
    price: 390000,
    image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&q=80&w=800&h=1000',
    description: 'Comodidad para recorrer las montañas más altas.',
    tags: ['calzado', 'montaña', 'resistente']
  },
  {
    id: '6',
    name: 'Reloj "Rolex Oyster Perpetual"',
    category: 'Accesorios',
    price: 45000000,
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&q=80&w=800&h=1000',
    description: 'La máxima expresión de precisión y prestigio internacional.',
    tags: ['reloj', 'lujo', 'prestigio', 'rolex']
  }
];
