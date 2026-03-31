import React, { useState, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend
} from 'recharts';
import { 
  Calculator, 
  Info, 
  Maximize2, 
  LayoutGrid, 
  SlidersHorizontal,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { INITIAL_ROOMS, TOTAL_COST, RENT_CAP } from './constants';
import { Room } from './types';

/**
 * Utility for Tailwind class merging
 */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [totalCost, setTotalCost] = useState(TOTAL_COST);
  const [rentCap, setRentCap] = useState(RENT_CAP);
  const [sqFtWeight, setSqFtWeight] = useState(0.2); // Default weight for Option 3

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [modalForm, setModalForm] = useState({ name: '', sqFt: '', cap: '' });
  const totalSqFt = useMemo(() => rooms.reduce((acc, r) => acc + r.sqFt, 0), [rooms]);

  // Calculate Option 1: Cap Room 1 and 3 at $1,800, split remainder by sq ft for 2 and 4
const option1 = useMemo(() => {
  const costs: Record<string, number> = {};
  let cappedTotal = 0;
  const uncappedRooms: Room[] = [];

  rooms.forEach(r => {
    const cap = r.cap ?? rentCap;
    const sqFtShare = (r.sqFt / totalSqFt) * totalCost;
    if (sqFtShare >= cap) {
      costs[r.id] = cap;
      cappedTotal += cap;
    } else {
      uncappedRooms.push(r);
    }
  });

  const remaining = totalCost - cappedTotal;
  const uncappedSqFt = uncappedRooms.reduce((a, r) => a + r.sqFt, 0);
  uncappedRooms.forEach(r => {
    costs[r.id] = (r.sqFt / uncappedSqFt) * remaining;
  });

  return costs;
}, [rooms, totalCost, totalSqFt, rentCap]);

  // Calculate Option 2: Pure Sq Ft (Baseline)
  const option2 = useMemo(() => {
    const costs: Record<string, number> = {};
    rooms.forEach(r => {
      costs[r.id] = (r.sqFt / totalSqFt) * totalCost;
    });
    return costs;
  }, [rooms, totalCost, totalSqFt]);

  // Calculate Option 3: Hybrid Slider with Floor/Cap Constraint
  const maxWeight = useMemo(() => {
    const flatFee = totalCost / rooms.length;
    const room1 = rooms.find(r => r.id === 'room1')!;
    const sqFtShare = (room1.sqFt / totalSqFt) * totalCost;
    
    if (sqFtShare <= rentCap) return 1; // Even at 100% sq ft weight, it's under cap
    
    const weight = (rentCap - flatFee) / (sqFtShare - flatFee);
    return Math.max(0, Math.min(1, weight));
  }, [rooms, totalCost, totalSqFt, rentCap]);

  // Constrain the current weight to the calculated max
  const effectiveWeight = Math.min(sqFtWeight, maxWeight);

  const option3 = useMemo(() => {
    const costs: Record<string, number> = {};
    const flatFee = totalCost / rooms.length;
    
    rooms.forEach(r => {
      const sqFtShare = (r.sqFt / totalSqFt) * totalCost;
      costs[r.id] = (1 - effectiveWeight) * flatFee + effectiveWeight * sqFtShare;
    });
    return costs;
  }, [rooms, totalCost, totalSqFt, effectiveWeight]);

  const chartData = useMemo(() => {
    return rooms.map(r => ({
      name: r.name,
      'Option 1 (Capped)': Math.round(option1[r.id]),
      'Option 2 (Pure SqFt)': Math.round(option2[r.id]),
      'Option 3 (Hybrid)': Math.round(option3[r.id]),
      sqFt: r.sqFt
    }));
  }, [rooms, option1, option2, option3]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  const openAddModal = () => {
  setModalForm({ name: '', sqFt: '', cap: '' });
  setEditingRoom(null);
  setModalOpen(true);
};

const openEditModal = (room: Room) => {
  setModalForm({ name: room.name, sqFt: String(room.sqFt), cap: String(room.cap ?? '') });
  setEditingRoom(room);
  setModalOpen(true);
};

const saveRoom = () => {
  if (!modalForm.name || !modalForm.sqFt) return;
  if (editingRoom) {
    setRooms(prev => prev.map(r => r.id === editingRoom.id
      ? { ...r, name: modalForm.name, sqFt: Number(modalForm.sqFt), cap: modalForm.cap ? Number(modalForm.cap) : undefined }
      : r
    ));
  } else {
    const newRoom: Room = {
      id: `room${Date.now()}`,
      name: modalForm.name,
      sqFt: Number(modalForm.sqFt),
      cap: modalForm.cap ? Number(modalForm.cap) : undefined,
    };
    setRooms(prev => [...prev, newRoom]);
  }
  setModalOpen(false);
};

const deleteRoom = (id: string) => setRooms(prev => prev.filter(r => r.id !== id));
return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-black/10 pb-6">
          <div>
            <div className="flex items-center gap-2 text-orange-600 mb-2">
              <Calculator size={20} />
              <span className="text-xs font-bold uppercase tracking-widest">Financial Tool</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-light tracking-tight">Rent Split <span className="italic font-serif">Optimizer</span></h1>
            <p className="text-gray-500 mt-2 max-w-xl">
              Compare different methodologies for distributing a total cost of {formatCurrency(totalCost)} across {rooms.length} rooms.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Total Monthly Budget</span>
            <div className="text-3xl font-mono tabular-nums">{formatCurrency(totalCost)}</div>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Controls & Inputs */}
          <section className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-black/5 rounded-2xl p-6 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider mb-6 flex items-center gap-2">
                <SlidersHorizontal size={16} />
                Parameters
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">Total Rent Amount</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      value={totalCost}
                      onChange={(e) => setTotalCost(Number(e.target.value))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-10 pr-4 font-mono focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">Room Cap (Option 1 & 3)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      value={rentCap}
                      onChange={(e) => setRentCap(Number(e.target.value))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-10 pr-4 font-mono focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2 italic">Limits Room 1 and 3 in Option 1, and sets the boundary for Option 3.</p>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-4">
                    <label className="block text-xs font-semibold text-gray-400 uppercase">Option 3 Weighting</label>
                    <span className="text-xs font-mono bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                      {Math.round(effectiveWeight * 100)}% SqFt
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={sqFtWeight}
                    onChange={(e) => setSqFtWeight(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400 mt-2 uppercase font-bold tracking-tighter">
                    <span>Flat Fee</span>
                    <span>Square Footage</span>
                  </div>

                  {sqFtWeight > maxWeight && (
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex gap-3">
                      <AlertCircle className="text-amber-600 shrink-0" size={16} />
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        Slider is capped at <span className="font-bold">{Math.round(maxWeight * 100)}%</span> to ensure Room 1 stays under {formatCurrency(rentCap)}.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Room List */}
            <div className="bg-white border border-black/5 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                  <LayoutGrid size={16} />
                  Room Inventory
                </h2>
                <button
                  onClick={openAddModal}
                  className="text-xs font-bold bg-orange-600 text-white px-3 py-1.5 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  + Add Room
                </button>
              </div>
              <div className="space-y-3">
                {rooms.map(r => (
                  <div key={r.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">{r.name}</div>
                        <div className="text-[10px] text-gray-400 uppercase font-bold">{r.sqFt} sq ft</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-gray-500">
                          {Math.round((r.sqFt / totalSqFt) * 100)}% of total
                        </span>
                        <button onClick={() => openEditModal(r)} className="text-gray-400 hover:text-orange-600 transition-colors text-xs">✏️</button>
                        <button onClick={() => deleteRoom(r.id)} className="text-gray-400 hover:text-red-500 transition-colors text-xs">🗑️</button>
                      </div>
                    </div>
                    {r.cap && (
                      <div className="mt-1 text-[10px] text-orange-600 font-bold">Cap: {formatCurrency(r.cap)}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Visualization & Comparison */}
          <section className="lg:col-span-2 space-y-8">

            {/* Chart */}
            <div className="bg-white border border-black/5 rounded-2xl p-6 shadow-sm h-[400px]">
              <h2 className="text-sm font-bold uppercase tracking-wider mb-6 flex items-center gap-2">
                <Maximize2 size={16} />
                Cost Comparison
              </h2>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#666' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#666' }}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px' }} />
                  <Bar dataKey="Option 1 (Capped)" fill="#1A1A1A" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Option 2 (Pure SqFt)" fill="#E5E7EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Option 3 (Hybrid)" fill="#EA580C" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Detailed Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { title: 'Option 1', subtitle: 'Capped Strategy', costs: option1, color: 'bg-black', text: 'text-white' },
                { title: 'Option 2', subtitle: 'Pure Square Ft', costs: option2, color: 'bg-gray-100', text: 'text-gray-900' },
                { title: 'Option 3', subtitle: 'Hybrid Weighted', costs: option3, color: 'bg-orange-600', text: 'text-white' },
              ].map((opt, idx) => (
                <div key={idx} className="bg-white border border-black/5 rounded-2xl overflow-hidden shadow-sm flex flex-col">
                  <div className={cn("p-4", opt.color, opt.text)}>
                    <div className="text-[10px] uppercase font-bold opacity-70 tracking-widest">{opt.subtitle}</div>
                    <div className="text-xl font-serif italic">{opt.title}</div>
                  </div>
                  <div className="p-4 space-y-4 flex-grow">
                    {rooms.map(r => (
                      <div key={r.id} className="flex justify-between items-center border-b border-gray-50 pb-2 last:border-0">
                        <span className="text-xs text-gray-500">{r.name}</span>
                        <span className="font-mono text-sm font-medium">{formatCurrency(opt.costs[r.id])}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 bg-gray-50 border-t border-gray-100">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-bold text-gray-400">Total</span>
                      <span className="font-mono text-sm font-bold">{formatCurrency((Object.values(opt.costs) as number[]).reduce((a, b) => a + b, 0))}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Explainer Section */}
            <div className="bg-orange-50 border border-orange-100 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-orange-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Info size={16} />
                Methodology Notes
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-orange-900 uppercase tracking-tighter">Option 1 Logic</h4>
                  <p className="text-xs text-orange-800/80 leading-relaxed">
                    Rooms are capped at their individual cap (or the global cap if none is set). The remaining cost is distributed among uncapped rooms based on their relative square footage.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-orange-900 uppercase tracking-tighter">Option 3 Logic</h4>
                  <p className="text-xs text-orange-800/80 leading-relaxed">
                    A hybrid approach that blends a flat fee (equal split) with square footage weighting. The slider is automatically restricted to prevent Room 1 from exceeding the {formatCurrency(rentCap)} threshold.
                  </p>
                </div>
              </div>
            </div>

          </section>
        </div>

        {/* Footer */}
        <footer className="pt-12 pb-8 border-t border-black/5 text-center">
          <p className="text-[10px] uppercase font-bold text-gray-400 tracking-[0.2em]">
            Fair Share Algorithm v2.4 • Precision Calculation Engine
          </p>
        </footer>
      </div>

      {/* Add/Edit Room Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 shadow-xl w-full max-w-sm mx-4">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-6">
              {editingRoom ? 'Edit Room' : 'Add Room'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Room Name</label>
                <input
                  type="text"
                  value={modalForm.name}
                  onChange={e => setModalForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  placeholder="e.g. Room 5 (Small)"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Square Footage</label>
                <input
                  type="number"
                  value={modalForm.sqFt}
                  onChange={e => setModalForm(p => ({ ...p, sqFt: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 font-mono text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  placeholder="e.g. 120"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Rent Cap (optional)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="number"
                    value={modalForm.cap}
                    onChange={e => setModalForm(p => ({ ...p, cap: e.target.value }))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-10 pr-4 font-mono text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                    placeholder="Leave blank to use global cap"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveRoom}
                className="flex-1 py-2 rounded-lg bg-orange-600 text-white text-sm font-bold hover:bg-orange-700 transition-colors"
              >
                {editingRoom ? 'Save Changes' : 'Add Room'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}