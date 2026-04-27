import React, { useState, useEffect } from 'react';
import { collection, addDoc, doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { Visitor } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { User, Building, MapPin, Phone, Mail, LogIn, LogOut, Loader2, Camera, RefreshCw, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { sendToGoogleAppsScript } from '../config/google-apps-script';

interface VisitorFormProps {
  visitorId?: string | null;
  onSuccess: (visitor: Visitor) => void;
}

export default function VisitorForm({ visitorId, onSuccess }: VisitorFormProps) {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [existingVisitor, setExistingVisitor] = useState<Visitor | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    comingFrom: '',
    whomToMeet: '',
    contactNumber: '',
    email: '',
    selfie: ''
  });

  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Please allow camera access to take a selfie.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const captureSelfie = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        // Resize for firestore (max 1MB, keeping it around 200kb)
        const base64 = canvas.toDataURL('image/jpeg', 0.6);
        setFormData(prev => ({ ...prev, selfie: base64 }));
        stopCamera();
      }
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, [stream]);

  // If visitorId is provided, we are in check-out mode
  useEffect(() => {
    if (visitorId) {
      const fetchVisitor = async () => {
        setFetching(true);
        try {
          const docRef = doc(db, 'visitors', visitorId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as Visitor;
            setExistingVisitor({ ...data, id: docSnap.id });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `visitors/${visitorId}`);
        } finally {
          setFetching(false);
        }
      };
      fetchVisitor();
    }
  }, [visitorId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorId && !formData.selfie) {
      alert("Please take a selfie first.");
      return;
    }
    setLoading(true);

    try {
      if (visitorId && existingVisitor) {
        // Check-out
        const docRef = doc(db, 'visitors', visitorId);
        await updateDoc(docRef, {
          status: 'checked-out',
          checkOutTime: serverTimestamp()
        });
        
        // Send to Google Apps Script
        const updatedVisitor = { ...existingVisitor, status: 'checked-out' as const, checkOutTime: new Date() };
        await sendToGoogleAppsScript(updatedVisitor);
        
        alert('Check-out successful! Thank you for visiting.');
        window.location.href = '/'; // Reset
      } else {
        // Check-in
        const newVisitor: Partial<Visitor> = {
          ...formData,
          status: 'checked-in',
          checkInTime: serverTimestamp()
        };
        const docRef = await addDoc(collection(db, 'visitors'), newVisitor);
        const visitorWithId = { ...newVisitor, id: docRef.id } as Visitor;
        
        // Send to Google Apps Script
        await sendToGoogleAppsScript(visitorWithId);
        
        onSuccess(visitorWithId);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'visitors');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-white opacity-50" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full overflow-hidden rounded-[2rem] border border-white/30 bg-white/10 p-7 backdrop-blur-3xl shadow-2xl"
    >
      <div className="mb-8 text-center pt-2">
        <div className="mx-auto mb-6 h-16 w-auto">
           <img 
            src="https://bhavnacorp.com/wp-content/uploads/2025/08/logo.png" 
            alt="Bhavna Corp" 
            className="mx-auto h-full object-contain brightness-0 invert"
            referrerPolicy="no-referrer"
          />
        </div>
        <h1 className="text-xl font-normal tracking-wide text-white uppercase">
          {visitorId ? 'Check-out' : 'Visitor Sign-in'}
        </h1>
        <p className="mt-1 text-[11px] font-normal text-white tracking-[0.1em] uppercase">
          {visitorId 
            ? `Farewell, ${existingVisitor?.name}` 
            : 'Secure Entry Log'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <AnimatePresence mode="wait">
          {!visitorId ? (
            <motion.div
              key="check-in-fields"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3.5"
            >
              <InputGroup
                label="Full Name"
                icon={<User className="h-3.5 w-3.5" />}
                value={formData.name}
                onChange={(val) => setFormData({ ...formData, name: val })}
                placeholder="Enter Name"
                required
              />
              <InputGroup
                label="Coming From"
                icon={<Building className="h-3.5 w-3.5" />}
                value={formData.comingFrom}
                onChange={(val) => setFormData({ ...formData, comingFrom: val })}
                placeholder="Company / City"
                required
              />
              <InputGroup
                label="Meeting Host"
                icon={<MapPin className="h-3.5 w-3.5" />}
                value={formData.whomToMeet}
                onChange={(val) => setFormData({ ...formData, whomToMeet: val })}
                placeholder="Person's Name"
                required
              />
              <InputGroup
                label="Mobile"
                icon={<Phone className="h-3.5 w-3.5" />}
                type="tel"
                value={formData.contactNumber}
                onChange={(val) => setFormData({ ...formData, contactNumber: val })}
                placeholder="Contact Details"
                required
              />
              <InputGroup
                label="Email"
                icon={<Mail className="h-3.5 w-3.5" />}
                type="email"
                value={formData.email}
                onChange={(val) => setFormData({ ...formData, email: val })}
                placeholder="Email Address"
                required
              />
              {/* Selfie Section */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 pl-1 text-[9px] font-bold tracking-[0.2em] text-white uppercase">
                  <Camera className="h-3.5 w-3.5" />
                  Visitor Selfie
                </label>
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black/20 border border-white/10 ring-1 ring-white/5">
                  {formData.selfie ? (
                    <div className="relative h-full w-full">
                      <img src={formData.selfie} alt="Selfie" className="h-full w-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => { setFormData(prev => ({ ...prev, selfie: '' })); startCamera(); }}
                        className="absolute bottom-2 right-2 flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-[10px] font-bold text-purple-600 uppercase tracking-wider shadow-lg"
                      >
                        <RefreshCw className="h-3 w-3" /> Retake
                      </button>
                      <div className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-green-500 px-2 py-0.5 text-[9px] font-bold text-white uppercase">
                        <Check className="h-2.5 w-2.5" /> Captured
                      </div>
                    </div>
                  ) : stream ? (
                    <div className="relative h-full w-full">
                      <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
                      <button 
                        type="button"
                        onClick={captureSelfie}
                        className="absolute bottom-4 left-1/2 -translate-x-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-purple-600 shadow-2xl active:scale-95"
                      >
                        <div className="h-4 w-4 rounded-full border-2 border-purple-600" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-white/40">
                        <Camera className="h-6 w-6" />
                      </div>
                      <button 
                        type="button"
                        onClick={startCamera}
                        className="rounded-lg bg-white/10 px-4 py-2 text-[10px] font-bold text-white uppercase tracking-widest border border-white/10 hover:bg-white/20"
                      >
                        Launch Camera
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="check-out-fields"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl bg-white/5 p-8 text-center text-white border border-white/10"
            >
              <div className="mb-6 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-purple-600 shadow-xl">
                  <LogOut className="h-8 w-8" />
                </div>
              </div>
              <h2 className="text-lg font-normal uppercase tracking-widest">At the Exit?</h2>
              <p className="mt-2 text-[10px] text-white tracking-wider uppercase">Tap confirm to conclude your visit.</p>
              
              {existingVisitor?.status === 'checked-out' && (
                <div className="mt-6 rounded-xl bg-green-500/20 p-3 text-[10px] font-bold text-green-300 uppercase tracking-[0.2em]">
                  Visit Completed
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={loading || (visitorId && existingVisitor?.status === 'checked-out')}
          className={cn(
            "group relative mt-2 flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl py-4 font-normal text-white transition-all duration-300 shadow-2xl",
            visitorId 
              ? "bg-white text-purple-600 hover:bg-white/90" 
              : "bg-white text-purple-600 hover:bg-white/90",
            loading && "cursor-not-allowed opacity-80",
            "tracking-[0.2em] uppercase text-xs font-bold"
          )}
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              {visitorId ? <LogOut className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
              <span>{visitorId ? 'Confirm Exit' : 'Submit Entry'}</span>
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}

function InputGroup({ 
  label, 
  icon, 
  value, 
  onChange, 
  placeholder, 
  type = 'text', 
  required = false 
}: { 
  label: string; 
  icon: React.ReactNode; 
  value: string; 
  onChange: (val: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1">
      <label className="flex items-center gap-2 pl-1 text-[9px] font-bold tracking-[0.2em] text-white uppercase">
        {icon}
        {label}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/20 transition-all focus:border-white/50 focus:bg-white/10 focus:outline-none"
      />
    </div>
  );
}
