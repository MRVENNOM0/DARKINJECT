import { motion } from 'motion/react';
import { ShoppingCart, LogIn, Menu, X, Mail, Package } from 'lucide-react';
import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import InventoryModal from './InventoryModal';
import { 
  GoogleAuthProvider,
  signInWithPopup, 
  onAuthStateChanged, 
  signOut, 
  User as FirebaseUser 
} from 'firebase/auth';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const unsub = onSnapshot(doc(db, 'user_status', user.uid), (snapshot) => {
        if (snapshot.exists()) {
          setBalance(snapshot.data().credits || 0);
        }
      });
      return () => unsub();
    } else {
      setBalance(0);
    }
  }, [user]);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();

    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const logout = () => signOut(auth);

  return (
    <>
    <nav className="fixed top-0 left-0 w-full z-50 bg-dark-bg/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center space-x-2">
            <motion.div 
              initial={{ scale: 0.8, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-10 h-10 bg-neon-cyan flex items-center justify-center rounded-lg shadow-neon-cyan"
            >
              <span className="font-bold text-black text-xl">D</span>
            </motion.div>
            <span className="text-2xl font-black tracking-tighter neon-text-cyan hidden sm:block uppercase">DARKINJECT</span>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-white/70 hover:text-neon-cyan transition-colors font-medium">Marketplace</a>
            <a href="#" className="text-white/70 hover:text-neon-cyan transition-colors font-medium">Creators</a>
            <a href="#" className="text-white/70 hover:text-neon-cyan transition-colors font-medium">Community</a>
          </div>

          <div className="flex items-center space-x-4">
            {user && (
              <button 
                onClick={() => setIsInventoryOpen(true)}
                className="p-2 text-white/70 hover:text-neon-magenta transition-colors relative group"
                title="My Assets"
              >
                <Package size={24} />
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-dark-card border border-white/10 px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">My Assets</span>
              </button>
            )}
            <button className="p-2 text-white/70 hover:text-neon-cyan transition-colors">
              <ShoppingCart size={24} />
            </button>
            {user ? (
              <div className="flex items-center space-x-6">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-[10px] font-black uppercase text-white/40 tracking-widest">Balance</span>
                  <span className="text-sm font-black italic tracking-tighter text-neon-cyan">${balance.toFixed(2)}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <img src={user.photoURL || ''} alt="avatar" className="w-8 h-8 rounded-full border border-neon-magenta shadow-neon-magenta" />
                  <button onClick={logout} className="text-sm font-medium text-white/50 hover:text-white">Logout</button>
                </div>
              </div>
            ) : (
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={loginWithGoogle}
                id="nav-login-button"
                className="flex items-center space-x-2 bg-transparent border border-neon-magenta text-neon-magenta px-6 py-2 rounded-full font-bold shadow-neon-magenta hover:bg-neon-magenta hover:text-white transition-all"
              >
                <Mail size={18} className="text-[#EA4335]" />
                <LogIn size={18} />
                <span>Login</span>
              </motion.button>
            )}
            <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-dark-bg border-b border-white/10 px-4 py-6 space-y-4"
        >
          <a href="#" className="block text-xl font-bold text-white hover:neon-text-cyan">Marketplace</a>
          <a href="#" className="block text-xl font-bold text-white hover:neon-text-cyan">Creators</a>
          <a href="#" className="block text-xl font-bold text-white hover:neon-text-cyan">Community</a>
        </motion.div>
      )}
    </nav>
    <InventoryModal isOpen={isInventoryOpen} onClose={() => setIsInventoryOpen(false)} />
    </>
  );
}
