import { AnimatePresence, motion } from 'motion/react';
import { X, Tag, Star, ExternalLink, ShoppingCart } from 'lucide-react';
import { Product } from '../types';

interface Props {
  product: Product | null;
  onClose: () => void;
  onPurchase: (product: Product) => void;
  hasPurchased: boolean;
}

export default function ProductDetailsModal({ product, onClose, onPurchase, hasPurchased }: Props) {
  if (!product) return null;

  const plans = product.pricingPlans || {};
  const planEntries = Object.entries(plans).sort(([a], [b]) => Number(a) - Number(b));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/90 backdrop-blur-sm"
        />

        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          className="relative w-full max-w-3xl bg-dark-card border border-white/10 rounded-[32px] overflow-hidden shadow-2xl"
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 text-white/50 hover:text-white transition-colors z-10"
            aria-label="Close"
          >
            <X size={24} />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="relative h-64 md:h-full min-h-[280px]">
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-card via-transparent to-transparent opacity-70" />

              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 inline-flex items-center space-x-2">
                    <Tag size={14} className="text-neon-cyan" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-neon-cyan">{product.category}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-neon-lime bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                    <Star size={14} fill="currentColor" />
                    <span className="text-xs font-bold">{product.rating}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 md:p-10">
              <div className="flex items-end justify-between gap-6 mb-6">
                <div>
                  <h3 className="text-3xl font-black italic tracking-tight mb-2">{product.name}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{product.description}</p>
                </div>
              </div>

              {planEntries.length > 0 && (
                <div className="mb-8">
                  <div className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 mb-4">Plans</div>
                  <div className="grid grid-cols-2 gap-3">
                    {planEntries.map(([days, price]) => (
                      <div key={days} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                        <div className="text-[10px] font-black uppercase tracking-widest text-white">{days} Days</div>
                        <div className="text-[10px] font-mono text-white/40 mt-1">{price} CR</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasPurchased ? (
                (product.panelUrl || product.downloadUrl) && (
                  <div className="mb-8 space-y-3">
                    <div className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Links</div>
                    {product.panelUrl && (
                      <a
                        href={product.panelUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/30 transition-colors"
                      >
                        <span className="text-xs font-bold text-white/70">Panel URL</span>
                        <ExternalLink size={16} className="text-white/40" />
                      </a>
                    )}
                    {product.downloadUrl && (
                      <a
                        href={product.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/30 transition-colors"
                      >
                        <span className="text-xs font-bold text-white/70">Download URL</span>
                        <ExternalLink size={16} className="text-white/40" />
                      </a>
                    )}
                  </div>
                )
              ) : (
                (product.panelUrl || product.downloadUrl) && (
                  <div className="mb-8 p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 mb-1">Links</div>
                    <div className="text-xs font-bold text-white/50">
                      Purchase required to unlock Panel URL.
                    </div>
                  </div>
                )
              )}

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onPurchase(product)}
                  className="flex-1 py-4 bg-neon-cyan text-black font-black italic rounded-2xl shadow-neon-cyan hover:brightness-110 transition-all flex items-center justify-center space-x-3"
                >
                  <ShoppingCart size={18} />
                  <span>Purchase</span>
                </motion.button>
                <button
                  onClick={onClose}
                  className="px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white/70 font-bold hover:bg-white/10 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

