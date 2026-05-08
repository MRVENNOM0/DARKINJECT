import { useEffect } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from './firebase';

export function useUserPresence() {
  useEffect(() => {
    // Listen for auth state changes to ensure we have the correct UID and DisplayName
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // We generate a simple ID if not logged in, or use the Firebase UID if logged in.
      const sessionId = user?.uid || `anonymous_${Math.random().toString(36).substr(2, 9)}`;
      const userRef = doc(db, 'user_status', sessionId);

      try {
        await setDoc(userRef, {
          userId: sessionId,
          isOnline: true,
          lastSeen: serverTimestamp(),
          isAnonymous: !user,
          username: user?.displayName || user?.email?.split('@')[0] || 'OPERATOR_' + sessionId.slice(-4),
          displayName: user?.displayName || null,
          email: user?.email || null,
          credits: user?.email === 'qadeerahmed235x@gmail.com' ? 1000000 : 50000 // Give admin massive credits, others 50k for testing
        }, { merge: true });

        // Best effort update on unload
        const handleUnload = () => {
          if (navigator.sendBeacon) {
            // We can't use await here usually, but we try a direct setDoc
            setDoc(userRef, { isOnline: false, lastSeen: serverTimestamp() }, { merge: true });
          }
        };

        window.addEventListener('beforeunload', handleUnload);
        return () => window.removeEventListener('beforeunload', handleUnload);
      } catch (e) {
        console.error('Error setting up presence:', e);
      }
    });

    return () => unsubscribe();
  }, []);
}
