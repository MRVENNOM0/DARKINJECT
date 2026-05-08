import { motion, AnimatePresence } from 'motion/react';
import { X, CreditCard, ShieldCheck, Download, Zap, Loader2 } from 'lucide-react';
import { Product } from '../types';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, runTransaction, serverTimestamp, collection, Timestamp } from 'firebase/firestore';
import { useState } from 'react';

interface Props {
  product: Product | null;
  onClose: () => void;
}

export default function CheckoutModal({ product, onClose }: Props) {
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);

  if (!product) return null;

  const plans = product.pricingPlans || {};
  const durationOptions = [1, 7, 30, 90, 365];
  const currentPrice = selectedDuration ? plans[selectedDuration] : 0;

  const handlePurchase = async () => {
    const user = auth.currentUser;
    if (!user) {
      setError('You must be logged in to purchase.');
      return;
    }

    if (Object.keys(plans).length > 0 && !selectedDuration) {
      setError('Please select a license duration.');
      return;
    }
    if (Object.keys(plans).length === 0) {
      setError('No pricing plans available for this product.');
      return;
    }

    setIsPurchasing(true);
    setError(null);

    const userRef = doc(db, 'user_status', user.uid);
    const purchaseRef = doc(collection(db, 'user_status', user.uid, 'purchases'));

    try {
      const durationDays = selectedDuration ? parseInt(selectedDuration) : 36500;
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + durationDays);

      await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists()) {
          throw new Error('User profile not found.');
        }

        const userData = userDoc.data();
        const currentCredits = userData.credits || 0;

        if (currentCredits < currentPrice) {
          throw new Error('Insufficient balance. Please contact admin to add funds.');
        }

        // Deduct credits
        transaction.update(userRef, {
          credits: currentCredits - currentPrice,
          updatedAt: serverTimestamp()
        });

        // Add to inventory/purchases
        transaction.set(purchaseRef, {
          productId: product.id,
          productName: product.name,
          price: currentPrice,
          imageUrl: product.imageUrl,
          panelUrl: product.panelUrl || '',
          panelUsername: product.panelUsername || '',
          panelPassword: product.panelPassword || '',
          durationDays: durationDays,
          expiresAt: Timestamp.fromDate(expiresAt),
          purchasedAt: serverTimestamp()
        });
      });

      alert('PURCHASE SUCCESSFUL: Asset deployed to your account.');
      onClose();
    } catch (e: any) {
      console.error('Purchase failed:', e);
      setError(e.message || 'Purchase failed. Please try again.');
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
        <motion.div
// ... existing code ...
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />
            
            <motion.div
// ... existing code ...
              className="relative w-full max-w-lg bg-dark-card border border-white/10 rounded-[32px] overflow-hidden shadow-2xl"
            >
              <button 
                disabled={isPurchasing}
                onClick={onClose}
                className="absolute top-6 right-6 p-2 text-white/50 hover:text-white transition-colors z-10 disabled:opacity-50"
              >
                <X size={24} />
              </button>
    
              <div className="p-8">
                <div className="flex items-center space-x-2 text-neon-cyan mb-6">
                  <Zap size={20} fill="currentColor" />
                  <span className="text-xs font-black uppercase tracking-widest">Secure Checkout</span>
                </div>
    
                <div className="flex items-start space-x-6 mb-10">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 border border-white/10">
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-2xl font-black italic tracking-tight mb-1">{product.name}</h3>
                    <p className="text-white/40 text-[10px] uppercase font-black tracking-widest mb-4">{product.category}</p>
                    
                    <div className="space-y-3">
                      <p className="text-[8px] font-black uppercase text-neon-cyan tracking-[0.2em] mb-1">Select Subscription Tier</p>
                      <div className="grid grid-cols-2 gap-2">
                        {durationOptions.map((days) => {
                          const price = plans[days.toString()];
                          const isAvailable = price !== undefined;
                          return (
                            <button
                              key={days}
                              disabled={!isAvailable}
                              onClick={() => setSelectedDuration(days.toString())}
                              className={`p-2 rounded-xl border text-left transition-all ${
                                selectedDuration === days.toString()
                                  ? 'border-neon-cyan bg-neon-cyan/20 ring-1 ring-neon-cyan'
                                  : isAvailable
                                  ? 'border-white/10 bg-white/5 hover:border-white/30'
                                  : 'border-white/5 bg-white/2 opacity-40 cursor-not-allowed'
                              }`}
                            >
                              <div className="text-[9px] font-black uppercase text-white tracking-widest">{days} Days</div>
                              <div className="text-[8px] font-mono text-white/40 mt-0.5">
                                {isAvailable ? `${price} CR` : 'NOT AVAILABLE'}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-8">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] font-black uppercase text-white/40 tracking-widest">Calculated Cost</span>
                    <div className="text-3xl font-black text-neon-magenta text-glow-magenta italic tracking-tighter">${currentPrice}</div>
                  </div>
                </div>

                {error && (
                  <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold uppercase tracking-wider">
                    {error}
                  </div>
                )}
    
                <div className="space-y-4 mb-10">
                  <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl">
                    <div className="flex items-center space-x-3">
                      <CreditCard className="text-white/40" />
                      <span className="font-bold text-white/70">Payment Method</span>
                    </div>
                    <span className="text-xs font-black text-neon-cyan uppercase tracking-widest">NEXUS WALLET</span>
                  </div>
                  <div className="p-4 bg-neon-lime/5 border border-neon-lime/20 rounded-2xl flex items-center space-x-3 text-neon-lime">
                    <ShieldCheck size={20} />
                    <span className="text-sm font-bold">Instant Digital Delivery after payment</span>
                  </div>
                </div>
    
                <button
                  disabled={isPurchasing}
                  onClick={handlePurchase}
                  className="w-full py-5 bg-neon-cyan text-black font-black italic rounded-2xl shadow-neon-cyan hover:brightness-110 transition-all flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPurchasing ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <Download size={20} />
                  )}
                  <span>{isPurchasing ? 'PROCESSING...' : 'PURCHASE & DEPLOY'}</span>
                </button>
    
                <p className="mt-6 text-center text-[10px] text-white/20 uppercase tracking-widest font-bold">
                  Funds will be deducted from your Nexus balance instantly.
                </p>
              </div>
            </motion.div>
          </div>
        </AnimatePresence>
      );
    }
