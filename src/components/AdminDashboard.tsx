import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { Visitor } from '../types';
import { motion } from 'motion/react';
import { Download, Search, Users, LogIn, LogOut, Clock, ChevronLeft, Loader2 } from 'lucide-react';
import { formatDate, cn } from '../lib/utils';
import * as XLSX from 'xlsx';

interface AdminDashboardProps {
  onBack: () => void;
}

export default function AdminDashboard({ onBack }: AdminDashboardProps) {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'visitors'), orderBy('checkInTime', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Visitor[];
      setVisitors(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'visitors');
    });

    return () => unsubscribe();
  }, []);

  const exportToExcel = () => {
    const dataToExport = visitors.map(v => ({
      'Name': v.name,
      'From': v.comingFrom,
      'Meeting With': v.whomToMeet,
      'Contact': v.contactNumber,
      'Email': v.email,
      'Status': v.status,
      'Check-In Time': formatDate(v.checkInTime),
      'Check-Out Time': v.checkOutTime ? formatDate(v.checkOutTime) : 'N/A',
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Visitor Log');
    XLSX.writeFile(wb, `Bhavna_Visitor_Log_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filteredVisitors = visitors.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.comingFrom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-screen flex-col bg-slate-50 text-slate-900 font-sans"
    >
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button 
              onClick={onBack}
              className="rounded-xl p-2 hover:bg-slate-100 transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-slate-500" />
            </button>
            <h1 className="text-lg font-bold text-slate-900 font-display">Log Book</h1>
          </div>
          
          <button
            onClick={exportToExcel}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-white shadow-lg transition-all hover:bg-purple-700 active:scale-95 sm:w-auto sm:px-4 sm:gap-2"
          >
            <Download className="h-4 w-4" />
            <span className="hidden text-xs font-bold uppercase tracking-wider sm:inline">Export</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Stats - Grid refined for mobile */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="col-span-2 sm:col-span-1">
            <StatCard 
              title="Total Entries" 
              value={visitors.length} 
              icon={<Users className="h-4 w-4" />} 
              color="bg-indigo-600" 
            />
          </div>
          <StatCard 
            title="Inside" 
            value={visitors.filter(v => v.status === 'checked-in').length} 
            icon={<LogIn className="h-4 w-4" />} 
            color="bg-emerald-600" 
          />
          <StatCard 
            title="Departed" 
            value={visitors.filter(v => v.status === 'checked-out').length} 
            icon={<LogOut className="h-4 w-4" />} 
            color="bg-amber-600" 
          />
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search visitors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pr-4 pl-10.5 text-sm text-slate-900 shadow-sm transition-all focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/5 focus:outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* List View for Mobile, Table for Tablet+ */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                <tr>
                  <th className="px-6 py-4">Visitor</th>
                  <th className="hidden px-6 py-4 sm:table-cell">Host</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="hidden px-6 py-4 lg:table-cell">Timing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                   <tr>
                    <td colSpan={4} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Syncing Records...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredVisitors.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-20 text-center text-slate-400 font-medium">
                      No matching records found.
                    </td>
                  </tr>
                ) : (
                  filteredVisitors.map((v) => (
                    <tr key={v.id} className="group transition-colors hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          {v.selfie && (
                            <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100 ring-2 ring-white shadow-sm transition-transform group-hover:scale-110">
                              <img src={v.selfie} alt={v.name} className="h-full w-full object-cover" />
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 group-hover:text-purple-700">{v.name}</span>
                            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-tight">{v.comingFrom}</span>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-6 py-4 sm:table-cell">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-700">{v.whomToMeet}</span>
                          <span className="text-[10px] text-slate-400">{v.contactNumber}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1.5 min-w-max">
                          <span className={cn(
                            "inline-flex w-fit items-center rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                            v.status === 'checked-in' ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/20" : "bg-amber-50 text-amber-700 ring-1 ring-amber-500/20"
                          )}>
                            {v.status === 'checked-in' ? 'Inside' : 'Departed'}
                          </span>
                          <span className="text-[10px] text-slate-400 lg:hidden">
                            {formatDate(v.checkInTime).split(',')[1]}
                          </span>
                        </div>
                      </td>
                      <td className="hidden px-6 py-4 lg:table-cell">
                        <div className="flex flex-col text-[11px] space-y-0.5">
                          <div className="flex items-center gap-2 text-slate-500">
                            <span className="w-8 font-bold text-[9px] uppercase text-slate-300">In</span>
                            {formatDate(v.checkInTime)}
                          </div>
                          {v.checkOutTime && (
                             <div className="flex items-center gap-2 text-slate-500">
                              <span className="w-8 font-bold text-[9px] uppercase text-slate-300">Out</span>
                              {formatDate(v.checkOutTime)}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </motion.div>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: number; icon: React.ReactNode; color: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-slate-300">
      <div className="flex items-center gap-4">
        <div className={cn("hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm sm:flex", color)}>
          {icon}
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
          <p className="mt-0.5 text-xl font-bold text-slate-900 font-display">{value}</p>
        </div>
      </div>
    </div>
  );
}
