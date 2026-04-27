/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import VisitorForm from './components/VisitorForm';
import VisitorBadge from './components/VisitorBadge';
import AdminDashboard from './components/AdminDashboard';
import SplashScreen from './components/SplashScreen';
import type { Visitor, AppView } from './types';
import { ShieldCheck } from 'lucide-react';
import { AnimatePresence } from 'motion/react';

export default function App() {
  const [view, setView] = useState<AppView>('check-in');
  const [currentVisitor, setCurrentVisitor] = useState<Visitor | null>(null);
  const [urlVisitorId, setUrlVisitorId] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('visitorId');
    if (id) {
      setUrlVisitorId(id);
      setView('check-out');
    }
  }, []);

  const handleCheckInSuccess = (visitor: Visitor) => {
    setCurrentVisitor(visitor);
    setView('badge');
  };

  const handleCloseBadge = () => {
    setView('check-in');
    setCurrentVisitor(null);
  };

  if (view === 'admin') {
    return <AdminDashboard onBack={() => setView('check-in')} />;
  }

  return (
    <div className="relative min-h-screen bg-[#6322e0] font-sans selection:bg-white selection:text-purple-600">
      <AnimatePresence>
        {showSplash && (
          <SplashScreen onComplete={() => setShowSplash(false)} />
        )}
      </AnimatePresence>

      {/* Vibrant Purple Gradient Background */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-[#7c3aed] via-[#6d28d9] to-[#5b21b6]" />
      
      {/* Mobile Wrapper */}
      {!showSplash && (
        <div className="mx-auto flex min-h-screen max-w-sm flex-col px-4 py-8">
        <main className="flex flex-1 flex-col items-center justify-center">
          <VisitorForm 
            visitorId={urlVisitorId}
            onSuccess={handleCheckInSuccess} 
          />
          
          {/* Admin Link - Subtle */}
          <button 
            onClick={() => setView('admin')}
            className="mt-8 flex items-center gap-2 text-white/20 transition-all hover:text-white/60 active:scale-95"
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Admin Portal</span>
          </button>
        </main>

        {/* Footer Branding */}
        <footer className="mt-8 text-center">
          <div className="text-[10px] font-bold tracking-[0.3em] text-white/20 uppercase">
             &copy; {new Date().getFullYear()} Bhavna Corp
          </div>
        </footer>
      </div>
    )}

      {/* Badge Modal Overlay */}
      {view === 'badge' && currentVisitor && !showSplash && (
        <VisitorBadge visitor={currentVisitor} onClose={handleCloseBadge} />
      )}
    </div>
  );
}
