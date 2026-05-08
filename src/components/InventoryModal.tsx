import { motion, AnimatePresence } from 'motion/react';
import { X, Package, ShieldCheck, Zap } from 'lucide-react';
import { db, auth } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { useEffect, useState } from 'react';

interface PurchaseRecord {
  id: string;
  productId: string;
  productName: string;
  price: number;
  imageUrl: string;
  panelUrl?: string;
  panelUsername?: string;
  panelPassword?: string;
  durationDays?: number;
  expiresAt: any;
  purchasedAt: any;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function InventoryModal({ isOpen, onClose }: Props) {
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen || !auth.currentUser) return;

    const q = query(
      collection(db, 'user_status', auth.currentUser.uid, 'purchases'),
      orderBy('purchasedAt', 'desc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as PurchaseRecord));
      setPurchases(data);
      setLoading(false);
    });

    return () => unsub();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/90 backdrop-blur-md"
        />
        
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-2xl bg-dark-card border border-white/10 rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[80vh]"
        >
          <div className="p-8 border-b border-white/5 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Package size={24} className="text-neon-magenta" />
              <h3 className="text-2xl font-black italic uppercase tracking-tight">Personal <span className="text-white/20">/</span> Inventory</h3>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-white/50 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="p-8 overflow-y-auto scrollbar-hide flex-grow">
            {loading ? (
              <div className="py-20 flex justify-center">
                <div className="w-8 h-8 border-2 border-neon-magenta/20 border-t-neon-magenta rounded-full animate-spin" />
              </div>
            ) : purchases.length === 0 ? (
              <div className="py-20 text-center border border-dashed border-white/10 rounded-3xl">
                <Zap size={48} className="mx-auto text-white/10 mb-4" />
                <p className="text-sm font-black uppercase tracking-widest text-white/20 italic">No assets deployed to your account</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {purchases.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl group hover:border-neon-magenta/50 transition-all">
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                        <img src={item.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <div>
                        <h4 className="font-black italic uppercase tracking-tight text-white mb-1">{item.productName}</h4>
                        <div className="flex items-center space-x-2">
                          <ShieldCheck size={12} className={item.expiresAt?.toDate() < new Date() ? 'text-red-500' : 'text-neon-lime'} />
                          <span className={`text-[10px] uppercase font-bold tracking-widest ${item.expiresAt?.toDate() < new Date() ? 'text-red-500/60' : 'text-white/40'}`}>
                            {item.expiresAt?.toDate() < new Date() ? 'EXPIRED' : 'Active License'}
                          </span>
                        </div>
                        <div className="flex flex-col mt-1 space-y-0.5">
                          <div className="flex items-center space-x-2">
                            <span className="text-[7px] text-white/20 uppercase font-black tracking-widest">Transaction ID:</span>
                            <span className="text-[7px] font-mono text-white/40">{item.id.slice(0, 8)}...</span>
                          </div>
                          <p className="text-[9px] text-white/40 font-mono uppercase tracking-tighter">
                            Purchased: {item.purchasedAt?.toDate()?.toLocaleDateString()} <span className="text-white/20">@</span> {item.purchasedAt?.toDate()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <p className={`text-[9px] font-mono uppercase tracking-tighter ${item.expiresAt?.toDate() < new Date() ? 'text-red-500/60' : 'text-neon-magenta/60'}`}>
                            Coverage: {item.expiresAt?.toDate() ? item.expiresAt.toDate().toLocaleDateString() : 'PERPETUAL'}
                          </p>
                        </div>

                        {(item.panelUsername || item.panelPassword) && (
                          <div className="mt-3 p-2 bg-white/5 border border-white/10 rounded-lg">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em]">Panel Access Credentials</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {item.panelUsername && (
                                <div>
                                  <p className="text-[6px] text-white/40 uppercase font-black">Username</p>
                                  <p className="text-[8px] font-mono text-[#39FF14]">{item.panelUsername}</p>
                                </div>
                              )}
                              {item.panelPassword && (
                                <div>
                                  <p className="text-[6px] text-white/40 uppercase font-black">Password</p>
                                  <p className="text-[8px] font-mono text-[#39FF14]">{item.panelPassword}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-neon-magenta uppercase tracking-tighter">${item.price}</div>
                      {item.panelUrl ? (
                        <a 
                          href={item.panelUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-block text-[10px] font-black uppercase tracking-widest text-neon-cyan mt-2 underline opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Access Panel
                        </a>
                      ) : (
                        <button className="text-[10px] font-black uppercase tracking-widest text-white/20 mt-2 cursor-default opacity-0 group-hover:opacity-100 transition-opacity">Launch Asset</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Footer Discord Link */}
          <div className="p-6 border-t border-white/5 bg-black/40">
            <a 
              href="https://discord.gg/aRuPMBCPFT" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between group p-4 rounded-2xl border border-white/5 bg-white/2 hover:border-[#00F3FF]/50 transition-all opacity-80 hover:opacity-100"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-[#5865F2]/20 rounded-lg group-hover:bg-[#5865F2] transition-all text-[#5865F2] group-hover:text-white">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.078.078 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.419 0 1.334-.947 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.419 0 1.334-.946 2.419-2.157 2.419z"/></svg>
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-black uppercase text-neon-cyan group-hover:text-white transition-colors leading-none mb-1">Join Elite Discord</span>
                  <span className="text-[7px] font-mono text-white/40 uppercase italic tracking-widest leading-none">Connect with our operator network</span>
                </div>
              </div>
              <div className="text-[#00F3FF] group-hover:translate-x-1 transition-transform">
                <Zap size={14} />
              </div>
            </a>
            <div className="mt-4 text-center">
              <p className="text-[8px] font-bold text-white/10 uppercase tracking-[0.3em]">Encrypted Nexus Inventory // Authorization Level: USER</p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
