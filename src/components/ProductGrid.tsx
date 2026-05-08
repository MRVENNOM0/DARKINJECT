import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import ProductCard from './ProductCard';
import CheckoutModal from './CheckoutModal';
import ProductDetailsModal from './ProductDetailsModal';
import { Product } from '../types';
import { Search, Filter } from 'lucide-react';
import { 
  collection, 
  onSnapshot, 
  query,
  orderBy,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useUserPresence } from '../lib/useUserPresence';
import { auth } from '../lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export default function ProductGrid() {
  useUserPresence();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailsProduct, setDetailsProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [purchasedProductIds, setPurchasedProductIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Fetch Categories
    const catsUnsub = onSnapshot(collection(db, 'categories'), (snapshot) => {
      const cats = snapshot.docs.map(doc => doc.data().name as string);
      setCategories(['All', ...cats]);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'categories'));

    // Fetch Products
    const productsUnsub = onSnapshot(collection(db, 'products'), (snapshot) => {
      const prods = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as Product));
      setProducts(prods);
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'products'));

    return () => {
      catsUnsub();
      productsUnsub();
    };
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    setPurchasedProductIds(new Set());
    if (!user) return;

    const purchasesQ = query(
      collection(db, 'user_status', user.uid, 'purchases'),
      orderBy('purchasedAt', 'desc')
    );

    const unsub = onSnapshot(
      purchasesQ,
      (snap) => {
        const ids = new Set<string>();
        snap.docs.forEach((d) => {
          const data = d.data() as any;
          if (data?.productId) ids.add(String(data.productId));
        });
        setPurchasedProductIds(ids);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `user_status/${user.uid}/purchases`)
    );

    return () => unsub();
  }, [user]);

  const filtered = products.filter(p => {
    const matchesFilter = filter === 'All' || p.category === filter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <section className="py-24 px-4 max-w-7xl mx-auto min-h-screen">
      <CheckoutModal 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
      />
      <ProductDetailsModal
        product={detailsProduct}
        onClose={() => setDetailsProduct(null)}
        hasPurchased={!!detailsProduct && purchasedProductIds.has(detailsProduct.id)}
        onPurchase={(p) => {
          setDetailsProduct(null);
          setSelectedProduct(p);
        }}
      />
      
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Left Sidebar Categories - Desktop */}
        <aside className="hidden lg:block w-64 flex-shrink-0 space-y-8">
          <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-6">Sector Select</h3>
            <div className="flex flex-col space-y-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`group flex items-center justify-between p-4 rounded-2xl transition-all border ${
                    filter === cat 
                    ? 'bg-neon-cyan/10 border-neon-cyan/50 text-neon-cyan' 
                    : 'bg-white/2 border-white/5 text-white/40 hover:border-white/10 hover:text-white'
                  }`}
                >
                  <span className="text-[10px] font-black uppercase tracking-widest">{cat}</span>
                  {filter === cat && <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan shadow-neon-cyan" />}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-gradient-to-br from-neon-magenta/10 to-transparent border border-white/5">
            <p className="text-[10px] font-bold text-white/40 uppercase mb-2">Network Status</p>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-neon-lime animate-pulse shadow-neon-lime" />
              <span className="text-[10px] font-black text-neon-lime uppercase tracking-widest">Encrypted</span>
            </div>
          </div>
        </aside>

        <div className="flex-grow">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
              <input 
                type="text" 
                placeholder="Search DarkInject Armory..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-neon-cyan transition-colors"
              />
            </div>

            {/* Mobile Categories Scroll */}
            <div className="lg:hidden flex overflow-x-auto pb-4 scrollbar-hide items-center space-x-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    filter === cat 
                    ? 'bg-neon-cyan text-black shadow-neon-cyan' 
                    : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-neon-cyan/20 border-t-neon-cyan rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                {filtered.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onAddToCart={() => setSelectedProduct(product)}
                    onViewDetails={() => setDetailsProduct(product)}
                  />
                ))}
              </div>
              
              {filtered.length === 0 && (
                <div className="text-center py-20 border border-white/5 rounded-[40px] bg-white/2">
                  <h3 className="text-xl font-bold text-white/40 italic uppercase tracking-widest">No assets found</h3>
                  <button 
                    onClick={() => {setFilter('All'); setSearchQuery('');}}
                    className="mt-4 text-neon-cyan text-xs font-black underline underline-offset-8"
                  >
                    RESET FREQUENCIES
                  </button>
                </div>
              )}
            </>
          )}

          <div className="mt-16 text-center lg:text-left">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-transparent border-b-2 border-neon-cyan text-neon-cyan px-8 py-3 font-black italic tracking-widest hover:bg-neon-cyan hover:text-black transition-all"
            >
              VIEW ENTIRE ARMORY
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}
