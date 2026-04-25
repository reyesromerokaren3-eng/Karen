/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  User, 
  Sparkles, 
  MapPin, 
  Heart, 
  Menu, 
  X, 
  ArrowRight, 
  Info, 
  Globe, 
  ShieldCheck,
  Zap,
  Plus,
  Minus,
  Trash2,
  FileUp,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import { Product, UserProfile, CartItem } from './types';
import { PRODUCTS } from './products';
import { getFashionRecommendations } from './services/geminiService';
import { checkUserInN8N } from './services/n8nService';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'catalog' | 'profile' | 'about' | 'checkout'>('home');
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('lmv_user');
    return saved ? JSON.parse(saved) : {
      name: '',
      email: '',
      documentId: '',
      preferences: { style: 'Casual', colors: [], interests: [] },
      isRegistered: false
    };
  });

  const [checkoutUser, setCheckoutUser] = useState<UserProfile | null>(null);
  const [checkoutId, setCheckoutId] = useState('');
  const [checkoutStep, setCheckoutStep] = useState<'identification' | 'confirmation'>('identification');
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const [isValidationLoading, setIsValidationLoading] = useState(false);
  const [validationPopup, setValidationPopup] = useState<{ show: boolean, type: 'success' | 'error', message: string }>({
    show: false,
    type: 'success',
    message: ''
  });

  useEffect(() => {
    localStorage.setItem('lmv_user', JSON.stringify(user));
  }, [user]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const fetchRecommendations = async () => {
    if (!user.isRegistered) return;
    setIsAiLoading(true);
    const recs = await getFashionRecommendations(user, PRODUCTS);
    setRecommendations(recs);
    setIsAiLoading(false);
  };

  useEffect(() => {
    if (user.isRegistered && recommendations.length === 0) {
      fetchRecommendations();
    }
  }, [user.isRegistered]);

  const handleSearchUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutId) return;

    setIsValidationLoading(true);
    const n8nUser = await checkUserInN8N(checkoutId);
    setIsValidationLoading(false);

    if (n8nUser) {
      setCheckoutUser({
        name: n8nUser.name || 'Cliente',
        email: n8nUser.email || '',
        documentId: checkoutId,
        preferences: n8nUser.preferences || { style: 'Casual', colors: [], interests: [] },
        isRegistered: true
      });
      setValidationPopup({
        show: true,
        type: 'success',
        message: `¡Bienvenido de nuevo, ${n8nUser.name}! Tus datos se encuentran registrados.`
      });
      setCheckoutStep('confirmation');
    } else {
      setValidationPopup({
        show: true,
        type: 'error',
        message: "Tus datos no se encuentran registrados. Por favor, completa tu registro."
      });
      setActiveTab('profile');
      setIsCartOpen(false);
    }
  };

  const handleProfileIdCheck = async (id: string) => {
    if (!id || id.length < 3) return;
    
    setIsValidationLoading(true);
    const n8nUser = await checkUserInN8N(id);
    setIsValidationLoading(false);

    if (n8nUser) {
      setValidationPopup({
        show: true,
        type: 'success',
        message: `¡Sus datos se encuentran registrados! Bienvenido de nuevo, ${n8nUser.name}.`
      });
      setUser({
        ...user,
        name: n8nUser.name || '',
        email: n8nUser.email || '',
        documentId: id,
        preferences: n8nUser.preferences || user.preferences,
        isRegistered: true
      });
    } else {
      setValidationPopup({
        show: true,
        type: 'error',
        message: "Tus datos no se encuentran registrados. Por favor, diligencia toda la información para crear tu perfil."
      });
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const documentId = formData.get('documentId') as string;
    const style = formData.get('style') as string;
    
    const newUser: UserProfile = {
      ...user,
      name,
      email,
      documentId,
      preferences: { ...user.preferences, style },
      isRegistered: true
    };

    setUser(newUser);

    // Save to simulated database
    const allUsersStr = localStorage.getItem('lmv_all_users') || '[]';
    const allUsers: UserProfile[] = JSON.parse(allUsersStr);
    if (!allUsers.find(u => u.email === email)) {
      allUsers.push(newUser);
      localStorage.setItem('lmv_all_users', JSON.stringify(allUsers));
    }
  };

  const renderNav = () => (
    <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b border-[#1a1a1a]/10">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="w-10 h-10 bg-[#1a1a1a] rounded-full flex items-center justify-center text-white font-bold text-xl">L</div>
          <span className="font-serif text-2xl tracking-tighter uppercase font-bold hidden sm:block">LA MODA ES VIDA</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {['home', 'catalog', 'about', 'profile'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`text-sm uppercase tracking-widest font-medium transition-colors hover:text-[#1a1a1a]/60 ${
                activeTab === tab ? 'text-[#1a1a1a] border-b border-[#1a1a1a]' : 'text-[#1a1a1a]/40'
              }`}
            >
              {tab === 'home' ? 'Inicio' : tab === 'catalog' ? 'Catálogo' : tab === 'about' ? 'Sobre Nosotros' : 'Perfil'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setIsCartOpen(true)} className="p-2 hover:bg-[#1a1a1a]/5 rounded-full transition-colors relative">
            <ShoppingBag size={20} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#1a1a1a] text-white text-[10px] flex items-center justify-center rounded-full font-bold">
                {cart.reduce((acc, item) => acc + item.quantity, 0)}
              </span>
            )}
          </button>
          <button onClick={() => setActiveTab('profile')} className="p-2 hover:bg-[#1a1a1a]/5 rounded-full transition-colors relative">
            <User size={20} />
            {user.isRegistered && <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full border-2 border-white"></span>}
          </button>
          <button className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-[#1a1a1a]/10 p-6 flex flex-col gap-4 shadow-xl"
          >
            {['home', 'catalog', 'about', 'profile'].map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab as any); setIsMobileMenuOpen(false); }}
                className="text-left text-lg uppercase tracking-widest font-semibold"
              >
                {tab === 'home' ? 'Inicio' : tab === 'catalog' ? 'Catálogo' : tab === 'about' ? 'Sobre Nosotros' : 'Perfil'}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );

  const renderHomeSection = () => (
    <div className="pt-20">
      {/* Hero */}
      <section className="relative h-[85vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/fashion-colombia/1920/1080" 
            className="w-full h-full object-cover brightness-75 scale-105"
            referrerPolicy="no-referrer"
            alt="Hero Fashion"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full text-white">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <span className="uppercase tracking-[0.3em] text-sm font-semibold mb-4 block">Llegamos a Colombia</span>
            <h1 className="font-serif text-6xl md:text-8xl leading-[0.9] mb-8">LA MODA ES VIDA, <br/><span className="italic">EL ESTILO ES TUVO.</span></h1>
            <p className="text-xl opacity-90 mb-10 font-light max-w-md">Descubre la elegancia internacional con el alma del diseño colombiano. Una experiencia personalizada para ti.</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => setActiveTab('catalog')}
                className="bg-white text-[#1a1a1a] px-8 py-4 rounded-full font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all"
              >
                Explorar Catálogo <ArrowRight size={18} />
              </button>
              <button 
                onClick={() => setActiveTab('profile')}
                className="border border-white text-white px-8 py-4 rounded-full font-bold uppercase tracking-wider hover:bg-white/10 transition-all"
              >
                Crear Perfil IA
              </button>
            </div>
          </motion.div>
        </div>
        
        {/* Floating elements */}
        <div className="absolute bottom-10 right-10 z-10 hidden lg:block">
           <div className="p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl max-w-xs transition-transform hover:scale-105">
              <Zap className="text-yellow-400 mb-2" size={24} />
              <p className="text-sm font-medium text-white italic">"Nuestra tecnología te reconoce sin que tengas que repetir tus datos. Bienvenido a la moda inteligente."</p>
           </div>
        </div>
      </section>

      {/* Strategy / Stats */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <h3 className="font-serif text-3xl mb-4 italic">Estrategia Colombia 2026</h3>
              <p className="text-[#1a1a1a]/60 leading-relaxed font-light">Nuestra entrada al mercado colombiano no es solo comercial, es cultural. Fusionamos tendencias globales con manufactura y materiales locales de la más alta calidad.</p>
            </div>
            <div className="flex flex-col border-l border-[#1a1a1a]/10 pl-12">
              <span className="text-6xl font-serif mb-2">100%</span>
              <span className="text-sm uppercase tracking-widest text-[#1a1a1a]/40 font-bold">Personalizado</span>
            </div>
            <div className="flex flex-col border-l border-[#1a1a1a]/10 pl-12">
              <span className="text-6xl font-serif mb-2">Colombia</span>
              <span className="text-sm uppercase tracking-widest text-[#1a1a1a]/40 font-bold">Nuestro Próximo Hogar</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  const renderCatalogSection = () => (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
        <div>
          <span className="uppercase tracking-widest text-xs font-bold text-[#1a1a1a]/40 mb-2 block">Nuestra Colección</span>
          <h2 className="font-serif text-5xl italic">Catálogo de Temporada</h2>
        </div>
        <div className="flex gap-4">
           <button className="px-6 py-2 rounded-full bg-[#1a1a1a] text-white text-sm uppercase font-bold">Todo</button>
           <button className="px-6 py-2 rounded-full border border-[#1a1a1a]/10 text-sm uppercase font-bold hover:bg-[#1a1a1a]/5">Ropa</button>
           <button className="px-6 py-2 rounded-full border border-[#1a1a1a]/10 text-sm uppercase font-bold hover:bg-[#1a1a1a]/5">Accesorios</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
        {PRODUCTS.map((product) => (
          <motion.div 
            key={product.id}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="group cursor-pointer"
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl mb-4 bg-white border border-[#1a1a1a]/5">
              <img 
                src={product.image} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                referrerPolicy="no-referrer"
                alt={product.name}
              />
              <div className="absolute top-4 right-4 p-3 bg-white/80 backdrop-blur rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <Heart size={20} className="text-[#1a1a1a]" />
              </div>
              <div className="absolute bottom-4 left-4 right-4 p-4 bg-black/20 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex flex-col gap-2">
                 <button className="w-full py-2 bg-white text-[#1a1a1a] rounded-lg text-xs uppercase font-bold shadow-lg hover:bg-[#f5f2ed] transition-colors">Ver Detalles</button>
                 <button 
                  onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                  className="w-full py-2 bg-[#1a1a1a] text-white rounded-lg text-xs uppercase font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all"
                 >
                   <ShoppingBag size={14} /> Agregar al carrito
                 </button>
              </div>
            </div>
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#1a1a1a]/40 font-bold">{product.category}</span>
                <h3 className="font-serif text-xl group-hover:text-[#1a1a1a]/60 transition-colors">{product.name}</h3>
              </div>
              <span className="font-medium text-lg">${product.price.toLocaleString('es-CO')} COP</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderProfileSection = () => (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
      {!user.isRegistered ? (
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl mb-4 italic">Crea tu ADN de Estilo</h2>
            <p className="text-[#1a1a1a]/60 font-light italic">Utilizamos IA para entender tus gustos y ofrecerte una experiencia única en Colombia.</p>
          </div>
            <form onSubmit={handleRegister} className="space-y-6 bg-white p-10 rounded-3xl shadow-sm border border-[#1a1a1a]/5">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Número de Documento (CC)</label>
                  <div className="flex gap-3">
                    <input 
                      required 
                      name="documentId" 
                      type="text" 
                      value={user.documentId}
                      onChange={(e) => setUser({...user, documentId: e.target.value})}
                      className="flex-1 border-b border-[#1a1a1a]/20 py-2 focus:border-[#1a1a1a] outline-none transition-colors" 
                    />
                    <button 
                      type="button"
                      onClick={(e) => {
                        const form = (e.target as HTMLElement).closest('form') as HTMLFormElement;
                        const id = (form.elements.namedItem('documentId') as HTMLInputElement).value;
                        handleProfileIdCheck(id);
                      }}
                      className="px-4 py-2 bg-[#1a1a1a]/5 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-[#1a1a1a] hover:text-white transition-all"
                    >
                      {isValidationLoading ? <div className="w-3 h-3 border-2 border-current border-t-transparent animate-spin rounded-full"></div> : <Zap size={12} />}
                      Verificar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Nombre Completo</label>
                    <input 
                      required 
                      name="name" 
                      type="text" 
                      value={user.name} 
                      onChange={(e) => setUser({...user, name: e.target.value})}
                      className="w-full border-b border-[#1a1a1a]/20 py-2 focus:border-[#1a1a1a] outline-none transition-colors" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Email</label>
                    <input 
                      required 
                      name="email" 
                      type="email" 
                      value={user.email} 
                      onChange={(e) => setUser({...user, email: e.target.value})}
                      className="w-full border-b border-[#1a1a1a]/20 py-2 focus:border-[#1a1a1a] outline-none transition-colors" 
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Tu Estilo Predominante</label>
                <select 
                  name="style" 
                  value={user.preferences.style} 
                  onChange={(e) => setUser({...user, preferences: {...user.preferences, style: e.target.value}})} 
                  className="w-full border-b border-[#1a1a1a]/20 py-2 focus:border-[#1a1a1a] outline-none transition-colors appearance-none bg-transparent"
                >
                  <option value="Urbano">Urbano</option>
                  <option value="Clásico / Elegante">Clásico / Elegante</option>
                  <option value="Boho Chic">Boho Chic</option>
                  <option value="Deportivo / Athleisure">Deportivo / Athleisure</option>
                  <option value="Minimalista">Minimalista</option>
                </select>
              </div>
            <button type="submit" className="w-full bg-[#1a1a1a] text-white py-4 rounded-full font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-opacity-90">
              Personalizar mi Experiencia <Sparkles size={18} />
            </button>
            <button 
              type="button"
              onClick={() => {
                setActiveTab('checkout');
                setCheckoutStep('identification');
              }}
              className="w-full mt-4 border border-[#1a1a1a]/10 text-[#1a1a1a]/60 py-4 rounded-full font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#1a1a1a]/5 transition-all text-sm"
            >
              <ArrowLeft size={16} /> Regresar a Verificación
            </button>
            <p className="text-[10px] text-center text-[#1a1a1a]/40 mt-4 leading-relaxed">
              Al registrarte, nuestra tecnología te reconocerá en cada dispositivo. No tendrás que volver a ingresar tus datos en esta tienda.
            </p>
          </form>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-20">
            <div className="w-full md:w-1/3">
              <div className="aspect-square bg-white rounded-3xl border border-[#1a1a1a]/5 flex items-center justify-center mb-6">
                 <User size={80} className="text-[#1a1a1a]/20" />
              </div>
              <h2 className="font-serif text-3xl mb-2 italic">{user.name}</h2>
              <p className="text-[#1a1a1a]/60 text-sm mb-6">{user.email}</p>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-[#1a1a1a]/5">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Estilo</span>
                  <span className="text-sm font-medium">{user.preferences.style}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-[#1a1a1a]/5">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">País</span>
                  <span className="text-sm font-medium">Colombia 🇨🇴</span>
                </div>
              </div>
              <button 
                onClick={() => setUser({ ...user, isRegistered: false })}
                className="mt-8 text-[10px] uppercase font-bold tracking-widest text-red-500 hover:text-red-600 underline"
              >
                Cerrar Sesión / Reiniciar
              </button>
            </div>
            
            <div className="w-full md:w-2/3">
              <div className="p-8 bg-white rounded-3xl border border-[#1a1a1a]/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Sparkles size={100} />
                </div>
                <h3 className="font-serif text-2xl mb-2 italic">Recomendaciones Inteligentes</h3>
                <p className="text-sm text-[#1a1a1a]/60 font-light mb-8">Basadas en tu estilo personal y disponibilidad en Colombia.</p>
                
                {isAiLoading ? (
                  <div className="py-12 flex flex-col items-center gap-4">
                     <div className="w-10 h-10 border-4 border-[#1a1a1a]/10 border-t-[#1a1a1a] rounded-full animate-spin"></div>
                     <p className="text-xs uppercase tracking-widest font-bold text-[#1a1a1a]/40">Analizando el mercado colombiano...</p>
                  </div>
                ) : recommendations.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6">
                    {recommendations.map((rec: any, i: number) => {
                      const product = PRODUCTS.find(p => p.id === rec.productId);
                      if (!product) return null;
                      return (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.2 }}
                          className="flex gap-4 p-4 border border-[#1a1a1a]/5 rounded-2xl group hover:bg-[#1a1a1a]/5 transition-colors"
                        >
                          <img src={product.image} className="w-24 h-24 object-cover rounded-xl" referrerPolicy="no-referrer" alt={product.name} />
                          <div className="flex-1">
                            <h4 className="font-serif text-lg font-bold">{product.name}</h4>
                            <p className="text-xs italic text-[#1a1a1a]/60 mt-1 mb-2">"{rec.reason}"</p>
                            <span className="text-xs font-bold text-[#1a1a1a]">${product.price.toLocaleString()} COP</span>
                          </div>
                        </motion.div>
                      );
                    })}
                    <button 
                      onClick={fetchRecommendations}
                      className="text-xs uppercase font-bold text-[#1a1a1a]/40 hover:text-[#1a1a1a] transition-colors mt-4 self-center"
                    >
                      Actualizar Recomendaciones
                    </button>
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <button onClick={fetchRecommendations} className="px-6 py-2 border border-[#1a1a1a] rounded-full text-xs font-bold uppercase hover:bg-[#1a1a1a] hover:text-white transition-colors">Generar ahora</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderAboutSection = () => (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-32">
        <motion.div
           initial={{ opacity: 0, x: -50 }}
           whileInView={{ opacity: 1, x: 0 }}
           viewport={{ once: true }}
        >
          <span className="uppercase tracking-[0.3em] text-xs font-bold text-[#1a1a1a]/40 mb-4 block">Manifesto</span>
          <h2 className="font-serif text-5xl md:text-7xl leading-tight mb-8 italic">LA MODA ES VIDA, <br/>LA VIDA ES ARTE.</h2>
          <p className="text-lg font-light leading-relaxed text-[#1a1a1a]/70 mb-8">
            Nacida como una marca transcontinental, **LA MODA ES VIDA** llega a Colombia para transformar la forma en que interactuamos con el vestir. No somos una tienda, somos un hub de estilo personal potenciado por tecnología.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-2">
              <h4 className="font-bold uppercase tracking-widest text-xs">Nuestra Misión</h4>
              <p className="text-sm font-light text-[#1a1a1a]/60">Democratizar el acceso al diseño de alta gama mediante personalización inteligente adaptada al contexto local colombiano.</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold uppercase tracking-widest text-xs">Nuestra Visión</h4>
              <p className="text-sm font-light text-[#1a1a1a]/60">Ser el referente #1 de moda tecnológica en Latinoamérica para 2030, integrando sostenibilidad y tradición.</p>
            </div>
          </div>
        </motion.div>
        <div className="relative">
          <div className="aspect-[4/5] overflow-hidden rounded-[4rem] group border border-[#1a1a1a]/10">
            <img src="https://picsum.photos/seed/vision/800/1000" className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-110" referrerPolicy="no-referrer" alt="Vision" />
          </div>
          <div className="absolute -bottom-10 -left-10 bg-[#1a1a1a] text-white p-10 rounded-full w-40 h-40 flex flex-col items-center justify-center text-center rotate-12">
            <Globe size={32} className="mb-2" />
            <span className="text-[10px] uppercase font-bold tracking-tighter">Alcance Global</span>
          </div>
        </div>
      </div>

      <div className="bg-[#1a1a1a] text-white rounded-[3rem] p-12 md:p-24 relative overflow-hidden">
        <div className="relative z-10 text-center max-w-3xl mx-auto">
          <h3 className="font-serif text-4xl mb-8 italic">Nuestro Sistema Tecnológico</h3>
          <p className="text-white/60 font-light mb-12">
            Hemos diseñado un ecosistema donde tu privacidad y comodidad son lo primero. Al crear tu perfil, nuestro sistema de reconocimiento **"EverStyle"** almacena de forma segura tus preferencias y mediciones.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center"><ShieldCheck size={32} /></div>
              <h5 className="font-bold uppercase text-xs tracking-widest">Seguridad Total</h5>
              <p className="text-[10px] text-white/40">Tus datos están protegidos por encriptación de grado militar.</p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center"><Zap size={32} /></div>
              <h5 className="font-bold uppercase text-xs tracking-widest">Reconocimiento Zero</h5>
              <p className="text-[10px] text-white/40">Inicia sesión y tus preferencias aparecerán instantáneamente.</p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center"><Sparkles size={32} /></div>
              <h5 className="font-bold uppercase text-xs tracking-widest">IA Predictiva</h5>
              <p className="text-[10px] text-white/40">Aprendemos de tus búsquedas para sugerirte lo que ni tú sabías que amabas.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCartSidebar = () => (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-[#1a1a1a]/40 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-[101] shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-[#1a1a1a]/10 flex justify-between items-center">
              <h2 className="font-serif text-2xl italic">Tu Carrito</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-[#1a1a1a]/5 rounded-full">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <ShoppingBag size={48} className="text-[#1a1a1a]/20 mb-4" />
                  <p className="text-[#1a1a1a]/40 uppercase tracking-widest text-sm font-bold">Tu carrito está vacío</p>
                  <button 
                    onClick={() => { setIsCartOpen(false); setActiveTab('catalog'); }}
                    className="mt-6 text-sm font-bold border-b border-[#1a1a1a]"
                  >
                    Empezar a comprar
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.product.id} className="flex gap-4">
                    <img src={item.product.image} className="w-20 h-28 object-cover rounded-xl" referrerPolicy="no-referrer" alt={item.product.name} />
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="font-serif text-lg leading-tight">{item.product.name}</h4>
                        <button onClick={() => removeFromCart(item.product.id)} className="text-[#1a1a1a]/40 hover:text-red-500">
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <p className="text-sm font-bold mt-1">${item.product.price.toLocaleString()} COP</p>
                      
                      <div className="flex items-center gap-4 mt-4">
                        <div className="flex items-center border border-[#1a1a1a]/10 rounded-full px-2 py-1">
                          <button onClick={() => updateQuantity(item.product.id, -1)} className="p-1 hover:text-red-500">
                            <Minus size={14} />
                          </button>
                          <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.product.id, 1)} className="p-1 hover:text-green-600">
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-[#1a1a1a]/10 bg-[#f5f2ed]/30">
                <div className="flex justify-between items-center mb-6">
                  <span className="uppercase tracking-widest text-xs font-bold text-[#1a1a1a]/40">Subtotal</span>
                  <span className="text-xl font-bold font-serif">${cartTotal.toLocaleString()} COP</span>
                </div>
                <button 
                  onClick={() => { setIsCartOpen(false); setActiveTab('checkout'); setCheckoutStep('identification'); }}
                  className="w-full bg-[#1a1a1a] text-white py-4 rounded-full font-bold uppercase tracking-widest hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
                >
                  Finalizar Compra <ArrowRight size={18} />
                </button>
                <p className="text-[10px] text-center text-[#1a1a1a]/40 mt-4 uppercase tracking-widest font-bold">
                  Envío gratis a toda Colombia 🇨🇴
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  const renderCheckoutSection = () => (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
      <div className="max-w-2xl mx-auto">
        <div className="mb-12 text-center">
           <h2 className="font-serif text-4xl mb-4 italic">Pedido Inteligente</h2>
           <p className="text-[#1a1a1a]/60 font-light italic">Reconocimiento LMV: No repitas datos, nosotros nos encargamos.</p>
        </div>

        {orderComplete ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-12 rounded-[3rem] shadow-sm border border-[#1a1a1a]/5 text-center"
          >
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
              <ShieldCheck size={40} />
            </div>
            <h3 className="font-serif text-3xl mb-4 italic">¡Pedido Confirmado!</h3>
            <p className="text-[#1a1a1a]/60 mb-8 font-light">
              Gracias por confiar en LA MODA ES VIDA. Tu pedido está siendo procesado para envío prioritario en Colombia.
            </p>
            <button 
              onClick={() => { setActiveTab('home'); setOrderComplete(false); setCart([]); }}
              className="bg-[#1a1a1a] text-white px-8 py-4 rounded-full font-bold uppercase tracking-widest hover:bg-opacity-90"
            >
              Volver al Inicio
            </button>
          </motion.div>
        ) : checkoutStep === 'identification' ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-10 rounded-3xl shadow-sm border border-[#1a1a1a]/5"
          >
            <form onSubmit={handleSearchUser} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Número de Documento</label>
                <div className="flex gap-4">
                  <input 
                    required 
                    value={checkoutId}
                    onChange={(e) => setCheckoutId(e.target.value)}
                    placeholder="Ingresa tu documento (ej: 123)"
                    className="flex-1 border-b border-[#1a1a1a]/20 py-3 focus:border-[#1a1a1a] outline-none transition-colors text-lg" 
                  />
                </div>
              </div>
              <button type="submit" disabled={isValidationLoading} className="w-full bg-[#1a1a1a] text-white py-4 rounded-full font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-opacity-90">
                {isValidationLoading ? "Validando..." : "Verificar Datos"} <Zap size={18} />
              </button>
              <div className="flex items-center gap-4 text-xs text-[#1a1a1a]/40 italic">
                <Info size={14} />
                <span>Si eres cliente nuevo, completa tu registro en la sección 'Perfil' para disfrutar del reconocimiento automático.</span>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-10 rounded-[3rem] shadow-sm border border-[#1a1a1a]/5"
          >
            <div className="flex items-start gap-6 mb-8 pb-8 border-b border-[#1a1a1a]/5">
               <div className="w-16 h-16 bg-[#1a1a1a] text-white rounded-full flex items-center justify-center text-2xl font-serif italic">
                 {checkoutUser?.name.charAt(0)}
               </div>
               <div>
                 <h3 className="text-2xl font-serif">bienvenida {checkoutUser?.name}, que bueno tenerte aquí de nuevo.</h3>
                 <p className="text-sm text-[#1a1a1a]/40 italic">Reconocimiento LMV activado. Hemos autocompletado tu pedido.</p>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-10">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Correo Registrado</span>
                <p className="font-medium">{checkoutUser?.email}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Documento</span>
                <p className="font-medium">{checkoutUser?.documentId}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Tu Estilo Sugerido</span>
                <p className="font-medium flex items-center gap-2 text-[#1a1a1a]/60">
                  <Sparkles size={14} /> {checkoutUser?.preferences.style}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40">Ubicación de Envío</span>
                <p className="font-medium">Colombia (Preferencial)</p>
              </div>
            </div>

            <div className="bg-[#f5f2ed]/50 p-6 rounded-2xl mb-8">
              <h4 className="font-serif text-lg mb-4 italic">Resumen de Carrito</h4>
              <div className="space-y-2">
                {cart.map(item => (
                  <div key={item.product.id} className="flex justify-between text-sm">
                    <span className="text-[#1a1a1a]/60">{item.product.name} (x{item.quantity})</span>
                    <span className="font-bold">${(item.product.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
                <div className="border-t border-[#1a1a1a]/10 pt-4 mt-2 flex justify-between font-bold text-lg">
                  <span className="font-serif italic">Total a Pagar</span>
                  <span>${cartTotal.toLocaleString()} COP</span>
                </div>
              </div>
            </div>

            <div className="bg-[#f5f2ed]/50 p-6 rounded-2xl mb-8">
              <h4 className="font-serif text-lg mb-4 italic">Adjuntar Documentos</h4>
              <div 
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    setAttachedFile(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                  isDragging ? 'border-[#1a1a1a] bg-[#1a1a1a]/5' : 'border-[#1a1a1a]/10 bg-white/50'
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setAttachedFile(e.target.files[0]);
                    }
                  }}
                />
                {attachedFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle2 size={32} className="text-green-600" />
                    <p className="text-sm font-medium">{attachedFile.name}</p>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setAttachedFile(null); }}
                      className="text-[10px] uppercase font-bold text-red-500 hover:underline"
                    >
                      Eliminar y cambiar
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="p-3 bg-[#1a1a1a]/5 rounded-full">
                      <FileUp size={24} className="text-[#1a1a1a]/60" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Suelta archivos aquí o haz clic para subir</p>
                      <p className="text-[10px] uppercase tracking-widest text-[#1a1a1a]/40 font-bold mt-1">PDF, JPG, PNG (Máx 5MB)</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button 
              onClick={() => {
                setIsProcessingOrder(true);
                setTimeout(() => {
                  setIsProcessingOrder(false);
                  setOrderComplete(true);
                }, 2000);
              }}
              disabled={isProcessingOrder}
              className="w-full bg-[#1a1a1a] text-white py-5 rounded-full font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-opacity-90 disabled:opacity-50"
            >
              {isProcessingOrder ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>Confirmar y Finalizar Compra <ArrowRight size={18} /></>
              )}
            </button>
            <button 
              onClick={() => setCheckoutStep('identification')}
              className="w-full mt-4 text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/40 hover:text-[#1a1a1a] transition-colors"
            >
              No soy yo, usar otra cuenta
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );

  const renderValidationPopup = () => (
    <AnimatePresence>
      {validationPopup.show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] max-w-md w-full px-6"
        >
          <div className={`p-6 rounded-3xl shadow-2xl flex items-start gap-4 border ${
            validationPopup.type === 'success' ? 'bg-green-50 border-green-200 text-green-900' : 'bg-red-50 border-red-200 text-red-900'
          }`}>
            <div className={`p-2 rounded-full ${validationPopup.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
              {validationPopup.type === 'success' ? <CheckCircle2 size={24} /> : <Info size={24} />}
            </div>
            <div className="flex-1">
              <h4 className="font-serif text-xl font-bold mb-1">
                {validationPopup.type === 'success' ? 'Cliente Registrado' : 'Cliente No Encontrado'}
              </h4>
              <p className="text-sm font-light leading-relaxed">
                {validationPopup.message}
              </p>
              <div className="flex justify-end mt-4">
                <button 
                  onClick={() => setValidationPopup({ ...validationPopup, show: false })}
                  className="px-4 py-1.5 bg-[#1a1a1a] text-white rounded-full text-[10px] uppercase font-bold tracking-widest hover:bg-opacity-80 transition-all"
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="min-h-screen luxury-gradient">
      {renderNav()}
      {renderCartSidebar()}
      {renderValidationPopup()}
      <main>
        {activeTab === 'home' && renderHomeSection()}
        {activeTab === 'catalog' && renderCatalogSection()}
        {activeTab === 'profile' && renderProfileSection()}
        {activeTab === 'about' && renderAboutSection()}
        {activeTab === 'checkout' && renderCheckoutSection()}
      </main>
      
      <footer className="bg-white py-20 border-t border-[#1a1a1a]/10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-[#1a1a1a] rounded-full flex items-center justify-center text-white font-bold">L</div>
              <span className="font-serif text-xl tracking-tighter uppercase font-bold">LA MODA ES VIDA</span>
            </div>
            <p className="text-[#1a1a1a]/40 text-sm max-w-sm mb-8 leading-relaxed">
              La marca global que redefine el estilo en Colombia. Fusionando tecnología, elegancia y conciencia cultural.
            </p>
            <div className="flex gap-4">
              {['Instagram', 'Twitter', 'Facebook'].map(s => (
                <a key={s} href="#" className="text-[#1a1a1a]/40 hover:text-[#1a1a1a] text-xs uppercase tracking-widest font-bold transition-colors">{s}</a>
              ))}
            </div>
          </div>
          <div>
            <h5 className="font-bold uppercase text-xs tracking-widest mb-6">Explorar</h5>
            <ul className="space-y-4 text-sm text-[#1a1a1a]/60 font-light">
              <li className="cursor-pointer hover:text-[#1a1a1a]" onClick={() => setActiveTab('catalog')}>Colección</li>
              <li className="cursor-pointer hover:text-[#1a1a1a]" onClick={() => setActiveTab('about')}>Historia</li>
              <li className="cursor-pointer hover:text-[#1a1a1a]" onClick={() => setActiveTab('profile')}>Mi Perfil</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold uppercase text-xs tracking-widest mb-6">Colombia</h5>
            <ul className="space-y-4 text-sm text-[#1a1a1a]/60 font-light">
              <li className="flex items-center gap-2"><MapPin size={14} /> Bogotá, Sede Principal</li>
              <li>Soporte al Cliente</li>
              <li>Términos y Condiciones</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-[#1a1a1a]/5 flex justify-between items-center text-[10px] text-[#1a1a1a]/30 uppercase font-bold tracking-widest">
           <span>© 2026 LA MODA ES VIDA MULTINACIONAL S.A.S.</span>
           <span>Desarrollado con IA para el Mercado Colombiano</span>
        </div>
      </footer>
    </div>
  );
}
