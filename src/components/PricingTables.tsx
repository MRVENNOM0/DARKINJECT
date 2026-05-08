import { motion } from 'motion/react';
import { Package, Zap, Trophy, Shield } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

type TierColor = 'neon-cyan' | 'neon-magenta' | 'neon-lime';
type TierIcon = 'zap' | 'trophy' | 'shield' | 'package';

interface TierDoc {
  id: string;
  name: string;
  price: string;
  periodLabel?: string;
  description: string;
  features?: string[];
  color: TierColor;
  icon: TierIcon;
  popular?: boolean;
  enabled?: boolean;
  sortOrder?: number;
  buttonText?: string;
}

function iconFor(icon: TierIcon, color: TierColor) {
  const className = `text-${color} text-4xl mb-4`;
  switch (icon) {
    case 'trophy':
      return <Trophy className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'package':
      return <Package className={className} />;
    case 'zap':
    default:
      return <Zap className={className} />;
  }
}

function accentFor(color: TierColor, popular?: boolean) {
  const base =
    color === 'neon-magenta'
      ? 'border-neon-magenta shadow-neon-magenta'
      : color === 'neon-lime'
        ? 'border-neon-lime shadow-neon-lime'
        : 'border-neon-cyan shadow-neon-cyan';
  return popular ? `${base} scale-105 z-10` : base;
}

export default function PricingTables() {
  const [tiers, setTiers] = useState<TierDoc[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'tiers'), (snap) => {
      const rows = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as any) }))
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)) as TierDoc[];
      setTiers(rows);
    });
    return () => unsub();
  }, []);

  const plans = useMemo(() => tiers.filter(t => t.enabled !== false), [tiers]);
  if (plans.length === 0) return null;

  return (
    <section className="py-32 px-4 bg-dark-bg relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-black italic tracking-tighter mb-4 uppercase">
            CHOOSE YOUR <span className="neon-text-magenta">TIER</span>
          </h2>
          <p className="text-white/50 max-w-xl mx-auto">
            Unlock the full potential of DARKINJECT with our subscription tiers. 
            Cancel anytime, no strings attached.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 lg:gap-8 items-center">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative p-8 rounded-3xl bg-dark-card border border-white/10 flex flex-col ${accentFor(plan.color, plan.popular)}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-neon-magenta text-xs font-black text-white px-4 py-1 rounded-full uppercase tracking-widest shadow-neon-magenta">
                  Most Popular
                </div>
              )}
              
              <div className="flex flex-col items-center text-center">
                {iconFor(plan.icon, plan.color)}
                <h3 className="text-2xl font-black mb-2 uppercase">{plan.name}</h3>
                <div className="flex items-baseline mb-6">
                  <span className="text-4xl font-black italic">$</span>
                  <span className="text-6xl font-black italic">{plan.price}</span>
                  <span className="text-white/40 ml-2 font-bold uppercase text-xs">{plan.periodLabel || '/ Month'}</span>
                </div>
                <p className="text-sm text-white/40 mb-8">{plan.description}</p>
              </div>

              <div className="space-y-4 mb-10 flex-grow">
                {(plan.features || []).map((feature, idx) => (
                  <div key={idx} className="flex items-center space-x-3">
                    <Package size={16} className={`text-${plan.color}`} />
                    <span className="text-sm font-medium text-white/70">{feature}</span>
                  </div>
                ))}
              </div>

              <button className={`w-full py-4 rounded-xl font-black italic transition-all ${
                plan.popular 
                ? 'bg-neon-magenta text-white shadow-neon-magenta hover:brightness-110' 
                : 'bg-white/5 text-white border border-white/20 hover:bg-white/10'
              }`}>
                {plan.buttonText || 'JOIN'}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
