import type { Visitor } from '../types';
import { formatDate } from '../lib/utils';
import { X, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface VisitorBadgeProps {
  visitor: Visitor;
  onClose: () => void;
}

export default function VisitorBadge({ visitor, onClose }: VisitorBadgeProps) {
  const handleCheckout = () => {
    alert('checkout');
  };

  const handleGoBack = () => {
    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm print:bg-white print:p-0"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
        {/* Close button - hidden in print */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 print:hidden"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Badge Content */}
        <div id="printable-badge" className="p-8 text-center">
          <div className="mb-4 flex flex-col items-center">
            {visitor.selfie && (
              <div className="mb-4 h-24 w-24 overflow-hidden rounded-2xl border-2 border-purple-500 shadow-xl">
                <img src={visitor.selfie} alt="Visitor" className="h-full w-full object-cover" />
              </div>
            )}
            <div className="mb-2 h-14 w-auto">
              <img 
                src="https://bhavnacorp.com/wp-content/uploads/2025/08/logo.png" 
                alt="Bhavna Corp Logo" 
                className="h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <h2 className="text-[10px] font-bold tracking-[0.2em] text-purple-900 uppercase">Visitor Badge</h2>
          </div>

          <div className="my-6 border-y border-gray-100 py-6">
            <h1 className="text-2xl font-normal text-gray-900 tracking-tight">{visitor.name}</h1>
            <p className="mt-1 text-sm font-normal text-purple-600 uppercase tracking-widest">{visitor.comingFrom}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-left text-[11px] text-gray-600 tracking-wide">
            <div>
              <p className="font-bold text-gray-300 uppercase text-[9px]">Meeting Host</p>
              <p className="font-normal text-gray-800">{visitor.whomToMeet}</p>
            </div>
            <div>
              <p className="font-bold text-gray-300 uppercase text-[9px]">Check-in Date</p>
              <p className="font-normal text-gray-800">{formatDate(visitor.checkInTime).split(',')[0]}</p>
            </div>
            <div className="col-span-2">
              <p className="font-bold text-gray-300 uppercase text-[9px]">Arrival Time</p>
              <p className="font-normal text-gray-800">{formatDate(visitor.checkInTime).split(',')[1]}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-row items-center justify-center gap-4 border-t border-dashed border-gray-200 pt-8">
            <button 
              onClick={handleGoBack}
              className="flex items-center gap-2 rounded-lg bg-gray-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-gray-700 active:bg-gray-800"
            >
              <ArrowLeft className="h-4 w-4" />
              back
            </button>
            <button 
              onClick={handleCheckout}
              className="rounded-lg bg-purple-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-purple-700 active:bg-purple-800"
            >
              checkout
            </button>
          </div>
        </div>

              </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          #printable-badge, #printable-badge * { visibility: visible; }
          #printable-badge {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}} />
    </motion.div>
  );
}
