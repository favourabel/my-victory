import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useInView, useMotionValue, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

import Birthday from "../assets/Birthday.jpeg";
import Girl from "../assets/Girl.jpeg";

// ============================================================
// DATA
// ============================================================
const productsData = [
  { id: 1, name: 'Royal Chronograph', category: 'Luxury Watches', type: 'watch', price: 12999, originalPrice: 15999, discount: 19, rating: 4.9, reviews: 234, image: 'https://images.unsplash.com/photo-1523170335 8-f5ed11844a49?w=800', images: ['https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800','https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800','https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800'], brand: "Vicky's Atelier", material: 'Stainless Steel & Gold', movement: 'Automatic', waterResistant: '100m', description: 'Experience timeless elegance with our Royal Chronograph. Handcrafted with precision and refined luxury.', stock: 15, bestseller: true, featured: true },
  { id: 2, name: 'Diamond Eternity Ring', category: 'Gold Rings', type: 'jewelry', price: 8499, originalPrice: 9999, discount: 15, rating: 5.0, reviews: 189, image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800','https://images.unsplash.com/photo-1603561596112-0a132b757442?w=800','https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800'], brand: "Vicky's Signature", material: '18K Gold', goldPurity: '18K', weight: '12g', description: 'A stunning diamond eternity ring that symbolizes endless love and unparalleled elegance.', stock: 8, bestseller: true, featured: true },
  { id: 3, name: 'Executive Gold Watch', category: "Men's Watches", type: 'watch', price: 18999, originalPrice: 22999, discount: 17, rating: 4.8, reviews: 312, image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800', images: ['https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800','https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800','https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800'], brand: "Vicky's Prestige", material: '18K Gold', movement: 'Swiss Automatic', waterResistant: '50m', description: 'The ultimate statement of success, refined taste, and enduring luxury.', stock: 5, bestseller: true, featured: true },
  { id: 4, name: 'Pearl Gold Necklace', category: 'Gold Necklaces', type: 'jewelry', price: 6799, originalPrice: 7999, discount: 15, rating: 4.9, reviews: 156, image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800', images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800','https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800','https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=800'], brand: "Vicky's Signature", material: '22K Gold & Pearls', goldPurity: '22K', weight: '28g', description: 'Exquisite pearl necklace crafted with the finest gold and natural pearls.', stock: 12, featured: true },
  { id: 5, name: 'Sapphire Lady Watch', category: "Women's Watches", type: 'watch', price: 9999, originalPrice: 11999, discount: 17, rating: 4.7, reviews: 198, image: 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800', images: ['https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800','https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800','https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=800'], brand: "Vicky's Elegance", material: 'Rose Gold & Sapphire', movement: 'Quartz', waterResistant: '30m', description: 'Feminine elegance meets exceptional craftsmanship in rose gold.', stock: 20, bestseller: true },
  { id: 6, name: 'Cuban Gold Chain', category: 'Gold Chains', type: 'jewelry', price: 4999, originalPrice: 5999, discount: 17, rating: 4.8, reviews: 267, image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', images: ['https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800','https://images.unsplash.com/photo-1601821765780-754fa98637c1?w=800','https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800'], brand: "Vicky's Signature", material: '22K Gold', goldPurity: '22K', weight: '45g', description: 'Bold and luxurious Cuban link chain for the modern connoisseur.', stock: 18, bestseller: true },
  { id: 7, name: 'Diamond Bracelet', category: 'Gold Bracelets', type: 'jewelry', price: 11999, originalPrice: 14999, discount: 20, rating: 5.0, reviews: 143, image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', images: ['https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800','https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800','https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800'], brand: "Vicky's Atelier", material: '18K Gold & Diamonds', goldPurity: '18K', weight: '32g', description: 'A stunning diamond bracelet that radiates pure sophistication and grace.', stock: 7, featured: true },
  { id: 8, name: 'Classic Dive Watch', category: 'Luxury Watches', type: 'watch', price: 15999, originalPrice: 18999, discount: 16, rating: 4.9, reviews: 289, image: 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800', images: ['https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800','https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800','https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800'], brand: "Vicky's Oceanic", material: 'Titanium & Gold', movement: 'Automatic', waterResistant: '300m', description: 'A professional dive watch with uncompromising luxury craftsmanship.', stock: 11, bestseller: true, featured: true }
];

const categoriesData = [
  { name: "Men's Watches", icon: '⌚', image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600' },
  { name: "Women's Watches", icon: '⌚', image: 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=600' },
  { name: 'Luxury Watches', icon: '👑', image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600' },
  { name: 'Gold Chains', icon: '◈', image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600' },
  { name: 'Gold Rings', icon: '◇', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600' },
  { name: 'Gold Bracelets', icon: '⬡', image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600' },
  { name: 'Gold Necklaces', icon: '❋', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600' },
  { name: 'Accessories', icon: '✦', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600' }
];

const testimonialsData = [
  { id: 1, name: 'Alexandra Bennett', role: 'Fine Art Collector', image: 'https://i.pravatar.cc/150?img=1', rating: 5, text: 'Absolutely stunning quality! The gold necklace exceeded all my expectations. VICKY\'S represents true elegance.' },
  { id: 2, name: 'Marcus Williams', role: 'Business Executive', image: 'https://i.pravatar.cc/150?img=12', rating: 5, text: 'My timepiece is a masterpiece. The craftsmanship is impeccable. Worth every single detail of care.' },
  { id: 3, name: 'Sophie Anderson', role: 'Interior Designer', image: 'https://i.pravatar.cc/150?img=5', rating: 5, text: "The most beautiful jewelry I've ever owned. The service was as elegant as the pieces themselves." },
  { id: 4, name: 'David Chen', role: 'Private Investor', image: 'https://i.pravatar.cc/150?img=13', rating: 5, text: 'Premium quality and immaculate delivery. This is my go-to luxury jewelry destination.' }
];

const faqData = [
  { question: 'Are all products 100% authentic?', answer: 'Yes, we guarantee 100% authenticity on all our luxury watches and gold jewelry. Each item comes with a certificate of authenticity and manufacturer warranty.' },
  { question: 'What is your return policy?', answer: "We offer a 30-day hassle-free return policy. If you're not completely satisfied, you can return the product for a full refund or exchange." },
  { question: 'Do you offer international shipping?', answer: 'Yes, we ship worldwide to over 150 countries. All shipments are fully insured and tracked for your peace of mind.' },
  { question: 'What payment methods do you accept?', answer: 'We accept all major credit cards, bank transfers, PayPal, and various mobile payment options. All transactions are secured with 256-bit SSL encryption.' },
  { question: 'Do products come with warranty?', answer: 'All watches come with a 2-year international warranty, and all jewelry pieces come with a lifetime warranty against manufacturing defects.' },
  { question: 'How can I verify the gold purity?', answer: 'Each gold item comes with a purity certificate and hallmark stamp. You can also verify authenticity through our verification service.' }
];

// ============================================================
// LOGO
// ============================================================
function VickyLogo({ size = 40, showText = false, compact = false }) {
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" width={size} height={size} className="block">
          <defs>
            <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F0D082"/>
              <stop offset="50%" stopColor="#D4A857"/>
              <stop offset="100%" stopColor="#A67F30"/>
            </linearGradient>
            <linearGradient id="roseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5D5D8"/>
              <stop offset="100%" stopColor="#E8B4B8"/>
            </linearGradient>
            <linearGradient id="pinkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FCE4EC"/>
              <stop offset="100%" stopColor="#F4C2C2"/>
            </linearGradient>
          </defs>
          <path d="M 22 50 Q 22 20 50 15" fill="none" stroke="url(#goldGrad)" strokeWidth="4" strokeLinecap="round"/>
          <path d="M 22 50 Q 22 80 50 85" fill="none" stroke="url(#goldGrad)" strokeWidth="4" strokeLinecap="round" opacity="0.7"/>
          <path d="M 78 50 Q 78 20 50 15" fill="none" stroke="url(#roseGrad)" strokeWidth="4" strokeLinecap="round"/>
          <path d="M 78 50 Q 78 80 50 85" fill="none" stroke="url(#roseGrad)" strokeWidth="4" strokeLinecap="round" opacity="0.7"/>
          <path d="M 35 30 L 46 62 L 50 62" fill="none" stroke="url(#goldGrad)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M 62 30 L 62 55 Q 62 62 55 62 L 50 62" fill="none" stroke="url(#roseGrad)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M 48 22 L 50 20 L 52 22 L 51 26 L 49 26 Z" fill="#FFFFFF" opacity="0.95"/>
          <path d="M 49 68 L 50 66 L 51 68 L 50 72 Z" fill="url(#pinkGrad)"/>
        </svg>
      </div>
      {showText && (
        <div className="leading-none min-w-0">
          <div className={`font-[Playfair_Display] font-semibold ${compact ? 'text-[0.75rem]' : 'text-[0.8rem] sm:text-[0.9rem] md:text-[0.95rem]'} tracking-[0.14em] sm:tracking-[0.16em] md:tracking-[0.18em] truncate`}>
            <span className="text-white">VICKY'S</span>
            <span className="text-[#F4C2C2]">_LUXE_</span>
            <span className="text-white">JEWEL</span>
          </div>
          <div className={`${compact ? 'text-[0.4rem]' : 'text-[0.42rem] sm:text-[0.46rem] md:text-[0.5rem]'} tracking-[0.25em] sm:tracking-[0.3em] text-[#F4C2C2] uppercase mt-0.5 sm:mt-1 font-medium truncate`}>
            Elegance in Every Detail
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// MAGNETIC CURSOR (desktop only)
// ============================================================
function MagneticCursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 200, damping: 25 }), sy = useSpring(y, { stiffness: 200, damping: 25 });
  const [hovering, setHovering] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    setIsDesktop(window.innerWidth > 1024 && !('ontouchstart' in window));
  }, []);

  useEffect(() => {
    if (!isDesktop) return;
    const fn = e => { x.set(e.clientX); y.set(e.clientY); };
    const enter = e => { if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.closest('button') || e.target.closest('a')) setHovering(true); };
    const leave = e => { if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.closest('button') || e.target.closest('a')) setHovering(false); };
    window.addEventListener('mousemove', fn);
    window.addEventListener('mouseover', enter);
    window.addEventListener('mouseout', leave);
    return () => { window.removeEventListener('mousemove', fn); window.removeEventListener('mouseover', enter); window.removeEventListener('mouseout', leave); };
  }, [isDesktop]);

  if (!isDesktop) return null;
  return (
    <>
      <motion.div style={{ left: sx, top: sy, x: '-50%', y: '-50%', scale: hovering ? 0 : 1 }}
        className="fixed w-1 h-1 rounded-full bg-[#F4C2C2] z-[9999] pointer-events-none" />
      <motion.div style={{ left: sx, top: sy, x: '-50%', y: '-50%', scale: hovering ? 1.8 : 1 }}
        className="fixed w-10 h-10 rounded-full border border-[#E8B4B8]/50 z-[9998] pointer-events-none transition-transform" />
    </>
  );
}

// ============================================================
// SCENE BACKGROUND
// ============================================================
function SceneBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div className="noise" />
      <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(rgba(232,180,184,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(232,180,184,0.025) 1px,transparent 1px)', backgroundSize: '120px 120px' }} />
      <div className="absolute -top-[20%] -right-[10%] w-[400px] sm:w-[500px] md:w-[700px] h-[400px] sm:h-[500px] md:h-[700px] rounded-full blur-[60px] sm:blur-[80px] animate-pulse-glow"
        style={{ background: 'radial-gradient(circle,rgba(244,194,194,0.1) 0%,transparent 60%)' }} />
      <div className="absolute -bottom-[15%] -left-[10%] w-[400px] sm:w-[500px] md:w-[700px] h-[400px] sm:h-[500px] md:h-[700px] rounded-full blur-[60px] sm:blur-[80px] animate-pulse-glow"
        style={{ background: 'radial-gradient(circle,rgba(232,180,184,0.08) 0%,transparent 60%)', animationDelay: '2s' }} />
    </div>
  );
}

// ============================================================
// GLOBAL SEARCH OVERLAY - fully responsive
// ============================================================
function GlobalSearchOverlay({ isOpen, onClose, onSelectProduct }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [focused, setFocused] = useState(0);
  const [recentSearches] = useState(['Diamond Ring', 'Pearl Necklace', 'Gold Bracelet']);
  const [activeFilter, setActiveFilter] = useState('All');
  const inputRef = useRef(null);
  const filters = ['All', 'Watches', 'Jewelry', 'Bestsellers', 'On Sale'];

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const q = query.toLowerCase();
    const matched = productsData.filter(p => {
      const inName = p.name.toLowerCase().includes(q);
      const inCat = p.category.toLowerCase().includes(q);
      const inBrand = p.brand.toLowerCase().includes(q);
      const inDesc = p.description.toLowerCase().includes(q);
      const inMat = p.material.toLowerCase().includes(q);
      const filterOk =
        activeFilter === 'All' ? true :
        activeFilter === 'Watches' ? p.type === 'watch' :
        activeFilter === 'Jewelry' ? p.type === 'jewelry' :
        activeFilter === 'Bestsellers' ? p.bestseller :
        activeFilter === 'On Sale' ? p.discount > 0 : true;
      return (inName || inCat || inBrand || inDesc || inMat) && filterOk;
    });
    setResults(matched);
    setFocused(0);
  }, [query, activeFilter]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery(''); setResults([]); setFocused(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const handler = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') { e.preventDefault(); setFocused(f => Math.min(f + 1, results.length - 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setFocused(f => Math.max(f - 1, 0)); }
      if (e.key === 'Enter' && results[focused]) { onSelectProduct(results[focused]); onClose(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, results, focused]);

  function highlight(text, q) {
    if (!q) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (<>{text.slice(0, idx)}<span className="search-highlight">{text.slice(idx, idx + q.length)}</span>{text.slice(idx + q.length)}</>);
  }

  const trendingItems = productsData.filter(p => p.bestseller).slice(0, 4);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
          onClick={onClose}
          className="fixed inset-0 z-[5000] flex items-start justify-center px-3 sm:px-6 pt-16 sm:pt-24 pb-4 sm:pb-6 overflow-y-auto"
          style={{ background: 'rgba(7,22,45,0.94)', backdropFilter: 'blur(24px)' }}>
          <motion.div initial={{ opacity: 0, y: -30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.96 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-[760px] rounded-lg overflow-hidden"
            style={{ background: 'linear-gradient(180deg,rgba(18,40,80,0.98),rgba(11,30,61,0.98))', border: '1px solid rgba(232,180,184,0.25)', boxShadow: '0 60px 140px rgba(0,0,0,0.8), 0 0 100px rgba(244,194,194,0.1)' }}>
            <div className="flex items-center gap-2 sm:gap-4 px-3 sm:px-6 py-3 sm:py-5 border-b border-white/5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E8B4B8" strokeWidth="1.8" className="opacity-80 flex-shrink-0 sm:w-5 sm:h-5"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
              <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search jewels..."
                className="flex-1 bg-transparent border-none outline-none text-white text-[0.88rem] sm:text-[1.05rem] font-[Inter] font-light tracking-wide min-w-0" />
              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                {query && (
                  <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} onClick={() => setQuery('')}
                    className="w-6 h-6 rounded flex items-center justify-center text-white/50 border-none cursor-pointer"
                    style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  </motion.button>
                )}
                <span className="search-kbd hidden sm:inline-flex">ESC</span>
              </div>
            </div>

            <div className="flex gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3.5 border-b border-white/3 overflow-x-auto no-scrollbar">
              {filters.map(f => (
                <motion.button key={f} onClick={() => setActiveFilter(f)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}
                  className="px-2.5 sm:px-4 py-1.5 rounded-full text-[0.58rem] sm:text-[0.66rem] font-semibold tracking-[0.12em] sm:tracking-[0.14em] uppercase whitespace-nowrap cursor-pointer transition-all flex-shrink-0"
                  style={{
                    border: '1px solid',
                    borderColor: activeFilter === f ? 'rgba(232,180,184,0.5)' : 'rgba(255,255,255,0.06)',
                    background: activeFilter === f ? 'linear-gradient(135deg,rgba(232,180,184,0.15),rgba(244,194,194,0.1))' : 'transparent',
                    color: activeFilter === f ? '#F5D5D8' : 'rgba(255,255,255,0.4)'
                  }}>{f}</motion.button>
              ))}
            </div>

            <div className="max-h-[400px] sm:max-h-[540px] overflow-y-auto no-scrollbar">
              {query.trim() && (
                <div className="p-2 sm:p-3 pb-4">
                  {results.length > 0 ? (
                    <>
                      <div className="text-[0.55rem] sm:text-[0.6rem] tracking-[0.22em] sm:tracking-[0.24em] text-white/30 uppercase font-bold px-3 pt-2 pb-2 sm:pb-3">
                        {results.length} result{results.length !== 1 ? 's' : ''}
                      </div>
                      {results.map((product, i) => (
                        <motion.div key={product.id} className="search-result-item"
                          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                          style={{ background: i === focused ? 'linear-gradient(90deg,rgba(232,180,184,0.08),transparent)' : 'transparent', borderColor: i === focused ? 'rgba(232,180,184,0.3)' : 'transparent' }}
                          onClick={() => { onSelectProduct(product); onClose(); }}
                          onMouseEnter={() => setFocused(i)}>
                          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded overflow-hidden flex-shrink-0 border border-white/8">
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1 flex-wrap">
                              <div className="text-[0.8rem] sm:text-[0.94rem] font-semibold truncate font-[Playfair_Display]">{highlight(product.name, query)}</div>
                              {product.bestseller && <span className="pill pill-gold text-[0.5rem] px-1.5 py-0.5">★</span>}
                              {product.discount > 0 && <span className="pill pill-rose text-[0.5rem] px-1.5 py-0.5">−{product.discount}%</span>}
                            </div>
                            <div className="text-[0.62rem] sm:text-[0.72rem] text-white/50 font-light truncate">{highlight(product.category, query)} · {highlight(product.brand, query)}</div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="font-[Playfair_Display] g-gold text-[0.85rem] sm:text-[1.1rem] font-semibold whitespace-nowrap">${product.price.toLocaleString()}</div>
                          </div>
                        </motion.div>
                      ))}
                    </>
                  ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-10 sm:py-14 px-4 sm:px-6">
                      <div className="text-3xl sm:text-4xl mb-3 opacity-30 text-[#F4C2C2]">◈</div>
                      <div className="text-[0.85rem] sm:text-[0.98rem] font-medium mb-2 font-[Playfair_Display]">No results for "{query}"</div>
                      <div className="text-[0.7rem] sm:text-[0.75rem] text-white/30">Try searching by name, category, or material</div>
                    </motion.div>
                  )}
                </div>
              )}

              {!query.trim() && (
                <div>
                  <div className="pt-3 sm:pt-5 px-3 sm:px-6 pb-2">
                    <div className="text-[0.55rem] sm:text-[0.6rem] tracking-[0.22em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase font-bold mb-2 sm:mb-3">Recent Searches</div>
                    <div className="flex gap-1.5 sm:gap-2 flex-wrap">
                      {recentSearches.map((s, i) => (
                        <motion.button key={i} onClick={() => setQuery(s)} whileHover={{ scale: 1.05, y: -1 }} whileTap={{ scale: 0.96 }}
                          className="px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[0.65rem] sm:text-[0.74rem] cursor-pointer font-[Inter] transition-all"
                          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(232,180,184,0.15)', color: '#F5D5D8' }}>
                          {s}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 sm:pt-5 px-3 sm:px-6 pb-2">
                    <div className="text-[0.55rem] sm:text-[0.6rem] tracking-[0.22em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase font-bold mb-2 sm:mb-3">Browse Categories</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
                      {categoriesData.slice(0, 8).map((cat, i) => (
                        <motion.button key={i} onClick={() => setQuery(cat.name)} whileHover={{ scale: 1.06, y: -3 }} whileTap={{ scale: 0.96 }}
                          className="p-2 sm:p-3.5 rounded cursor-pointer text-center transition-all"
                          style={{ background: 'rgba(232,180,184,0.03)', border: '1px solid rgba(232,180,184,0.1)' }}>
                          <div className="text-base sm:text-xl mb-1 text-[#F4C2C2]">{cat.icon}</div>
                          <div className="text-[0.55rem] sm:text-[0.62rem] text-white/60 font-medium leading-tight">{cat.name}</div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 sm:pt-5 px-3 sm:px-6 pb-4 sm:pb-6">
                    <div className="text-[0.55rem] sm:text-[0.6rem] tracking-[0.22em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase font-bold mb-2 sm:mb-3">Trending Now</div>
                    {trendingItems.map((product, i) => (
                      <motion.div key={product.id} className="search-result-item"
                        initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                        onClick={() => { onSelectProduct(product); onClose(); }}>
                        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded overflow-hidden flex-shrink-0 border border-white/8">
                          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[0.78rem] sm:text-[0.88rem] font-semibold mb-0.5 font-[Playfair_Display] truncate">{product.name}</div>
                          <div className="text-[0.62rem] sm:text-[0.68rem] text-white/50 truncate">{product.category}</div>
                        </div>
                        <div className="font-[Playfair_Display] g-gold text-[0.82rem] sm:text-[0.98rem] font-semibold flex-shrink-0 whitespace-nowrap">${product.price.toLocaleString()}</div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-3 sm:px-6 py-2.5 sm:py-3.5 border-t border-white/3 flex items-center justify-between gap-2" style={{ background: 'rgba(0,0,0,0.25)' }}>
              <div className="flex items-center gap-2 min-w-0">
                <VickyLogo size={20} />
                <span className="text-[0.58rem] sm:text-[0.65rem] text-white/30 tracking-[0.12em] font-light hidden sm:inline truncate">VICKY'S Search</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <span className="search-kbd">⌘</span>
                <span className="search-kbd">K</span>
                <span className="text-[0.55rem] sm:text-[0.62rem] text-white/30 hidden sm:inline">anywhere</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ============================================================
// MAIN HOMEPAGE
// ============================================================
export default function Homepage() {
  const [activeSection, setActiveSection] = useState('home');
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState([0, 25000]);
  const [sortBy, setSortBy] = useState('featured');
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [showSearchOverlay, setShowSearchOverlay] = useState(false);
  const { scrollYProgress } = useScroll();
  const navigate = useNavigate();

  useEffect(() => {
    const fn = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setShowSearchOverlay(true); } };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, []);

  const filteredProducts = productsData.filter(p => {
    const ms = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase());
    const mc = selectedCategory === 'All' || p.category === selectedCategory;
    const mp = p.price >= priceRange[0] && p.price <= priceRange[1];
    return ms && mc && mp;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'newest') return b.id - a.id;
    return 0;
  });

  const addToCart = (product) => {
    const ex = cartItems.find(i => i.id === product.id);
    if (ex) setCartItems(cartItems.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
    else setCartItems([...cartItems, { ...product, quantity: 1 }]);
  };
  const removeFromCart = (id) => setCartItems(cartItems.filter(i => i.id !== id));
  const updateQuantity = (id, ch) => setCartItems(cartItems.map(i => i.id === id ? { ...i, quantity: Math.max(0, i.quantity + ch) } : i).filter(i => i.quantity > 0));
  const toggleWishlist = (product) => {
    if (wishlist.find(i => i.id === product.id)) setWishlist(wishlist.filter(i => i.id !== product.id));
    else setWishlist([...wishlist, product]);
  };

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = subtotal * 0.1;
  const shipping = subtotal > 10000 ? 0 : 99;
  const total = subtotal + tax + shipping;

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) { el.scrollIntoView({ behavior: 'smooth' }); setActiveSection(id); setShowMobileMenu(false); }
  };

  const handleBackToHome = () => {
    setSelectedProduct(null);
    scrollToSection('home');
  };

  const handleAdminLogin = () => navigate('/admin/login');

  return (
    <div className="relative min-h-screen bg-[#07162D] overflow-x-hidden w-full">
      <SceneBackground />
      <MagneticCursor />

      <GlobalSearchOverlay
        isOpen={showSearchOverlay}
        onClose={() => setShowSearchOverlay(false)}
        onSelectProduct={(product) => { setSelectedProduct(product); setShowSearchOverlay(false); }}
      />

      <Navigation
        cartCount={cartItems.length} wishlistCount={wishlist.length}
        setShowCart={setShowCart} scrollToSection={scrollToSection}
        activeSection={activeSection} showMobileMenu={showMobileMenu}
        setShowMobileMenu={setShowMobileMenu}
        onOpenSearch={() => setShowSearchOverlay(true)}
        onAdminLogin={handleAdminLogin}
      />

      <HeroSection scrollToSection={scrollToSection} onOpenSearch={() => setShowSearchOverlay(true)} onSelectProduct={setSelectedProduct} />
      <BrandStrip />
      <FeaturedShowcase products={productsData.filter(p => p.featured).slice(0, 3)} setSelectedProduct={setSelectedProduct} />
      <StatsSection />
      <CategoriesSection categories={categoriesData} setSelectedCategory={setSelectedCategory} scrollToSection={scrollToSection} />
      <ProductsSection
        products={filteredProducts} addToCart={addToCart} toggleWishlist={toggleWishlist}
        wishlist={wishlist} setSelectedProduct={setSelectedProduct} selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory} sortBy={sortBy} setSortBy={setSortBy}
        priceRange={priceRange} setPriceRange={setPriceRange}
      />
      <BestSellersSection products={productsData.filter(p => p.bestseller)} addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} setSelectedProduct={setSelectedProduct} />
      <TestimonialsSection testimonials={testimonialsData} />
      <AboutSection />
      <FAQSection faqs={faqData} />
       <MissionVisionSection/>
      <Footer scrollToSection={scrollToSection} />

      <AnimatePresence>
        {selectedProduct && <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} addToCart={addToCart} toggleWishlist={toggleWishlist} isInWishlist={wishlist.some(i => i.id === selectedProduct.id)} onBackToHome={handleBackToHome} />}
        {showCart && <CartModal cartItems={cartItems} onClose={() => setShowCart(false)} removeFromCart={removeFromCart} updateQuantity={updateQuantity} subtotal={subtotal} tax={tax} shipping={shipping} total={total} setShowCheckout={setShowCheckout} />}
        {showCheckout && <CheckoutModal cartItems={cartItems} onClose={() => setShowCheckout(false)} subtotal={subtotal} tax={tax} shipping={shipping} total={total} checkoutStep={checkoutStep} setCheckoutStep={setCheckoutStep} setOrderPlaced={setOrderPlaced} setCartItems={setCartItems} />}
        {orderPlaced && <OrderSuccessModal onClose={() => { setOrderPlaced(false); setShowCheckout(false); setCheckoutStep(1); }} />}
      </AnimatePresence>

      <motion.div className="fixed top-0 left-0 right-0 h-[2px] z-[10000] origin-left"
        style={{ background: 'linear-gradient(90deg,#A67F30,#D4A857,#E8B4B8,#F4C2C2)', scaleX: scrollYProgress }} />
    </div>
  );
}

// ============================================================
// NAVIGATION - Fully responsive
// ============================================================
function Navigation({ cartCount, wishlistCount, setShowCart, scrollToSection, activeSection, showMobileMenu, setShowMobileMenu, onOpenSearch, onAdminLogin }) {
  const [scrolled, setScrolled] = useState(false);
  const [instantResults, setInstantResults] = useState([]);
  const [showInstant, setShowInstant] = useState(false);
  const [localQuery, setLocalQuery] = useState('');

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    if (!localQuery.trim()) { setInstantResults([]); return; }
    const q = localQuery.toLowerCase();
    const matched = productsData.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q)
    ).slice(0, 5);
    setInstantResults(matched);
  }, [localQuery]);

  return (
    <motion.nav initial={{ y: -80 }} animate={{ y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-[1000] w-full"
      style={{
        padding: scrolled ? '10px 0' : '14px 0',
        background: scrolled ? 'rgba(7,22,45,0.85)' : 'transparent',
        backdropFilter: scrolled ? 'blur(28px) saturate(200%)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(232,180,184,0.15)' : 'none',
        transition: 'all .5s cubic-bezier(.2,.9,.3,1)'
      }}>
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 md:px-6 lg:px-10 flex items-center gap-2 sm:gap-4 lg:gap-6 w-full">
        <motion.div whileHover={{ scale: 1.03 }} onClick={() => scrollToSection('home')} className="cursor-pointer flex-shrink-0 min-w-0">
          <VickyLogo size={34} showText={true} compact={true} />
        </motion.div>

        <div className="hidden xl:flex gap-1">
          {[['home', 'Home'], ['categories', 'Collections'], ['products', 'Boutique'], ['about', 'Heritage'], ['contact', 'Contact']].map(([id, label]) => (
            <motion.button key={id} onClick={() => scrollToSection(id)} whileHover={{ y: -1 }}
              className="bg-transparent border-none cursor-pointer px-3 py-2 relative text-[0.66rem] font-medium tracking-[0.22em] uppercase font-[Inter] transition-all"
              style={{ color: activeSection === id ? '#F5D5D8' : '#E8E8ED' }}>
              {label}
              {activeSection === id && (
                <motion.div layoutId="navUnderline"
                  className="absolute bottom-0 left-[20%] right-[20%] h-px"
                  style={{ background: 'linear-gradient(90deg,transparent,#F4C2C2,transparent)' }} />
              )}
            </motion.button>
          ))}
        </div>

        {/* Search bar - responsive */}
        <div className="hidden md:flex flex-1 max-w-[340px] lg:max-w-[380px] relative min-w-0">
          <div className="relative w-full">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E8B4B8" strokeWidth="1.8" className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-80"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
            <input
              type="text"
              value={localQuery}
              onChange={e => { setLocalQuery(e.target.value); setShowInstant(true); }}
              onFocus={() => setShowInstant(true)}
              onBlur={() => setTimeout(() => setShowInstant(false), 200)}
              placeholder="Search luxury pieces..."
              className="w-full py-2.5 pl-10 pr-14 lg:pr-16 text-[0.78rem] text-white bg-white/[0.03] border border-white/8 rounded-full outline-none font-light tracking-wide transition-all placeholder:text-white/30 focus:border-[#E8B4B8]/50 focus:bg-white/[0.05] focus:shadow-[0_0_0_3px_rgba(232,180,184,0.1)]"
            />
            <div onClick={onOpenSearch} className="absolute right-2.5 lg:right-3 top-1/2 -translate-y-1/2 flex gap-1 cursor-pointer">
              <span className="search-kbd">⌘</span>
              <span className="search-kbd">K</span>
            </div>

            <AnimatePresence>
              {showInstant && instantResults.length > 0 && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="absolute top-full mt-2 left-0 right-0 rounded-lg overflow-hidden z-50"
                  style={{ background: 'linear-gradient(180deg,rgba(18,40,80,0.98),rgba(11,30,61,0.98))', border: '1px solid rgba(232,180,184,0.3)', boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(244,194,194,0.08)', backdropFilter: 'blur(24px)' }}>
                  {instantResults.map(product => (
                    <div key={product.id}
                      onClick={() => { onOpenSearch(); setLocalQuery(''); }}
                      className="flex items-center gap-3 px-3 py-3 cursor-pointer transition-colors hover:bg-[#E8B4B8]/8 border-b border-white/5 last:border-0">
                      <img src={product.image} alt={product.name} className="w-10 h-10 rounded object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[0.8rem] font-medium truncate font-[Playfair_Display] text-white">{product.name}</div>
                        <div className="text-[0.66rem] text-white/50 truncate">{product.category}</div>
                      </div>
                      <div className="text-[0.82rem] font-semibold g-gold font-[Playfair_Display] flex-shrink-0 whitespace-nowrap">${product.price.toLocaleString()}</div>
                    </div>
                  ))}
                  <div onClick={onOpenSearch} className="px-4 py-2.5 text-center text-[0.64rem] font-semibold tracking-[0.2em] uppercase cursor-pointer text-[#F5D5D8] hover:bg-[#E8B4B8]/8 transition-colors">
                    View All Results →
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 ml-auto flex-shrink-0">
          <motion.button onClick={onOpenSearch} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="md:hidden w-9 h-9 rounded-full cursor-pointer flex items-center justify-center text-[#E8E8ED] transition-all flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(232,180,184,0.15)' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
          </motion.button>

          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="relative w-9 h-9 rounded-full cursor-pointer flex items-center justify-center text-[#E8E8ED] transition-all hover:!border-[#F4C2C2] hover:!text-[#F4C2C2] flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(232,180,184,0.15)' }}>
            <HeartIcon size={13} />
            {wishlistCount > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 min-w-[16px] h-[16px] rounded-full bg-[#F4C2C2] text-[#07162D] text-[0.55rem] font-extrabold flex items-center justify-center px-1">
                {wishlistCount}
              </motion.span>
            )}
          </motion.button>

          <motion.button onClick={() => setShowCart(true)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="relative w-9 h-9 rounded-full cursor-pointer flex items-center justify-center text-[#E8E8ED] transition-all hover:!border-[#D4A857] hover:!text-[#F0D082] flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(232,180,184,0.15)' }}>
            <CartIcon size={13} />
            {cartCount > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 min-w-[16px] h-[16px] rounded-full bg-[#D4A857] text-[#07162D] text-[0.55rem] font-extrabold flex items-center justify-center px-1">
                {cartCount}
              </motion.span>
            )}
          </motion.button>

          <motion.button className="btn-admin hidden lg:inline-flex" onClick={onAdminLogin} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Admin
          </motion.button>

          <button onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="xl:hidden w-9 h-9 rounded-full cursor-pointer flex flex-col items-center justify-center gap-1 flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(232,180,184,0.15)' }}>
            {[0, 1, 2].map(i => (
              <motion.div key={i} animate={showMobileMenu ? { rotate: i === 0 ? 45 : i === 2 ? -45 : 0, y: i === 0 ? 5 : i === 2 ? -5 : 0, opacity: i === 1 ? 0 : 1 } : {}}
                className="h-[1.5px] bg-[#F4C2C2] transition-all"
                style={{ width: i === 1 ? '10px' : '15px' }} />
            ))}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showMobileMenu && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="xl:hidden overflow-hidden"
            style={{ background: 'rgba(7,22,45,0.98)', borderTop: '1px solid rgba(232,180,184,0.15)', backdropFilter: 'blur(24px)' }}>
            <div className="px-4 sm:px-6 py-3">
              {[['home', 'Home'], ['categories', 'Collections'], ['products', 'Boutique'], ['about', 'Heritage'], ['contact', 'Contact']].map(([id, label], i) => (
                <motion.div key={id} initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}
                  onClick={() => scrollToSection(id)}
                  className="py-3.5 text-[0.75rem] sm:text-[0.78rem] font-medium tracking-[0.2em] sm:tracking-[0.22em] uppercase cursor-pointer"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', color: activeSection === id ? '#F5D5D8' : '#E8E8ED' }}>
                  {label}
                </motion.div>
              ))}
              <motion.button className="btn-admin mt-3.5 w-full justify-center" onClick={onAdminLogin}>
                Admin Access
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

// ============================================================
// HERO SECTION - Sleek Modern, Independent Text, Slide Transition
// ============================================================
function HeroSection({ scrollToSection, onOpenSearch, onSelectProduct }) {
  const { scrollY } = useScroll();
  const imgY = useTransform(scrollY, [0, 800], [0, 150]);
  const contentY = useTransform(scrollY, [0, 600], [0, -60]);
  const [heroSearch, setHeroSearch] = useState('');
  const [heroSuggestions, setHeroSuggestions] = useState([]);

  // ===== Interchanging background images =====
  const heroImages = [Birthday, Girl];
  const [currentImg, setCurrentImg] = useState(0);
  const [prevImg, setPrevImg] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPrevImg(currentImg);
      setCurrentImg(prev => (prev + 1) % heroImages.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [currentImg]);

  useEffect(() => {
    if (!heroSearch.trim()) { setHeroSuggestions([]); return; }
    const q = heroSearch.toLowerCase();
    setHeroSuggestions(productsData.filter(p =>
      p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    ).slice(0, 4));
  }, [heroSearch]);

  return (
    <section id="home" className="relative min-h-screen flex items-center overflow-hidden pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 md:pb-20 w-full">
      
      {/* ========== BACKGROUND IMAGE LAYER (Completely Isolated) ========== */}
      <div className="absolute inset-0 overflow-hidden" style={{ zIndex: 1 }}>
        <motion.div className="absolute inset-0" style={{ y: imgY }}>
          
          {/* SLIDE TRANSITION: Images slide horizontally from right to left */}
          {heroImages.map((img, i) => {
            const isActive = i === currentImg;
            return (
              <motion.div
                key={i}
                initial={false}
                animate={{
                  x: isActive ? '0%' : '-100%',
                  scale: isActive ? 1 : 1.1,
                }}
                transition={{
                  x: { duration: 1.6, ease: [0.76, 0, 0.24, 1] },
                  scale: { duration: 6, ease: 'linear' },
                }}
                className="absolute inset-0"
                style={{ zIndex: isActive ? 2 : 1 }}
              >
                <img
                  src={img}
                  alt="Luxury Fashion"
                  className="w-full h-full object-cover object-center"
                  style={{ filter: 'brightness(0.92) contrast(1.05) saturate(1.08)' }}
                />
              </motion.div>
            );
          })}

          {/* Static dark gradient overlay for text readability - DOESN'T ANIMATE */}
          <div className="absolute inset-0" style={{
            zIndex: 3,
            background: 'linear-gradient(90deg, rgba(7,22,45,0.85) 0%, rgba(7,22,45,0.55) 45%, rgba(7,22,45,0.15) 75%, rgba(7,22,45,0) 100%)'
          }} />
          <div className="absolute inset-0 lg:hidden" style={{
            zIndex: 3,
            background: 'linear-gradient(180deg, rgba(7,22,45,0.4) 0%, rgba(7,22,45,0.75) 100%)'
          }} />
        </motion.div>
      </div>

      {/* ========== Sparkle Particles ========== */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 5 }}>
        {[...Array(6)].map((_, i) => (
          <motion.div key={i}
            animate={{ opacity: [0, 1, 0], scale: [0, 1, 0], rotate: [0, 180, 360] }}
            transition={{ duration: 5, repeat: Infinity, delay: i * 0.5, ease: 'easeInOut' }}
            className="absolute text-[0.7rem]"
            style={{
              top: `${15 + Math.random() * 70}%`,
              left: `${5 + Math.random() * 90}%`,
              color: i % 2 === 0 ? '#F0D082' : '#F4C2C2',
              textShadow: '0 0 10px currentColor',
            }}>
            ✦
          </motion.div>
        ))}
      </div>

      {/* ========== Slide Progress Indicator ========== */}
      <div className="absolute top-1/2 right-4 sm:right-6 -translate-y-1/2 hidden md:flex flex-col gap-3" style={{ zIndex: 20 }}>
        {heroImages.map((_, i) => (
          <button
            key={i}
            onClick={() => { setPrevImg(currentImg); setCurrentImg(i); }}
            className="relative cursor-pointer transition-all duration-500"
            style={{
              width: 2,
              height: currentImg === i ? 42 : 20,
              background: currentImg === i ? 'linear-gradient(180deg,#F0D082,#E8B4B8)' : 'rgba(255,255,255,0.4)',
              border: 'none',
              borderRadius: 2,
              boxShadow: currentImg === i ? '0 0 14px rgba(240,208,130,0.7)' : 'none',
            }}
          />
        ))}
      </div>

      {/* ========== STATIC CONTENT (NEVER FADES/BLURS DURING IMAGE CHANGE) ========== */}
      <motion.div
        className="relative w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12"
        style={{ zIndex: 15, y: contentY }}
      >
        <div className="max-w-[720px]">
          
          {/* Top Badge */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex items-center gap-3 sm:gap-4 mb-5 sm:mb-6 md:mb-8 flex-wrap"
          >
            <div className="w-10 sm:w-12 md:w-14 h-px bg-gradient-to-r from-transparent to-[#E8B4B8]" />
            <span
              className="text-[0.55rem] sm:text-[0.6rem] md:text-[0.65rem] tracking-[0.3em] sm:tracking-[0.35em] text-[#F4C2C2] uppercase font-semibold"
              style={{ textShadow: '0 2px 12px rgba(0,0,0,0.9)' }}
            >
              Vicky_Luxe_Jewel · Since 2024
            </span>
          </motion.div>

          {/* Main Heading */}
          <div className="mb-5 sm:mb-6 md:mb-8">
            <motion.div className="overflow-hidden">
              <motion.h1
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="font-[Playfair_Display] font-normal leading-[0.95] tracking-[-0.02em] text-white"
                style={{
                  fontSize: 'clamp(2.5rem, 8vw, 6rem)',
                  textShadow: '0 4px 30px rgba(0,0,0,0.7), 0 2px 10px rgba(0,0,0,0.5)',
                }}
              >
                Elevate
              </motion.h1>
            </motion.div>
            <motion.div className="overflow-hidden">
              <motion.h1
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="font-[Playfair_Display] font-normal leading-[0.95] tracking-[-0.02em]"
                style={{
                  fontSize: 'clamp(2.5rem, 8vw, 6rem)',
                  textShadow: '0 4px 30px rgba(0,0,0,0.7), 0 2px 10px rgba(0,0,0,0.5)',
                }}
              >
                <span className="text-white">Your </span>
                <em className="g-mix italic font-semibold">Elegance</em>
              </motion.h1>
            </motion.div>
            <motion.div className="overflow-hidden">
              <motion.h1
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="font-[Playfair_Display] font-normal leading-[0.95] tracking-[-0.02em]"
                style={{
                  fontSize: 'clamp(2.5rem, 8vw, 6rem)',
                  textShadow: '0 4px 30px rgba(0,0,0,0.7), 0 2px 10px rgba(0,0,0,0.5)',
                }}
              >
                <em className="g-pink italic font-semibold">In Every Detail</em>
              </motion.h1>
            </motion.div>
          </div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="font-[Cormorant_Garamond] text-[1rem] sm:text-[1.1rem] md:text-[1.25rem] lg:text-[1.35rem] text-white leading-[1.6] sm:leading-[1.7] max-w-[560px] mb-6 sm:mb-8 md:mb-10 font-light italic"
            style={{ textShadow: '0 2px 15px rgba(0,0,0,0.9), 0 1px 5px rgba(0,0,0,0.8)' }}
          >
            Meticulously crafted by master artisans, adorned with the world's finest gems — for those who understand{' '}
            <span className="text-[#F4C2C2] not-italic font-normal">true luxury lives in every detail</span>.
          </motion.p>

          {/* Search Bar - NAVY BACKGROUND */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.0 }}
            className="relative max-w-[540px] mb-6 sm:mb-8 md:mb-10"
          >
            <div className="relative">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E8B4B8" strokeWidth="1.8" className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                type="text"
                value={heroSearch}
                onChange={e => setHeroSearch(e.target.value)}
                placeholder="Discover your signature piece..."
                onKeyDown={e => e.key === 'Enter' && onOpenSearch()}
                className="w-full py-3.5 sm:py-4 md:py-[18px] pl-12 pr-24 sm:pr-28 md:pr-32 text-[0.88rem] sm:text-[0.92rem] md:text-[0.98rem] text-white rounded-full outline-none font-medium tracking-wide transition-all placeholder:text-white/60 placeholder:italic placeholder:font-light focus:shadow-[0_0_0_3px_rgba(232,180,184,0.3),0_20px_60px_rgba(0,0,0,0.5)]"
                style={{
                  background: 'linear-gradient(135deg, rgba(7,22,45,0.92), rgba(11,30,61,0.95))',
                  border: '1.5px solid rgba(232,180,184,0.45)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
                }}
              />
              <motion.button
                onClick={onOpenSearch}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 rounded-full font-bold text-[0.62rem] sm:text-[0.68rem] md:text-[0.72rem] tracking-[0.15em] uppercase cursor-pointer border-none whitespace-nowrap"
                style={{
                  background: 'linear-gradient(135deg,#F0D082,#E8B4B8)',
                  color: '#07162D',
                  boxShadow: '0 6px 24px rgba(240,208,130,0.5)',
                }}
              >
                Search
              </motion.button>
            </div>

            <AnimatePresence>
              {heroSuggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute top-full mt-3 left-0 right-0 rounded-2xl overflow-hidden z-50"
                  style={{
                    background: 'linear-gradient(180deg,rgba(18,40,80,0.98),rgba(11,30,61,0.98))',
                    border: '1px solid rgba(232,180,184,0.35)',
                    boxShadow: '0 30px 80px rgba(0,0,0,0.7)',
                    backdropFilter: 'blur(24px)',
                  }}
                >
                  {heroSuggestions.map(product => (
                    <div
                      key={product.id}
                      onClick={() => { onSelectProduct(product); setHeroSearch(''); }}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-[#E8B4B8]/10 border-b border-white/5 last:border-0"
                    >
                      <img src={product.image} alt={product.name} className="w-10 h-10 sm:w-11 sm:h-11 rounded object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[0.85rem] sm:text-[0.9rem] font-medium truncate font-[Playfair_Display] text-white">{product.name}</div>
                        <div className="text-[0.68rem] sm:text-[0.72rem] text-white/50 truncate">{product.category}</div>
                      </div>
                      <div className="text-[0.85rem] sm:text-[0.92rem] font-semibold g-gold font-[Playfair_Display] flex-shrink-0 whitespace-nowrap">${product.price.toLocaleString()}</div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.1 }}
            className="flex gap-3 sm:gap-4 flex-wrap mb-8 sm:mb-10 md:mb-14"
          >
            <motion.button
              onClick={() => scrollToSection('products')}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-bold text-[0.68rem] sm:text-[0.72rem] md:text-[0.78rem] tracking-[0.15em] uppercase cursor-pointer border-none"
              style={{
                background: 'linear-gradient(135deg,#F0D082,#E8B4B8)',
                color: '#07162D',
                boxShadow: '0 10px 30px rgba(240,208,130,0.4)',
              }}
            >
              Shop Collection <ArrowRight size={12} />
            </motion.button>
            <motion.button
              onClick={() => scrollToSection('categories')}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-bold text-[0.68rem] sm:text-[0.72rem] md:text-[0.78rem] tracking-[0.15em] uppercase cursor-pointer text-white"
              style={{
                background: 'rgba(7,22,45,0.7)',
                border: '1.5px solid rgba(232,180,184,0.5)',
                backdropFilter: 'blur(16px)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
              }}
            >
              Explore Heritage
            </motion.button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="flex gap-6 sm:gap-10 md:gap-14 flex-wrap"
            style={{ textShadow: '0 2px 15px rgba(0,0,0,0.9)' }}
          >
            {[['50K+', 'Clients'], ['150+', 'Boutiques'], ['1+', 'Year']].map(([val, lbl], i) => (
              <div key={i}>
                <div className="font-[Playfair_Display] g-gold text-[1.4rem] sm:text-[1.6rem] md:text-[1.9rem] lg:text-[2.1rem] font-semibold leading-none mb-1.5">{val}</div>
                <div className="text-[0.52rem] sm:text-[0.58rem] md:text-[0.62rem] tracking-[0.24em] sm:tracking-[0.28em] text-[#F4C2C2] uppercase font-semibold">{lbl}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        onClick={() => scrollToSection('categories')}
        className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 sm:gap-3 cursor-pointer"
        style={{ zIndex: 20 }}
      >
        <span
          className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.6rem] tracking-[0.4em] sm:tracking-[0.5em] text-white uppercase font-[Inter] font-medium"
          style={{ textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}
        >
          Discover
        </span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-px h-8 sm:h-10 md:h-12"
          style={{ background: 'linear-gradient(180deg,#F0D082,transparent)' }}
        />
      </motion.div>
    </section>
  );
}

// ============================================================
// BRAND STRIP
// ============================================================
function BrandStrip() {
  return (
    <section className="relative py-8 sm:py-12 md:py-16 overflow-hidden z-[2] w-full" style={{ background: 'linear-gradient(180deg,transparent,rgba(244,194,194,0.02),transparent)' }}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="text-center mb-6 sm:mb-8 md:mb-10">
          <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.6rem] tracking-[0.3em] sm:tracking-[0.4em] text-[#F4C2C2] uppercase font-light mb-2">As Featured In</div>
          <div className="w-14 sm:w-16 h-px mx-auto bg-gradient-to-r from-transparent via-[#E8B4B8]/50 to-transparent" />
        </div>
        <div className="marquee-track opacity-40">
          {[...Array(2)].flatMap((_, ri) =>
            ['VOGUE', "HARPER'S BAZAAR", 'ELLE', 'FORBES', 'GQ', 'ROBB REPORT', 'W Magazine', 'Town & Country'].map((brand, i) => (
              <div key={`${ri}-${i}`} className="flex items-center gap-8 sm:gap-12 md:gap-16 flex-shrink-0">
                <span className="font-[Playfair_Display] text-[0.95rem] sm:text-[1.1rem] md:text-[1.3rem] lg:text-[1.4rem] font-light tracking-[0.25em] sm:tracking-[0.3em] text-white/75 whitespace-nowrap italic">{brand}</span>
                <span className="text-[#F4C2C2]/40 text-[0.6rem] sm:text-[0.7rem]">◆</span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// FEATURED SHOWCASE - fully responsive bento
// ============================================================
function FeaturedShowcase({ products, setSelectedProduct }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-100px' });

  return (
    <section ref={ref} className="py-12 sm:py-16 md:py-24 lg:py-32 relative z-[2] w-full">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }} transition={{ duration: 0.9 }}
          className="flex flex-col md:flex-row md:items-end md:justify-between mb-8 sm:mb-10 md:mb-14 gap-4 sm:gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3 sm:mb-4">
              <div className="w-6 sm:w-8 h-px bg-[#E8B4B8]" />
              <span className="text-[0.55rem] sm:text-[0.58rem] md:text-[0.62rem] tracking-[0.28em] sm:tracking-[0.32em] md:tracking-[0.35em] text-[#F4C2C2] uppercase font-medium">The Collection</span>
            </div>
            <h2 className="font-[Playfair_Display] font-normal leading-[1.05] max-w-[600px]" style={{ fontSize: 'clamp(1.6rem, 5vw, 4rem)' }}>
              Objects of <em className="g-mix italic font-semibold">Desire</em>
            </h2>
          </div>
          <p className="font-[Cormorant_Garamond] italic text-[#E8E8ED]/70 max-w-[380px] text-[0.92rem] sm:text-[1rem] md:text-[1.05rem] leading-relaxed">
            Discover our most coveted pieces — each one a masterwork of design, artistry, and precious materials.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }} transition={{ duration: 0.8, delay: 0.1 }}
            whileHover={{ y: -8 }}
            className="md:col-span-2 md:row-span-2 relative overflow-hidden rounded-md cursor-pointer group"
            style={{ minHeight: 300, border: '1px solid rgba(232,180,184,0.2)' }}
            onClick={() => setSelectedProduct(products[0])}>
            <img src={products[0]?.image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,transparent 30%,rgba(7,22,45,0.5) 60%,rgba(7,22,45,0.98) 100%)' }} />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'radial-gradient(circle at center,rgba(244,194,194,0.18),transparent 70%)' }} />

            <div className="absolute top-3 sm:top-4 md:top-6 left-3 sm:left-4 md:left-6 flex flex-col gap-1.5 sm:gap-2">
              <span className="pill pill-rose text-[0.55rem] sm:text-[0.6rem]">✦ Featured</span>
              {products[0]?.bestseller && <span className="pill pill-gold text-[0.55rem] sm:text-[0.6rem]">★ Bestseller</span>}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8 lg:p-10">
              <div className="text-[0.55rem] sm:text-[0.58rem] md:text-[0.62rem] tracking-[0.24em] sm:tracking-[0.28em] text-[#F4C2C2] uppercase font-medium mb-2 sm:mb-3">{products[0]?.category}</div>
              <h3 className="font-[Playfair_Display] font-medium leading-tight mb-2 sm:mb-3 text-white" style={{ fontSize: 'clamp(1.3rem, 4vw, 2.4rem)' }}>{products[0]?.name}</h3>
              <p className="font-[Cormorant_Garamond] italic text-[#E8E8ED]/70 text-[0.88rem] sm:text-[0.95rem] md:text-[1.05rem] mb-3 sm:mb-4 md:mb-5 max-w-[420px] leading-relaxed">{products[0]?.description}</p>
              <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                <div className="g-gold font-[Playfair_Display] font-semibold" style={{ fontSize: 'clamp(1.2rem, 3vw, 1.75rem)' }}>${products[0]?.price.toLocaleString()}</div>
                <motion.div whileHover={{ x: 6 }} className="flex items-center gap-2 text-[#F5D5D8] font-medium text-[0.65rem] sm:text-[0.7rem] md:text-[0.75rem] tracking-[0.2em] uppercase">
                  Discover <ArrowRight size={12} />
                </motion.div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }} transition={{ duration: 0.8, delay: 0.2 }}
            whileHover={{ y: -8 }}
            className="relative overflow-hidden rounded-md cursor-pointer group"
            style={{ minHeight: 260, border: '1px solid rgba(244,194,194,0.2)' }}
            onClick={() => setSelectedProduct(products[1])}>
            <img src={products[1]?.image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,transparent 40%,rgba(7,22,45,0.95) 100%)' }} />
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 md:p-6">
              <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.2em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase font-medium mb-2">{products[1]?.category}</div>
              <h3 className="font-[Playfair_Display] text-[1.1rem] sm:text-[1.2rem] md:text-[1.3rem] font-medium mb-2 text-white">{products[1]?.name}</h3>
              <div className="g-gold font-[Playfair_Display] text-[1rem] sm:text-[1.1rem] md:text-[1.2rem] font-semibold">${products[1]?.price.toLocaleString()}</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }} transition={{ duration: 0.8, delay: 0.3 }}
            whileHover={{ y: -8 }}
            className="relative overflow-hidden rounded-md cursor-pointer group"
            style={{ minHeight: 260, border: '1px solid rgba(244,194,194,0.2)' }}
            onClick={() => setSelectedProduct(products[2])}>
            <img src={products[2]?.image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,transparent 40%,rgba(7,22,45,0.95) 100%)' }} />
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 md:p-6">
              <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.2em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase font-medium mb-2">{products[2]?.category}</div>
              <h3 className="font-[Playfair_Display] text-[1.1rem] sm:text-[1.2rem] md:text-[1.3rem] font-medium mb-2 text-white">{products[2]?.name}</h3>
              <div className="g-rose font-[Playfair_Display] text-[1rem] sm:text-[1.1rem] md:text-[1.2rem] font-semibold">${products[2]?.price.toLocaleString()}</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// STATS - responsive grid
// ============================================================
function StatsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-100px' });
  const stats = [
    { label: 'Cherished Clients', value: 50000, suffix: '+', icon: '✦' },
    { label: 'Pieces Crafted', value: 120000, suffix: '+', icon: '◈' },
    { label: 'Countries Served', value: 1, suffix: '+', icon: '◉' },
    { label: 'Positive Reviews', value: 98, suffix: '%', icon: '★' },
    { label: 'Years of Excellence', value: 1, suffix: '+', icon: '◆' },
  ];
  return (
    <section ref={ref} className="py-12 sm:py-16 md:py-24 relative z-[2] w-full" style={{ background: 'linear-gradient(180deg,transparent,rgba(244,194,194,0.03),transparent)' }}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 md:gap-4 lg:gap-6">
        {stats.map((s, i) => (
          <motion.div key={i} className="lux-card p-4 sm:p-5 md:p-6 lg:p-8 text-center relative overflow-hidden group"
            initial={{ opacity: 0, y: 32 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }} transition={{ duration: 0.7, delay: i * 0.1 }} whileHover={{ scale: 1.04, y: -4 }}>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'radial-gradient(circle at center,rgba(244,194,194,0.1),transparent 70%)' }} />
            <div className="relative">
              <div className="text-[1rem] sm:text-[1.2rem] md:text-[1.4rem] text-[#F4C2C2] mb-2 sm:mb-3 md:mb-4 opacity-80">{s.icon}</div>
              <div className="font-[Playfair_Display] g-gold font-semibold leading-none mb-1.5 sm:mb-2" style={{ fontSize: 'clamp(1.4rem, 4vw, 2.6rem)' }}>
                <Counter target={s.value} inView={inView} />{s.suffix}
              </div>
              <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.6rem] lg:text-[0.62rem] tracking-[0.2em] sm:tracking-[0.22em] text-[#F4C2C2] uppercase font-medium leading-tight">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Counter({ target, inView }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) { setCount(0); return; }
    let start = 0;
    const step = target / (2000 / 16);
    const t = setInterval(() => { start += step; if (start >= target) { setCount(target); clearInterval(t); } else setCount(Math.floor(start)); }, 16);
    return () => clearInterval(t);
  }, [target, inView]);
  return <>{count.toLocaleString()}</>;
}

// ============================================================
// CATEGORIES - fully responsive grid
// ============================================================
function CategoriesSection({ categories, setSelectedCategory, scrollToSection }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-100px' });
  return (
    <section id="categories" ref={ref} className="py-12 sm:py-16 md:py-24 lg:py-32 relative z-[2] w-full">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <SectionHeader eyebrow="Curated Collections" title="Discover Our" highlight="Signature Categories" sub="Explore our handpicked luxury collections" inView={inView} />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4 lg:gap-5">
          {categories.map((cat, i) => (
            <motion.div key={i} className="lux-card relative cursor-pointer overflow-hidden group"
              style={{ height: 200, minHeight: 200 }}
              initial={{ opacity: 0, y: 32 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }} transition={{ duration: 0.7, delay: i * 0.07 }}
              whileHover={{ y: -8 }}
              onClick={() => { setSelectedCategory(cat.name); scrollToSection('products'); }}>
              <img src={cat.image} alt={cat.name} className="w-full h-full object-cover transition-transform duration-[900ms] group-hover:scale-110" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(7,22,45,0) 20%,rgba(7,22,45,0.95) 100%)' }} />
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'linear-gradient(180deg,rgba(212,168,87,0.1),transparent 40%,rgba(244,194,194,0.2))' }} />

              <div className="absolute top-2 sm:top-3 right-2 sm:right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10">
                <div className="w-7 sm:w-8 h-7 sm:h-8 rounded-full flex items-center justify-center text-[#F5D5D8]" style={{ background: 'rgba(244,194,194,0.2)', backdropFilter: 'blur(10px)', border: '1px solid rgba(244,194,194,0.35)' }}>
                  <ArrowRight size={11} />
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 md:p-5">
                <div className="text-lg sm:text-xl md:text-2xl mb-1 sm:mb-2 text-[#F4C2C2] transition-transform duration-500 group-hover:scale-110 origin-left">{cat.icon}</div>
                <div className="font-[Playfair_Display] text-[0.88rem] sm:text-[0.95rem] md:text-[1.1rem] font-medium mb-1 text-white leading-tight">{cat.name}</div>
                <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.6rem] text-[#F4C2C2] tracking-[0.2em] sm:tracking-[0.22em] uppercase font-semibold flex items-center gap-1.5 sm:gap-2">
                  Explore <span className="w-2 sm:w-3 h-px bg-[#F4C2C2] transition-all group-hover:w-5 sm:group-hover:w-6" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// PRODUCTS SECTION - fully responsive
// ============================================================
function ProductsSection({ products, addToCart, toggleWishlist, wishlist, setSelectedProduct, selectedCategory, setSelectedCategory, sortBy, setSortBy, priceRange, setPriceRange }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-100px' });
  return (
    <section id="products" ref={ref} className="py-12 sm:py-16 md:py-24 lg:py-32 relative z-[2] w-full" style={{ background: 'rgba(11,30,61,0.3)' }}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <SectionHeader eyebrow="The Boutique" title="Handpicked" highlight="Luxury Collection" sub="Masterpieces crafted for the discerning collector" inView={inView} />
        <motion.div initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }} transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:flex-wrap items-stretch sm:items-end mb-8 sm:mb-10 md:mb-14 p-3 sm:p-4 md:p-6 rounded-md"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(232,180,184,0.15)', backdropFilter: 'blur(20px)' }}>
          <div className="flex flex-col gap-2 w-full sm:w-auto">
            <label className="text-[0.52rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.2em] sm:tracking-[0.22em] text-[#F4C2C2] uppercase font-semibold">Category</label>
            <select className="lux-input cursor-pointer w-full sm:w-[180px] md:w-[190px]" value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
              <option value="All">All Pieces</option>
              {categoriesData.map((c, i) => <option key={i} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2 w-full sm:w-auto">
            <label className="text-[0.52rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.2em] sm:tracking-[0.22em] text-[#F4C2C2] uppercase font-semibold">Sort By</label>
            <select className="lux-input cursor-pointer w-full sm:w-[180px] md:w-[190px]" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
          <div className="flex flex-col gap-2 flex-1 w-full sm:min-w-[200px]">
            <label className="text-[0.52rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.2em] sm:tracking-[0.22em] text-[#F4C2C2] uppercase font-semibold">
              Price: ${priceRange[0].toLocaleString()} — ${priceRange[1].toLocaleString()}
            </label>
            <input type="range" min={0} max={25000} value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], +e.target.value])}
              className="w-full cursor-pointer" style={{ accentColor: '#E8B4B8' }} />
          </div>
          <div className="pill pill-rose self-start sm:self-end">{products.length} pieces</div>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
          <AnimatePresence>
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} addToCart={addToCart} toggleWishlist={toggleWishlist} isInWishlist={wishlist.some(w => w.id === p.id)} setSelectedProduct={setSelectedProduct} inView={inView} />)}
          </AnimatePresence>
        </div>
        {products.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12 sm:py-16 md:py-24 text-white/28">
            <div className="text-3xl sm:text-4xl md:text-5xl mb-3 sm:mb-4 text-[#F4C2C2]">◈</div>
            <p className="font-[Playfair_Display] text-[0.98rem] sm:text-[1.1rem] md:text-[1.2rem] italic">No pieces match your selection</p>
          </motion.div>
        )}
      </div>
    </section>
  );
}

// ============================================================
// PRODUCT CARD - fully responsive
// ============================================================
function ProductCard({ product, index, addToCart, toggleWishlist, isInWishlist, setSelectedProduct, inView }) {
  const [imgIdx, setImgIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(mouseY, [-100, 100], [4, -4]);
  const rotateY = useTransform(mouseX, [-100, 100], [-4, 4]);

  const handleMouseMove = (e) => {
    if (!cardRef.current || window.innerWidth < 1024) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setImgIdx(0);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      className="lux-card cursor-pointer overflow-hidden" layout
      initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }} exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.6, delay: index * 0.06 }}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d', transformPerspective: 1000 }}
      onMouseMove={handleMouseMove}
      onHoverStart={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}>
      <div className="relative overflow-hidden" style={{ height: 240 }}
        onMouseEnter={() => setImgIdx(1)}
        onClick={() => setSelectedProduct(product)}>
        <motion.img src={product.images[imgIdx] || product.image} alt={product.name}
          animate={{ scale: hovered ? 1.1 : 1 }} transition={{ duration: 0.7 }}
          className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,transparent 60%,rgba(7,22,45,0.7))' }} />
        <div className="absolute inset-0 flex items-center justify-center transition-opacity duration-300"
          style={{ background: 'rgba(7,22,45,0.5)', opacity: hovered ? 1 : 0 }}>
          <motion.span animate={{ y: hovered ? 0 : 12, opacity: hovered ? 1 : 0 }} transition={{ duration: 0.3 }}
            className="pill pill-rose text-[0.6rem] sm:text-[0.65rem] px-4 sm:px-5 py-1.5 sm:py-2">✦ Quick View</motion.span>
        </div>
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex flex-col gap-1 sm:gap-1.5 z-10">
          {product.bestseller && <span className="pill pill-gold text-[0.5rem] sm:text-[0.55rem]">★ Best</span>}
          {product.discount > 0 && <span className="pill pill-rose text-[0.5rem] sm:text-[0.55rem]">−{product.discount}%</span>}
        </div>
        <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.85 }} onClick={e => { e.stopPropagation(); toggleWishlist(product); }}
          className="absolute top-2 sm:top-3 right-2 sm:right-3 w-7 sm:w-8 md:w-9 h-7 sm:h-8 md:h-9 rounded-full cursor-pointer flex items-center justify-center z-10"
          style={{
            border: '1px solid rgba(255,255,255,0.15)',
            background: 'rgba(7,22,45,0.7)',
            backdropFilter: 'blur(10px)',
            color: isInWishlist ? '#F4C2C2' : 'rgba(255,255,255,0.7)'
          }}>
          <HeartIcon filled={isInWishlist} size={11} />
        </motion.button>
        {product.stock <= 7 && (
          <div className="absolute bottom-0 left-0 right-0 px-2 sm:px-3 py-1 sm:py-1.5 md:py-2 text-[0.5rem] sm:text-[0.55rem] md:text-[0.6rem] tracking-[0.12em] sm:tracking-[0.15em] text-[#F4C2C2] text-center font-semibold uppercase z-10"
            style={{ background: 'rgba(232,180,184,0.15)', backdropFilter: 'blur(10px)' }}>
            Only {product.stock} left
          </div>
        )}
      </div>
      <div className="p-3 sm:p-4 md:p-5">
        <div className="text-[0.48rem] sm:text-[0.52rem] md:text-[0.55rem] tracking-[0.2em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase font-semibold mb-1.5 sm:mb-2 truncate">{product.category}</div>
        <div className="font-[Playfair_Display] text-[0.92rem] sm:text-[1rem] md:text-[1.1rem] font-medium mb-1.5 sm:mb-2 leading-tight text-white line-clamp-2">{product.name}</div>
        <div className="flex items-center gap-0.5 mb-2 sm:mb-3">
          {[...Array(5)].map((_, i) => (
            <svg key={i} width="9" height="9" viewBox="0 0 24 24" fill={i < Math.floor(product.rating) ? '#D4A857' : 'rgba(212,168,87,0.2)'}>
              <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
            </svg>
          ))}
          <span className="text-[0.58rem] sm:text-[0.62rem] md:text-[0.65rem] text-white/30 ml-1">({product.reviews})</span>
        </div>
        <div className="flex items-baseline gap-1.5 sm:gap-2 mb-3 sm:mb-4 flex-wrap">
          <span className="font-[Playfair_Display] g-gold text-[1.2rem] sm:text-[1.35rem] md:text-[1.5rem] font-semibold">${product.price.toLocaleString()}</span>
          {product.originalPrice && <span className="text-[0.68rem] sm:text-[0.72rem] md:text-[0.8rem] text-white/30 line-through">${product.originalPrice.toLocaleString()}</span>}
        </div>
        <motion.button className="btn-primary w-full" style={{ padding: '10px', fontSize: '0.62rem' }}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          onClick={e => { e.stopPropagation(); addToCart(product); }}>
          <CartIcon size={10} /> Add to Cart
        </motion.button>
      </div>
    </motion.div>
  );
}

// ============================================================
// BEST SELLERS - responsive
// ============================================================
function BestSellersSection({ products, addToCart, toggleWishlist, wishlist, setSelectedProduct }) {
  const [idx, setIdx] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-100px' });
  useEffect(() => {
    const t = setInterval(() => setIdx(p => (p + 1) % products.length), 4500);
    return () => clearInterval(t);
  }, [products.length]);
  return (
    <section ref={ref} className="py-12 sm:py-16 md:py-24 lg:py-32 relative z-[2] w-full" style={{ background: 'rgba(11,30,61,0.3)' }}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-8 sm:mb-10 md:mb-14 gap-4">
          <SectionHeader eyebrow="Most Coveted" title="Bestselling" highlight="Signatures" sub="" inView={inView} noCenter />
          <div className="flex gap-1.5 sm:gap-2">
            {products.map((_, i) => (
              <motion.button key={i} onClick={() => setIdx(i)}
                className="border-none cursor-pointer transition-all"
                style={{ height: 3, borderRadius: 2, width: i === idx ? 28 : 8, background: i === idx ? 'linear-gradient(90deg,#D4A857,#E8B4B8,#F4C2C2)' : 'rgba(232,180,184,0.2)' }} />
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={idx} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
            {products.slice(idx, idx + 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} addToCart={addToCart} toggleWishlist={toggleWishlist} isInWishlist={wishlist.some(w => w.id === p.id)} setSelectedProduct={setSelectedProduct} inView={inView} />)}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

// ============================================================
// TESTIMONIALS - responsive
// ============================================================
function TestimonialsSection({ testimonials }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-100px' });
  return (
    <section ref={ref} className="py-12 sm:py-16 md:py-24 lg:py-32 relative z-[2] w-full">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <SectionHeader eyebrow="Client Voices" title="What Our" highlight="Clients Say" sub="Trusted by luxury connoisseurs worldwide" inView={inView} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={t.id} className="lux-card p-5 sm:p-6 md:p-7 lg:p-8"
              initial={{ opacity: 0, y: 32 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }} transition={{ duration: 0.7, delay: i * 0.1 }} whileHover={{ y: -8 }}>
              <div className="font-[Playfair_Display] italic text-[3rem] sm:text-[3.5rem] leading-[0.6] mb-3 sm:mb-4" style={{ color: 'rgba(232,180,184,0.25)' }}>"</div>
              <div className="flex gap-0.5 mb-3">
                {[...Array(t.rating)].map((_, j) => (
                  <svg key={j} width="10" height="10" viewBox="0 0 24 24" fill="#D4A857">
                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                  </svg>
                ))}
              </div>
              <p className="font-[Cormorant_Garamond] leading-[1.7] sm:leading-[1.8] text-[#E8E8ED] mb-4 sm:mb-5 italic text-[0.92rem] sm:text-[0.98rem] md:text-[1.05rem]">"{t.text}"</p>
              <div className="flex items-center gap-3 pt-3 sm:pt-4" style={{ borderTop: '1px solid rgba(232,180,184,0.15)' }}>
                <img src={t.image} alt={t.name} className="w-9 sm:w-10 md:w-11 h-9 sm:h-10 md:h-11 rounded-full object-cover flex-shrink-0" style={{ border: '2px solid #E8B4B8' }} />
                <div className="min-w-0">
                  <div className="font-[Playfair_Display] text-[0.85rem] sm:text-[0.88rem] md:text-[0.95rem] font-medium text-white truncate">{t.name}</div>
                  <div className="text-[0.52rem] sm:text-[0.55rem] md:text-[0.6rem] text-[#F4C2C2] tracking-[0.16em] sm:tracking-[0.18em] uppercase font-semibold truncate">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
function AboutSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-100px' });
  return (
    <section id="about" ref={ref} className="py-12 sm:py-16 md:py-24 lg:py-32 relative z-[2] w-full" style={{ background: 'rgba(11,30,61,0.3)' }}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-20 items-center">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -40 }} transition={{ duration: 0.9 }} className="relative order-2 lg:order-1">
          <div className="absolute z-0 hidden sm:block" style={{ top: -15, left: -15, right: 15, bottom: 15, borderRadius: 6, border: '1px solid rgba(244,194,194,0.2)' }} />
          <div className="relative z-[1] overflow-hidden w-full" style={{ borderRadius: 6, height: 'clamp(300px, 50vw, 450px)', border: '1px solid rgba(232,180,184,0.2)' }}>
            <img src="https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800" alt="About" className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg,rgba(244,194,194,0.15),transparent)' }} />
          </div>
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute z-[2] hidden sm:block"
            style={{ bottom: 20, right: -15, background: 'linear-gradient(180deg,#122850,#0B1E3D)', border: '1px solid #E8B4B8', borderRadius: 4, padding: '16px 20px', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}>
            <div className="font-[Playfair_Display] g-mix text-[1.7rem] sm:text-[1.9rem] md:text-[2.2rem] font-semibold leading-none">1+</div>
            <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.2em] text-[#F4C2C2] uppercase mt-1.5 sm:mt-2 font-semibold">Years of Excellence</div>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 40 }} animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }} transition={{ duration: 0.9, delay: 0.2 }} className="order-1 lg:order-2">
          <span className="pill pill-rose mb-4 sm:mb-5 inline-flex">Our Heritage</span>
          <h2 className="font-[Playfair_Display] font-normal leading-[1.1] mb-4 sm:mb-5" style={{ fontSize: 'clamp(1.6rem, 4.5vw, 3.4rem)' }}>
            Crafting <em className="italic text-[#F4C2C2]">Elegance</em><br />
            <em className="g-mix italic font-semibold">Since 2024</em>
          </h2>
          <div className="divider-lux justify-start mb-5 sm:mb-7">
            <div className="line right max-w-[50px] sm:max-w-[60px]" />
            <div className="diamond" />
            <div className="line right max-w-[50px] sm:max-w-[60px]" />
          </div>

          {/* Established Info */}
          <p className="font-[Cormorant_Garamond] leading-[1.8] sm:leading-[1.9] text-[#F4C2C2] mb-5 sm:mb-6 text-[0.9rem] sm:text-[0.95rem] md:text-[1rem]">
            <span className="font-semibold not-italic text-white">Established:</span> 29th November 2024 &nbsp;|&nbsp;
            <span className="font-semibold not-italic text-white">Official Sales From:</span> 1st December 2024
          </p>

          {/* Mission Statement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ delay: 0.35 }}
            className="mb-4 sm:mb-5 p-4 sm:p-5 rounded"
            style={{ background: 'rgba(232,180,184,0.07)', border: '1px solid rgba(232,180,184,0.18)' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[#F4C2C2] text-[0.75rem] tracking-[0.2em] uppercase font-semibold font-[Playfair_Display]">✦ Mission</span>
            </div>
            <p className="font-[Cormorant_Garamond] text-[0.8rem] sm:text-[0.85rem] text-[#F4C2C2]/80 italic leading-[1.7] mb-2">
              "And that ye study to be quiet, and to do your own business, and to work with your own hands, as we commanded you;" —{' '}
              <span className="not-italic font-semibold text-[#F4C2C2]">1 Thessalonians 4:11</span>
            </p>
            <p className="font-[Cormorant_Garamond] text-[0.88rem] sm:text-[0.93rem] md:text-[0.98rem] text-[#E8E8ED] italic leading-[1.8]">
              To design and deliver high-quality, unisex jewelry that blends elegance, durability, and individuality — helping every customer feel bold, seen, and luxuriously authentic in their own skin!!!
            </p>
          </motion.div>

          {/* Vision Statement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ delay: 0.45 }}
            className="mb-4 sm:mb-5 p-4 sm:p-5 rounded"
            style={{ background: 'rgba(232,180,184,0.07)', border: '1px solid rgba(232,180,184,0.18)' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[#F4C2C2] text-[0.75rem] tracking-[0.2em] uppercase font-semibold font-[Playfair_Display]">◈ Vision</span>
            </div>
            <p className="font-[Cormorant_Garamond] text-[0.8rem] sm:text-[0.85rem] text-[#F4C2C2]/80 italic leading-[1.7] mb-2">
              "And let the beauty of the LORD our God be upon us: and establish thou the work of our hands upon us; yea, the work of our hands establish thou it." —{' '}
              <span className="not-italic font-semibold text-[#F4C2C2]">Psalms 90:17</span>
            </p>
            <p className="font-[Cormorant_Garamond] text-[0.88rem] sm:text-[0.93rem] md:text-[0.98rem] text-[#E8E8ED] italic leading-[1.8]">
              To inspire self-expression and confidence through exquisite jewelry — crafted for kings, queens, and everyone born to stand out!!!
            </p>
          </motion.div>

          {/* Motto */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ delay: 0.55 }}
            className="mb-6 sm:mb-8 text-center py-3 sm:py-4 px-4 rounded"
            style={{ background: 'linear-gradient(135deg,rgba(244,194,194,0.1),rgba(232,180,184,0.05))', border: '1px solid rgba(232,180,184,0.25)' }}
          >
            <div className="text-[0.7rem] tracking-[0.25em] uppercase text-[#F4C2C2]/70 font-semibold mb-1 font-[Playfair_Display]">★ Our Motto</div>
            <div className="font-[Playfair_Display] g-mix text-[1.1rem] sm:text-[1.2rem] md:text-[1.35rem] font-semibold italic leading-[1.4]">
              Elevate Your Style,<br />Elevate Your Time
            </div>
            <div className="font-[Cormorant_Garamond] text-[0.82rem] sm:text-[0.87rem] text-[#F4C2C2]/75 italic mt-1 tracking-[0.1em]">
              Elegance in every detail
            </div>
          </motion.div>

          {/* Feature Icons — unchanged */}
          <div className="flex flex-col gap-3 sm:gap-4 md:gap-5">
            {[['✦', '100% Authentic', 'Certified authenticity on every piece'], ['◈', 'Lifetime Warranty', 'Comprehensive coverage on all pieces'], ['★', 'Master Craftsmanship', 'Handcrafted by expert artisans']].map(([icon, title, desc], i) => (
              <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }} transition={{ delay: 0.4 + i * 0.12 }}
                className="flex gap-3 sm:gap-4 items-start">
                <div className="w-10 sm:w-11 md:w-12 h-10 sm:h-11 md:h-12 rounded-full flex items-center justify-center flex-shrink-0 text-[#F5D5D8]"
                  style={{ background: 'linear-gradient(135deg,rgba(232,180,184,0.2),rgba(244,194,194,0.15))', border: '1px solid #E8B4B8', fontSize: '0.95rem' }}>{icon}</div>
                <div className="min-w-0">
                  <div className="font-[Playfair_Display] text-[0.95rem] sm:text-[1rem] md:text-[1.05rem] font-medium mb-1 text-white">{title}</div>
                  <div className="font-[Cormorant_Garamond] text-[0.85rem] sm:text-[0.9rem] md:text-[0.95rem] text-white/60 italic">{desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ============================================================
// FAQ - fully responsive
// ============================================================
function FAQSection({ faqs }) {
  const [open, setOpen] = useState(null);
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-100px' });
  return (
    <section ref={ref} className="py-12 sm:py-16 md:py-24 lg:py-32 relative z-[2] w-full">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-12">
        <SectionHeader eyebrow="Help Center" title="Frequently Asked" highlight="Questions" sub="" inView={inView} />
        {faqs.map((faq, i) => (
          <motion.div key={i} className="lux-card mb-2.5 sm:mb-3 overflow-hidden"
            initial={{ opacity: 0, y: 18 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }} transition={{ duration: 0.5, delay: i * 0.07 }}>
            <button onClick={() => setOpen(open === i ? null : i)}
              className="w-full bg-none border-none cursor-pointer flex justify-between items-start sm:items-center font-[Playfair_Display] text-left gap-3 sm:gap-4"
              style={{ padding: '16px 18px sm:20px 22px', color: open === i ? '#F5D5D8' : 'white', fontSize: '0.88rem', fontWeight: 500 }}>
              <span className="text-[0.88rem] sm:text-[0.95rem] leading-snug">{faq.question}</span>
              <motion.span animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.3 }}
                className="text-[#F4C2C2] flex-shrink-0 leading-none text-[1.3rem] sm:text-[1.5rem] mt-0.5 sm:mt-0">+</motion.span>
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }} className="overflow-hidden">
                  <p className="font-[Cormorant_Garamond] leading-[1.7] sm:leading-[1.8] text-[#E8E8ED] italic text-[0.88rem] sm:text-[0.95rem]"
                    style={{ padding: '14px 18px 18px sm:16px 22px 20px', borderTop: '1px solid rgba(232,180,184,0.15)' }}>{faq.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// ============================================================
// MISSION & VISION SECTION
// ============================================================
function MissionVisionSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-100px' });

  return (
    <section ref={ref} className="relative py-14 sm:py-20 md:py-28 lg:py-36 z-[2] w-full overflow-hidden">
      {/* Ambient Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[10%] left-[15%] w-[300px] sm:w-[400px] md:w-[500px] h-[300px] sm:h-[400px] md:h-[500px] rounded-full blur-[80px] sm:blur-[100px]"
          style={{ background: 'radial-gradient(circle, rgba(212,168,87,0.08) 0%, transparent 65%)' }} />
        <div className="absolute bottom-[10%] right-[15%] w-[300px] sm:w-[400px] md:w-[500px] h-[300px] sm:h-[400px] md:h-[500px] rounded-full blur-[80px] sm:blur-[100px]"
          style={{ background: 'radial-gradient(circle, rgba(244,194,194,0.08) 0%, transparent 65%)' }} />
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10">

        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10 sm:mb-14 md:mb-18 lg:mb-20">
          <span className="pill pill-rose mb-3 sm:mb-4 md:mb-5 inline-flex">✦ Our Purpose</span>
          <h2 className="font-[Playfair_Display] font-normal leading-[1.1] mb-4 sm:mb-5"
            style={{ fontSize: 'clamp(1.7rem, 5vw, 3.8rem)' }}>
            Guided by <em className="g-mix italic font-semibold">Faith & Craft</em>
          </h2>
          <div className="divider-lux">
            <div className="line" />
            <div className="diamond" />
            <div className="line right" />
          </div>
        </motion.div>

        {/* Mission + Vision Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 md:gap-8 lg:gap-10">

          {/* ─── MISSION CARD ─── */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -40 }}
            transition={{ duration: 0.9, delay: 0.15 }}
            whileHover={{ y: -6 }}
            className="lux-card p-6 sm:p-8 md:p-10 lg:p-12 relative overflow-hidden group">

            {/* Hover glow */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at top left, rgba(212,168,87,0.1), transparent 60%)' }} />

            {/* Bible Verse */}
            <div className="relative mb-6 sm:mb-8 pl-5 sm:pl-7"
              style={{ borderLeft: '2px solid rgba(212,168,87,0.35)' }}>
              <p className="font-[Cormorant_Garamond] italic text-[0.9rem] sm:text-[1rem] md:text-[1.08rem] text-[#F5D5D8]/90 leading-[1.7] sm:leading-[1.8] mb-2">
                "She is more precious than rubies; nothing you desire can compare with her."
              </p>
              <span className="text-[0.52rem] sm:text-[0.56rem] md:text-[0.6rem] tracking-[0.26em] sm:tracking-[0.3em] text-[#D4A857] uppercase font-semibold">
                — Proverbs 3:15
              </span>
            </div>

            {/* Icon */}
            <motion.div
              animate={{ rotate: [0, 4, -4, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mb-5 sm:mb-6"
              style={{
                background: 'linear-gradient(135deg, rgba(212,168,87,0.18), rgba(240,208,130,0.1))',
                border: '1px solid rgba(212,168,87,0.4)'
              }}>
              <span className="text-[1.2rem] sm:text-[1.4rem] text-[#F0D082]">✦</span>
            </motion.div>

            {/* Title */}
            <h3 className="font-[Playfair_Display] font-semibold mb-4 sm:mb-5 leading-tight"
              style={{ fontSize: 'clamp(1.3rem, 3.5vw, 1.9rem)' }}>
              <span className="text-white">Our </span>
              <span className="g-gold">Mission</span>
            </h3>

            {/* Body */}
            <p className="font-[Cormorant_Garamond] text-[0.9rem] sm:text-[0.98rem] md:text-[1.08rem] text-[#E8E8ED]/85 leading-[1.75] sm:leading-[1.85] italic mb-6 sm:mb-7">
              The mission is to design and deliver high quality unisex jewellery that blends elegance, durability and individuality — helping every customer feel <span className="text-[#F0D082] not-italic font-normal">bold</span>, <span className="text-[#F0D082] not-italic font-normal">seen</span>, and <span className="text-[#F0D082] not-italic font-normal">luxuriously authentic</span> in their own skin.
            </p>

            {/* Bottom accent */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-7 sm:w-9 h-px bg-gradient-to-r from-[#D4A857] to-transparent" />
              <span className="text-[0.48rem] sm:text-[0.52rem] tracking-[0.3em] sm:tracking-[0.35em] text-[#F0D082]/70 uppercase font-semibold">
                Elevate Your Style
              </span>
            </div>
          </motion.div>

          {/* ─── VISION CARD ─── */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }}
            transition={{ duration: 0.9, delay: 0.3 }}
            whileHover={{ y: -6 }}
            className="lux-card p-6 sm:p-8 md:p-10 lg:p-12 relative overflow-hidden group">

            {/* Hover glow */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at top right, rgba(244,194,194,0.1), transparent 60%)' }} />

            {/* Bible Verse */}
            <div className="relative mb-6 sm:mb-8 pl-5 sm:pl-7"
              style={{ borderLeft: '2px solid rgba(232,180,184,0.35)' }}>
              <p className="font-[Cormorant_Garamond] italic text-[0.9rem] sm:text-[1rem] md:text-[1.08rem] text-[#F5D5D8]/90 leading-[1.7] sm:leading-[1.8] mb-2">
                "But you are a chosen people, a royal priesthood, a holy nation, God's special possession, that you may declare the praises of Him who called you out of darkness."
              </p>
              <span className="text-[0.52rem] sm:text-[0.56rem] md:text-[0.6rem] tracking-[0.26em] sm:tracking-[0.3em] text-[#E8B4B8] uppercase font-semibold">
                — 1 Peter 2:9
              </span>
            </div>

            {/* Icon */}
            <motion.div
              animate={{ rotate: [0, -4, 4, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mb-5 sm:mb-6"
              style={{
                background: 'linear-gradient(135deg, rgba(232,180,184,0.18), rgba(244,194,194,0.1))',
                border: '1px solid rgba(232,180,184,0.4)'
              }}>
              <span className="text-[1.2rem] sm:text-[1.4rem] text-[#F4C2C2]">◈</span>
            </motion.div>

            {/* Title */}
            <h3 className="font-[Playfair_Display] font-semibold mb-4 sm:mb-5 leading-tight"
              style={{ fontSize: 'clamp(1.3rem, 3.5vw, 1.9rem)' }}>
              <span className="text-white">Our </span>
              <span className="g-rose">Vision</span>
            </h3>

            {/* Body */}
            <p className="font-[Cormorant_Garamond] text-[0.9rem] sm:text-[0.98rem] md:text-[1.08rem] text-[#E8E8ED]/85 leading-[1.75] sm:leading-[1.85] italic mb-6 sm:mb-7">
              To inspire self-expression and confidence through exquisite jewellery crafted for <span className="text-[#F4C2C2] not-italic font-normal">kings</span>, <span className="text-[#F4C2C2] not-italic font-normal">queens</span>, and everyone <span className="text-[#F4C2C2] not-italic font-normal">born to stand out</span>.
            </p>

            {/* Bottom accent */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-7 sm:w-9 h-px bg-gradient-to-r from-[#E8B4B8] to-transparent" />
              <span className="text-[0.48rem] sm:text-[0.52rem] tracking-[0.3em] sm:tracking-[0.35em] text-[#F4C2C2]/70 uppercase font-semibold">
                Elevate Your Time
              </span>
            </div>
          </motion.div>
        </div>

        {/* ─── MOTTO ─── */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
          transition={{ duration: 0.9, delay: 0.55 }}
          className="mt-10 sm:mt-14 md:mt-16 lg:mt-20 text-center">

          <div className="inline-block relative">
            {/* Soft glow behind */}
            <div className="absolute inset-0 blur-2xl opacity-30 pointer-events-none rounded-lg"
              style={{ background: 'linear-gradient(90deg, rgba(212,168,87,0.4), rgba(232,180,184,0.4), rgba(244,194,194,0.4))' }} />

            <div className="relative lux-card px-6 sm:px-10 md:px-14 lg:px-18 py-6 sm:py-7 md:py-9 lg:py-10">
              <div className="text-[0.48rem] sm:text-[0.52rem] md:text-[0.56rem] tracking-[0.35em] sm:tracking-[0.4em] text-[#F4C2C2] uppercase font-semibold mb-3 sm:mb-4">
                Our Motto
              </div>

              <div className="font-[Playfair_Display] font-semibold leading-[1.3] sm:leading-[1.4]"
                style={{ fontSize: 'clamp(1rem, 3vw, 1.7rem)' }}>
                <span className="g-gold">Elevate Your Style</span>
                <span className="text-white/40 mx-2 sm:mx-3">·</span>
                <span className="g-rose">Elevate Your Time</span>
              </div>

              <div className="font-[Playfair_Display] italic font-semibold mt-2 sm:mt-3 g-mix"
                style={{ fontSize: 'clamp(1.2rem, 4vw, 2.2rem)' }}>
                Elegant in Every Detail
              </div>

              {/* Decorative dots */}
              <div className="flex items-center justify-center gap-2 mt-4 sm:mt-5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#D4A857]/50" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#E8B4B8]/50" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#F4C2C2]/50" />
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}

// ============================================================
// FOOTER - fully responsive
// ============================================================
function Footer({ scrollToSection }) {
  return (
    <footer id="contact" className="w-full" style={{ background: 'linear-gradient(180deg,#07162D,#050d1e)', borderTop: '1px solid rgba(232,180,184,0.2)', padding: '48px 0 24px' }}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 md:gap-12 mb-10 sm:mb-12">
          <div>
            <div className="mb-4 sm:mb-5"><VickyLogo size={38} showText={true} /></div>
            <p className="font-[Cormorant_Garamond] leading-[1.75] sm:leading-[1.85] text-[#E8E8ED] mb-5 sm:mb-6 italic text-[0.88rem] sm:text-[0.92rem] md:text-[0.95rem]">
              Curating timeless elegance since November 2024. Experience the finest in handcrafted jewellery and luxury timepieces.
            </p>
            <div className="flex gap-2 sm:gap-2.5">
              {['f', 'i', 't', 'y'].map((icon, i) => (
                <motion.a key={i} href="#" whileHover={{ scale: 1.15, y: -3 }}
                  className="w-8 sm:w-9 h-8 sm:h-9 rounded-full flex items-center justify-center text-[#F5D5D8] text-[0.65rem] sm:text-[0.7rem] font-bold no-underline uppercase transition-all"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(232,180,184,0.25)' }}>
                  {icon}
                </motion.a>
              ))}
            </div>
          </div>
          {[
            { title: 'Boutique', items: [['home', 'Home'], ['categories', 'Collections'], ['products', 'Shop All'], ['about', 'Our Heritage']] },
            { title: 'Client Care', items: [['#', 'Shipping'], ['#', 'Returns'], ['#', 'Warranty'], ['#', 'Authentication']] },
          ].map((col, ci) => (
            <div key={ci}>
              <div className="text-[0.55rem] sm:text-[0.58rem] md:text-[0.6rem] tracking-[0.22em] sm:tracking-[0.25em] text-[#F4C2C2] uppercase font-semibold mb-4 sm:mb-5">{col.title}</div>
              <div className="flex flex-col gap-2 sm:gap-2.5 md:gap-3">
                {col.items.map(([href, label], i) => (
                  <span key={i} onClick={() => href !== '#' && scrollToSection(href)}
                    className="font-[Cormorant_Garamond] italic cursor-pointer flex items-center gap-2 transition-colors duration-300 hover:text-[#F5D5D8]"
                    style={{ fontSize: '0.88rem', color: '#E8E8ED' }}>
                    <span className="text-[#E8B4B8] text-[0.5rem] sm:text-[0.55rem]">◆</span>{label}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div>
            <div className="text-[0.55rem] sm:text-[0.58rem] md:text-[0.6rem] tracking-[0.22em] sm:tracking-[0.25em] text-[#F4C2C2] uppercase font-semibold mb-4 sm:mb-5">We Do</div>
            {[['📍', 'Delivery WorldWide'], ['📞', '+2348148815954'], ['✉', 'Aghwotuoghenemudiakevwevictory@gmail.com'], ['🕐', '24 Hours Delivery']].map(([icon, text], i) => (
              <div key={i} className="flex gap-2.5 sm:gap-3 items-start mb-2.5 sm:mb-3">
                <span className="text-[0.82rem] sm:text-[0.85rem] flex-shrink-0">{icon}</span>
                <span className="font-[Cormorant_Garamond] leading-[1.4] sm:leading-[1.5] italic min-w-0 break-words" style={{ fontSize: '0.85rem', color: '#E8E8ED' }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="divider-lux mb-4 sm:mb-5">
          <div className="line" />
          <div className="diamond" />
          <div className="line right" />
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-between items-center text-center sm:text-left">
          <p className="text-[0.65rem] sm:text-[0.68rem] md:text-[0.72rem] text-white/50 tracking-[0.08em]">© 2024 VICKY'S_LUXE_JEWEL · All rights reserved.</p>
          <div className="flex gap-3 sm:gap-4 md:gap-6">
            {['Privacy', 'Terms', 'Cookies'].map((link, i) => (
              <a key={i} href="#" className="text-[0.65rem] sm:text-[0.68rem] md:text-[0.72rem] no-underline tracking-[0.08em] transition-colors duration-300 hover:text-[#F5D5D8]"
                style={{ color: 'rgba(255,255,255,0.5)' }}>
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ============================================================
// PRODUCT MODAL - fully responsive
// ============================================================
function ProductModal({ product, onClose, addToCart, toggleWishlist, isInWishlist, onBackToHome }) {
  const [selImg, setSelImg] = useState(0);
  const [qty, setQty] = useState(1);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[4000] flex items-center justify-center overflow-y-auto p-3 sm:p-4 md:p-6"
      style={{ background: 'rgba(7,22,45,0.95)', backdropFilter: 'blur(14px)' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.88, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.88, opacity: 0 }}
        transition={{ type: 'spring', damping: 24 }}
        className="w-full overflow-y-auto"
        style={{ background: 'linear-gradient(180deg,#122850,#0B1E3D)', border: '1px solid rgba(232,180,184,0.25)', borderRadius: 6, maxWidth: 1000, maxHeight: '95vh', boxShadow: '0 50px 120px rgba(0,0,0,0.8)' }}
        onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center gap-2 sm:gap-3 p-3 sm:p-4 md:p-5" style={{ borderBottom: '1px solid rgba(232,180,184,0.15)' }}>
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <motion.button
              onClick={onBackToHome}
              whileHover={{ scale: 1.05, x: -3 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-full cursor-pointer transition-all flex-shrink-0"
              style={{
                background: 'linear-gradient(135deg,rgba(232,180,184,0.12),rgba(244,194,194,0.08))',
                border: '1px solid rgba(232,180,184,0.35)',
                color: '#F5D5D8'
              }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="sm:w-3 sm:h-3">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              <span className="text-[0.55rem] sm:text-[0.6rem] md:text-[0.66rem] tracking-[0.16em] sm:tracking-[0.18em] uppercase font-semibold hidden sm:inline">Back to Home</span>
              <span className="text-[0.55rem] tracking-[0.16em] uppercase font-semibold sm:hidden">Home</span>
            </motion.button>

            <div className="flex-1 min-w-0">
              <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.22em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase truncate" style={{ marginBottom: 3 }}>{product.category}</div>
              <h2 className="font-[Playfair_Display] font-medium text-[0.95rem] sm:text-[1.15rem] md:text-[1.35rem] truncate">{product.name}</h2>
            </div>
          </div>
          <motion.button onClick={onClose} whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}
            className="w-8 sm:w-9 md:w-10 h-8 sm:h-9 md:h-10 rounded-full cursor-pointer flex items-center justify-center text-[#E8E8ED] flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="sm:w-[14px] sm:h-[14px]"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </motion.button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="p-4 sm:p-5 md:p-6 md:pr-3 lg:pr-4">
            <div className="overflow-hidden mb-3 w-full" style={{ borderRadius: 4, height: 'clamp(220px, 50vw, 380px)', border: '1px solid rgba(232,180,184,0.2)' }}>
              <AnimatePresence mode="wait">
                <motion.img key={selImg} src={product.images[selImg]} alt={product.name}
                  initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
                  className="w-full h-full object-cover" />
              </AnimatePresence>
            </div>
            <div className="flex gap-1.5 sm:gap-2">
              {product.images.map((img, i) => (
                <motion.button key={i} onClick={() => setSelImg(i)} whileHover={{ scale: 1.05 }}
                  className="w-12 sm:w-14 md:w-16 h-12 sm:h-14 md:h-16 overflow-hidden cursor-pointer p-0 bg-none flex-shrink-0"
                  style={{ borderRadius: 4, border: `2px solid ${selImg === i ? '#E8B4B8' : 'rgba(255,255,255,0.08)'}`, transition: 'border .3s' }}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </motion.button>
              ))}
            </div>
          </div>
          <div className="p-4 sm:p-5 md:p-6 md:pl-3 lg:pl-4 overflow-y-auto md:border-l md:border-[rgba(232,180,184,0.15)]" style={{ maxHeight: 'min(60vh, 700px)' }}>
            <div className="flex items-center gap-1 mb-3 sm:mb-4 flex-wrap">
              {[...Array(5)].map((_, i) => (
                <svg key={i} width="11" height="11" viewBox="0 0 24 24" fill={i < Math.floor(product.rating) ? '#D4A857' : 'rgba(212,168,87,0.15)'}>
                  <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                </svg>
              ))}
              <span className="text-white/50 ml-1.5 italic text-[0.68rem] sm:text-[0.72rem] md:text-[0.75rem]">{product.rating} · {product.reviews} reviews</span>
            </div>
            <div className="flex items-baseline gap-2 sm:gap-3 mb-3 sm:mb-4 flex-wrap">
              <span className="font-[Playfair_Display] g-gold font-semibold" style={{ fontSize: 'clamp(1.6rem, 5vw, 2.2rem)' }}>${product.price.toLocaleString()}</span>
              {product.originalPrice && <>
                <span className="text-white/30 line-through text-[0.85rem] sm:text-[0.9rem] md:text-[1rem]">${product.originalPrice.toLocaleString()}</span>
                <span className="pill pill-rose text-[0.5rem] sm:text-[0.55rem]">Save {product.discount}%</span>
              </>}
            </div>
            <p className="font-[Cormorant_Garamond] leading-[1.7] sm:leading-[1.8] text-[#E8E8ED] mb-4 sm:mb-5 italic text-[0.9rem] sm:text-[0.95rem] md:text-[0.98rem]">{product.description}</p>
            <div className="mb-4 sm:mb-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(232,180,184,0.15)', borderRadius: 4, padding: '12px 14px sm:14px 18px' }}>
              <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.22em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase font-semibold mb-2.5 sm:mb-3">Specifications</div>
              {[['Brand', product.brand], ['Material', product.material], product.goldPurity && ['Gold Purity', product.goldPurity], product.weight && ['Weight', product.weight], product.movement && ['Movement', product.movement], product.waterResistant && ['Water Resistant', product.waterResistant], ['Stock', `${product.stock} available`]].filter(Boolean).map((spec, i) => (
                <div key={i} className="flex justify-between gap-2 text-[0.72rem] sm:text-[0.78rem] md:text-[0.82rem]" style={{ padding: '6px 0 sm:7px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span className="text-white/50 flex-shrink-0">{spec[0]}</span>
                  <span className="font-medium text-white text-right break-all">{spec[1]}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 sm:gap-2.5 mb-2 sm:mb-2.5 flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-3 sm:gap-3.5 flex-shrink-0" style={{ padding: '0 12px sm:14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(232,180,184,0.2)', borderRadius: 2, height: 42 }}>
                <motion.button onClick={() => setQty(Math.max(1, qty - 1))} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.85 }}
                  className="bg-none border-none text-[#F5D5D8] cursor-pointer w-5 h-5 flex items-center justify-center" style={{ fontSize: '1rem', lineHeight: 1 }}>−</motion.button>
                <span className="font-semibold text-center" style={{ minWidth: 20, fontSize: '0.85rem' }}>{qty}</span>
                <motion.button onClick={() => setQty(Math.min(product.stock, qty + 1))} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.85 }}
                  className="bg-none border-none text-[#F5D5D8] cursor-pointer w-5 h-5 flex items-center justify-center" style={{ fontSize: '1rem', lineHeight: 1 }}>+</motion.button>
              </div>
              <motion.button className="btn-primary flex-1 min-w-0" style={{ padding: '10px', fontSize: '0.6rem' }}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={() => { for (let i = 0; i < qty; i++) addToCart(product); onClose(); }}>
                <CartIcon size={10} /> Add to Cart
              </motion.button>
            </div>
            <motion.button className="btn-ghost w-full mb-2 sm:mb-2.5" style={{ fontSize: '0.6rem' }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => toggleWishlist(product)}>
              <HeartIcon filled={isInWishlist} size={10} /> {isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            </motion.button>

            <motion.button
              onClick={onBackToHome}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-sm cursor-pointer transition-all"
              style={{
                background: 'transparent',
                border: '1px solid rgba(244,194,194,0.2)',
                color: 'rgba(244,194,194,0.7)',
                fontSize: '0.55rem',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                fontWeight: 500,
                fontFamily: 'Inter'
              }}>
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              Continue Browsing
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// CART MODAL - fully responsive
// ============================================================
function CartModal({ cartItems, onClose, removeFromCart, updateQuantity, subtotal, tax, shipping, total, setShowCheckout }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[3000] flex justify-end"
      style={{ background: 'rgba(7,22,45,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}>
      <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.4 }}
        className="w-full h-screen flex flex-col"
        style={{ maxWidth: 460, background: 'linear-gradient(180deg,#0B1E3D,#07162D)', borderLeft: '1px solid rgba(232,180,184,0.2)' }}
        onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center sticky top-0 z-10"
          style={{ padding: '18px 18px 14px sm:22px 22px 18px', borderBottom: '1px solid rgba(232,180,184,0.15)', background: '#0B1E3D' }}>
          <div className="min-w-0 pl-5">
            <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.22em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase mb-1">Your Selection</div>
            <h2 className="font-[Playfair_Display] font-medium text-[1.1rem] sm:text-[1.2rem] md:text-[1.3rem]">Cart <span className="text-white/50 font-normal text-[0.85rem] sm:text-[0.9rem]">({cartItems.length})</span></h2>
          </div>
          <motion.button onClick={onClose} whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}
            className="w-8 sm:w-9 h-8 sm:h-9 mr-4 sm:mr-5 rounded-full cursor-pointer flex items-center justify-center text-[#E8E8ED] flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="sm:w-3 sm:h-3"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </motion.button>
        </div>
        <div className="flex-1 overflow-y-auto" style={{ padding: '14px 18px sm:16px 22px' }}>
          {cartItems.length === 0 ? (
            <div className="text-center py-14 sm:py-16 md:py-20">
              <div className="text-3xl sm:text-4xl mb-3 sm:mb-4 text-[#F4C2C2] opacity-40">◈</div>
              <p className="font-[Playfair_Display] text-[#E8E8ED] mb-5 sm:mb-6 italic text-[0.92rem] sm:text-[0.95rem] md:text-[1rem]">Your cart awaits luxury</p>
              <button className="btn-primary" onClick={onClose}>Continue Shopping</button>
            </div>
          ) : (
            <AnimatePresence>
              {cartItems.map(item => (
                <motion.div key={item.id} layout initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}
                  className="flex gap-2.5 sm:gap-3 items-center" style={{ padding: '12px 0 sm:14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="w-14 sm:w-16 h-14 sm:h-16 overflow-hidden flex-shrink-0" style={{ borderRadius: 4, border: '1px solid rgba(232,180,184,0.2)' }}>
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[0.48rem] sm:text-[0.5rem] md:text-[0.55rem] text-[#F4C2C2] tracking-[0.16em] sm:tracking-[0.18em] uppercase mb-0.5 truncate">{item.category}</div>
                    <div className="font-[Playfair_Display] font-medium truncate mb-0.5 text-[0.8rem] sm:text-[0.85rem] md:text-[0.9rem]">{item.name}</div>
                    <div className="g-gold font-semibold text-[0.88rem] sm:text-[0.95rem]" style={{ fontFamily: 'Playfair Display' }}>${(item.price * item.quantity).toLocaleString()}</div>
                  </div>
                  <div className="flex flex-col items-center gap-1 sm:gap-1.5 flex-shrink-0">
                    <div className="flex items-center gap-1.5 sm:gap-2" style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 2, padding: '3px 6px sm:4px 8px', border: '1px solid rgba(232,180,184,0.2)' }}>
                      <button onClick={() => updateQuantity(item.id, -1)} className="bg-none border-none text-[#F5D5D8] cursor-pointer w-3.5 sm:w-4 h-3.5 sm:h-4 flex items-center justify-center text-[0.85rem] sm:text-[0.95rem]">−</button>
                      <span className="font-semibold text-center" style={{ minWidth: 10, fontSize: '0.75rem' }}>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="bg-none border-none text-[#F5D5D8] cursor-pointer w-3.5 sm:w-4 h-3.5 sm:h-4 flex items-center justify-center text-[0.85rem] sm:text-[0.95rem]">+</button>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="bg-none border-none cursor-pointer tracking-[0.12em] sm:tracking-[0.14em] uppercase font-medium" style={{ color: 'rgba(255,180,193,0.6)', fontSize: '0.5rem' }}>Remove</button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
        {cartItems.length > 0 && (
          <div style={{ padding: '16px 18px 18px sm:18px 22px 22px', borderTop: '1px solid rgba(232,180,184,0.15)', background: '#0B1E3D' }}>
            <div className="mb-3 sm:mb-3.5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(232,180,184,0.15)', borderRadius: 4, padding: '12px 14px sm:14px 16px' }}>
              {[['Subtotal', `$${subtotal.toLocaleString()}`], ['Tax (10%)', `$${tax.toFixed(2)}`], ['Shipping', shipping === 0 ? '✦ FREE' : `$${shipping}`]].map(([l, v], i) => (
                <div key={i} className="flex justify-between mb-1.5 sm:mb-2 text-[0.75rem] sm:text-[0.8rem]" style={{ color: '#E8E8ED' }}>
                  <span>{l}</span><span style={l === 'Shipping' && shipping === 0 ? { color: '#F5D5D8' } : {}}>{v}</span>
                </div>
              ))}
              <div className="flex justify-between mt-1" style={{ paddingTop: 10, borderTop: '1px solid rgba(232,180,184,0.2)' }}>
                <span className="font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[0.65rem] sm:text-[0.7rem]">Total</span>
                <span className="font-[Playfair_Display] g-gold font-semibold text-[1.3rem] sm:text-[1.4rem]">${total.toFixed(2)}</span>
              </div>
            </div>
            {subtotal > 10000 && <div className="text-center text-[#F5D5D8] tracking-[0.12em] sm:tracking-[0.14em] mb-2 sm:mb-2.5 italic text-[0.58rem] sm:text-[0.62rem]">✦ Complimentary shipping unlocked</div>}
            <motion.button className="btn-primary w-full" style={{ justifyContent: 'center', padding: '13px', fontSize: '0.65rem' }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => { setShowCheckout(true); onClose(); }}>
              Secure Checkout <ArrowRight size={11} />
            </motion.button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// FIELD INPUT - defined OUTSIDE CheckoutModal to prevent remount on every keystroke
// ============================================================
const FI = ({ label, name, type = 'text', placeholder, required: req, value, onChange }) => (
  <div className="mb-3 sm:mb-3.5">
    <label className="block text-[0.5rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.18em] sm:tracking-[0.2em] text-[#F4C2C2] uppercase font-semibold mb-1.5">
      {label}{req && <span className="text-[#F5D5D8]"> *</span>}
    </label>
    <input
      className="lux-input"
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={req}
    />
  </div>
);

// ============================================================
// CHECKOUT MODAL - fully responsive
// ============================================================
function CheckoutModal({ cartItems, onClose, subtotal, tax, shipping, total, checkoutStep, setCheckoutStep, setOrderPlaced, setCartItems }) {
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', address: '', country: '',
    state: '', city: '', zipCode: '', cardNumber: '', cardName: '',
    expiryDate: '', cvv: '', paymentMethod: 'card'
  });
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = e => {
    e.preventDefault();
    if (checkoutStep < 3) setCheckoutStep(checkoutStep + 1);
    else { setOrderPlaced(true); setCartItems([]); }
  };
  const steps = ['Contact', 'Shipping', 'Payment'];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[3000] flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto"
      style={{ background: 'rgba(7,22,45,0.95)', backdropFilter: 'blur(14px)' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        className="w-full overflow-y-auto"
        style={{ background: 'linear-gradient(180deg,#122850,#0B1E3D)', border: '1px solid rgba(232,180,184,0.25)', borderRadius: 6, maxWidth: 900, maxHeight: '95vh', boxShadow: '0 50px 120px rgba(0,0,0,0.8)' }}
        onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 sm:p-5 md:p-6" style={{ borderBottom: '1px solid rgba(232,180,184,0.15)' }}>
          <div className="min-w-0">
            <div className="text-[0.5rem] sm:text-[0.55rem] md:text-[0.58rem] tracking-[0.22em] sm:tracking-[0.24em] text-[#F4C2C2] uppercase mb-1">Secure Purchase</div>
            <h2 className="font-[Playfair_Display] font-medium text-[1.1rem] sm:text-[1.2rem] md:text-[1.4rem]">Checkout</h2>
          </div>
          <motion.button onClick={onClose} whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}
            className="w-8 sm:w-9 md:w-10 h-8 sm:h-9 md:h-10 rounded-full cursor-pointer flex items-center justify-center text-[#E8E8ED] flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="sm:w-[14px] sm:h-[14px]">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </motion.button>
        </div>

        <div className="flex items-center overflow-x-auto no-scrollbar p-4 sm:p-5 md:p-6" style={{ borderBottom: '1px solid rgba(232,180,184,0.15)' }}>
          {steps.map((step, i) => (
            <React.Fragment key={step}>
              <div className="flex items-center gap-2 flex-shrink-0">
                <motion.div animate={{ scale: checkoutStep === i + 1 ? [1, 1.1, 1] : 1 }}
                  className="w-7 sm:w-8 md:w-9 h-7 sm:h-8 md:h-9 rounded-full flex items-center justify-center font-bold text-[0.7rem] sm:text-[0.75rem] md:text-[0.8rem]"
                  style={{
                    background: checkoutStep >= i + 1 ? 'linear-gradient(135deg,#F0D082,#E8B4B8)' : 'rgba(255,255,255,0.04)',
                    color: checkoutStep >= i + 1 ? '#07162D' : 'rgba(255,255,255,0.5)',
                    border: checkoutStep < i + 1 ? '1px solid rgba(255,255,255,0.1)' : 'none'
                  }}>
                  {checkoutStep > i + 1 ? '✓' : i + 1}
                </motion.div>
                <span className="font-semibold tracking-[0.12em] sm:tracking-[0.14em] uppercase text-[0.6rem] sm:text-[0.65rem] md:text-[0.7rem] hidden sm:inline"
                  style={{ color: checkoutStep >= i + 1 ? '#F5D5D8' : 'rgba(255,255,255,0.5)' }}>{step}</span>
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 h-px mx-2 sm:mx-3"
                  style={{ minWidth: 15, background: checkoutStep > i + 1 ? '#E8B4B8' : 'rgba(255,255,255,0.08)', transition: 'background .4s' }} />
              )}
            </React.Fragment>
          ))}
        </div>

        <form onSubmit={submit}>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_300px]">
            <div className="p-4 sm:p-5 md:p-6">
              <AnimatePresence mode="wait">
                {checkoutStep === 1 && (
                  <motion.div key="s1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                    <div className="text-[0.62rem] sm:text-[0.68rem] md:text-[0.7rem] tracking-[0.18em] sm:tracking-[0.2em] text-[#F4C2C2] uppercase font-semibold mb-4 sm:mb-5">Contact Information</div>
                    <FI label="Full Name" name="fullName" value={form.fullName} onChange={update} required />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                      <FI label="Email" name="email" type="email" value={form.email} onChange={update} required />
                      <FI label="Phone" name="phone" type="tel" value={form.phone} onChange={update} required />
                    </div>
                  </motion.div>
                )}
                {checkoutStep === 2 && (
                  <motion.div key="s2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                    <div className="text-[0.62rem] sm:text-[0.68rem] md:text-[0.7rem] tracking-[0.18em] sm:tracking-[0.2em] text-[#F4C2C2] uppercase font-semibold mb-4 sm:mb-5">Shipping Address</div>
                    <FI label="Street Address" name="address" value={form.address} onChange={update} required />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                      <FI label="Country" name="country" value={form.country} onChange={update} required />
                      <FI label="State" name="state" value={form.state} onChange={update} required />
                      <FI label="City" name="city" value={form.city} onChange={update} required />
                      <FI label="ZIP Code" name="zipCode" value={form.zipCode} onChange={update} required />
                    </div>
                  </motion.div>
                )}
                {checkoutStep === 3 && (
                  <motion.div key="s3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                    <div className="text-[0.62rem] sm:text-[0.68rem] md:text-[0.7rem] tracking-[0.18em] sm:tracking-[0.2em] text-[#F4C2C2] uppercase font-semibold mb-4 sm:mb-5">Payment Method</div>
                    <div className="flex flex-col gap-2 mb-4 sm:mb-5">
                      {[['card', '💳 Credit / Debit Card'], ['bank', '🏦 Bank Transfer'], ['mobile', '📱 Mobile Payment']].map(([val, lbl]) => (
                        <label key={val} className="flex items-center gap-3 cursor-pointer transition-all"
                          style={{
                            padding: '12px 14px', borderRadius: 4,
                            background: form.paymentMethod === val ? 'rgba(232,180,184,0.1)' : 'rgba(255,255,255,0.02)',
                            border: `1px solid ${form.paymentMethod === val ? 'rgba(232,180,184,0.45)' : 'rgba(255,255,255,0.05)'}`
                          }}>
                          <input type="radio" name="paymentMethod" value={val} checked={form.paymentMethod === val} onChange={update} style={{ accentColor: '#E8B4B8' }} />
                          <span className="font-medium text-[0.8rem] sm:text-[0.85rem]">{lbl}</span>
                        </label>
                      ))}
                    </div>
                    {form.paymentMethod === 'card' && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                        <FI label="Card Number" name="cardNumber" placeholder="1234 5678 9012 3456" value={form.cardNumber} onChange={update} required />
                        <FI label="Cardholder Name" name="cardName" value={form.cardName} onChange={update} required />
                        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                          <FI label="Expiry" name="expiryDate" placeholder="MM/YY" value={form.expiryDate} onChange={update} required />
                          <FI label="CVV" name="cvv" placeholder="123" value={form.cvv} onChange={update} required />
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-2.5 sm:gap-3 justify-end mt-4 sm:mt-5 flex-wrap">
                {checkoutStep > 1 && (
                  <button type="button" className="btn-ghost" onClick={() => setCheckoutStep(checkoutStep - 1)}>← Back</button>
                )}
                <motion.button type="submit" className="btn-primary" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  {checkoutStep === 3 ? 'Place Order ✦' : 'Continue →'}
                </motion.button>
              </div>
            </div>

            <div className="p-4 sm:p-5 md:p-6" style={{ borderTop: '1px solid rgba(232,180,184,0.15)', background: 'rgba(0,0,0,0.15)' }}>
              <div className="text-[0.55rem] sm:text-[0.58rem] md:text-[0.6rem] tracking-[0.2em] sm:tracking-[0.22em] text-[#F4C2C2] uppercase font-semibold mb-3 sm:mb-4">Order Summary</div>
              <div className="overflow-y-auto mb-3 sm:mb-4" style={{ maxHeight: 180 }}>
                {cartItems.map(item => (
                  <div key={item.id} className="flex gap-2 items-center mb-2 sm:mb-2.5">
                    <img src={item.image} alt={item.name} className="object-cover flex-shrink-0"
                      style={{ width: 38, height: 38, borderRadius: 4, border: '1px solid rgba(232,180,184,0.2)' }} />
                    <div className="flex-1 min-w-0">
                      <div className="font-[Playfair_Display] font-medium mb-0.5 text-[0.72rem] sm:text-[0.75rem] truncate">{item.name}</div>
                      <div className="text-white/50 text-[0.58rem] sm:text-[0.62rem]">× {item.quantity}</div>
                    </div>
                    <div className="font-semibold text-[#F5D5D8] text-[0.72rem] sm:text-[0.78rem] flex-shrink-0 whitespace-nowrap">
                      ${(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid rgba(232,180,184,0.15)', paddingTop: 12 }}>
                {[['Subtotal', `$${subtotal.toLocaleString()}`], ['Tax', `$${tax.toFixed(2)}`], ['Shipping', shipping === 0 ? 'FREE' : `$${shipping}`]].map(([l, v], i) => (
                  <div key={i} className="flex justify-between mb-1.5 sm:mb-2 text-[0.72rem] sm:text-[0.75rem]" style={{ color: '#E8E8ED' }}>
                    <span>{l}</span><span>{v}</span>
                  </div>
                ))}
                <div className="flex justify-between mt-1" style={{ paddingTop: 10, borderTop: '1px solid rgba(232,180,184,0.15)' }}>
                  <span className="font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[0.65rem] sm:text-[0.7rem]">Total</span>
                  <span className="font-[Playfair_Display] g-gold font-semibold text-[1.25rem] sm:text-[1.35rem]">${total.toFixed(2)}</span>
                </div>
              </div>
              <div className="mt-4 sm:mt-5" style={{ padding: '10px 12px', background: 'rgba(232,180,184,0.05)', border: '1px solid rgba(232,180,184,0.2)', borderRadius: 4 }}>
                <div className="text-[#E8E8ED] leading-[1.5] sm:leading-[1.6] italic text-[0.58rem] sm:text-[0.62rem]">🔒 Secured with 256-bit SSL encryption</div>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// ORDER SUCCESS - responsive
// ============================================================
function OrderSuccessModal({ onClose }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[3000] flex items-center justify-center p-4 sm:p-6"
      style={{ background: 'rgba(7,22,45,0.95)', backdropFilter: 'blur(14px)' }}>
      <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }} transition={{ type: 'spring', damping: 22 }}
        className="w-full text-center"
        style={{ background: 'linear-gradient(180deg,#122850,#0B1E3D)', border: '1px solid rgba(232,180,184,0.3)', borderRadius: 8, padding: 'clamp(40px, 8vw, 70px) clamp(24px, 6vw, 52px)', maxWidth: 520, boxShadow: '0 50px 120px rgba(0,0,0,0.8)' }}>
        <div className="relative mx-auto mb-5 sm:mb-6" style={{ width: 80, height: 80 }}>
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="absolute rounded-full" style={{ inset: -6, border: '1px solid transparent', borderTopColor: '#D4A857', borderRightColor: '#E8B4B8' }} />
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            className="rounded-full flex items-center justify-center"
            style={{ width: 80, height: 80, background: 'linear-gradient(135deg,#F0D082,#E8B4B8,#F4C2C2)', boxShadow: '0 0 60px rgba(232,180,184,0.5)' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#07162D" strokeWidth="2.5"><polyline points="20,6 9,17 4,12" /></svg>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="font-[Playfair_Display] font-medium leading-[1.15] mb-3" style={{ fontSize: 'clamp(1.6rem, 5vw, 2.2rem)' }}>
            Order Placed<br /><em className="g-mix italic font-semibold">Successfully</em>
          </h2>
          <p className="font-[Cormorant_Garamond] text-[#E8E8ED] leading-[1.6] sm:leading-[1.7] mb-5 italic text-[0.9rem] sm:text-[0.95rem] md:text-[1rem]">
            Thank you for your purchase. Your order is being prepared with the utmost care.
          </p>
          <div className="pill pill-rose mx-auto mb-6 sm:mb-7 inline-flex text-[0.62rem] sm:text-[0.68rem] md:text-[0.72rem]" style={{ padding: '8px 16px sm:10px 20px' }}>
            Order #VLJ-{Math.floor(Math.random() * 100000)}
          </div>
          <br />
          <motion.button className="btn-primary" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={onClose}>
            Continue Shopping
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// HELPERS
// ============================================================
function SectionHeader({ eyebrow, title, highlight, sub, inView, noCenter }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }}
      animate={inView !== undefined ? (inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }) : { opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="mb-8 sm:mb-10 md:mb-14" style={{ textAlign: noCenter ? 'left' : 'center' }}>
      <span className="pill pill-rose mb-3 sm:mb-4 md:mb-5 inline-flex">{eyebrow}</span>
      <h2 className="font-[Playfair_Display] font-normal leading-[1.1]" style={{ fontSize: 'clamp(1.6rem, 4.5vw, 3.6rem)', marginBottom: sub ? 12 : 0 }}>
        {title} <em className="g-mix italic font-semibold">{highlight}</em>
      </h2>
      {sub && <p className="font-[Cormorant_Garamond] text-[#E8E8ED] mx-auto italic text-[0.92rem] sm:text-[1rem] md:text-[1.1rem]" style={{ maxWidth: 560, margin: noCenter ? '0' : '0 auto' }}>{sub}</p>}
    </motion.div>
  );
}

function ArrowRight({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>;
}
function HeartIcon({ filled, size = 15 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>;
}
function CartIcon({ size = 15 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>;
}