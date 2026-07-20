import React, { useState } from 'react';
import { Clock, Globe, Save, Calendar, CheckSquare } from 'lucide-react';

export function FreelancerAvailability() {
  const [status, setStatus] = useState<'available' | 'on-session' | 'busy' | 'offline'>('available');
  const [timezone, setTimezone] = useState('UTC-5 (EST) New York');
  const [weeklyTargetHours, setWeeklyTargetHours] = useState(35);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeslots = ['09:00 - 12:00', '13:00 - 15:00', '15:00 - 17:00', '18:00 - 20:00'];

  // Keep grid of active slots
  const [activeSlots, setActiveSlots] = useState<Record<string, boolean>>({
    'Monday-09:00 - 12:00': true,
    'Monday-13:00 - 15:00': true,
    'Tuesday-13:00 - 15:00': true,
    'Wednesday-09:00 - 12:00': true,
    'Wednesday-15:00 - 17:00': true,
    'Thursday-13:00 - 15:00': true,
    'Friday-09:00 - 12:00': true,
  });

  const toggleSlot = (day: string, slot: string) => {
    const key = `${day}-${slot}`;
    setActiveSlots((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSaveAvailability = () => {
    alert('Your availability parameters, timezone bindings, and weekly calendar slots have been securely committed.');
  };

  return (
    <div className="space-y-6" id="freelancer-availability-panel">
      {/* Header */}
      <div>
        <h3 className="text-sm font-black text-white uppercase tracking-tight">Vetted Availability Protocol</h3>
        <p className="text-xs text-white/50 font-mono mt-0.5">Determine current hiring availability parameters and synchronize your weekly booking slots.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Availability controls */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-5 h-fit">
          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
            Availability Status
          </h4>

          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setStatus('available')}
                className={`p-3 rounded-[12px] text-xs font-mono font-bold uppercase tracking-wider text-left border transition flex items-center justify-between ${
                  status === 'available' ? 'bg-neon-green/10 border-neon-green text-neon-green' : 'bg-[#050505] border-white/10 text-white/40 hover:text-white'
                }`}
              >
                <span>Available for Hire</span>
                <span className="w-2.5 h-2.5 rounded-full bg-neon-green animate-pulse"></span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('on-session')}
                className={`p-3 rounded-[12px] text-xs font-mono font-bold uppercase tracking-wider text-left border transition flex items-center justify-between ${
                  status === 'on-session' ? 'bg-amber-400/10 border-amber-400 text-amber-400' : 'bg-[#050505] border-white/10 text-white/40 hover:text-white'
                }`}
              >
                <span>Active On Contract</span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('busy')}
                className={`p-3 rounded-[12px] text-xs font-mono font-bold uppercase tracking-wider text-left border transition flex items-center justify-between ${
                  status === 'busy' ? 'bg-rose-500/10 border-rose-500 text-rose-500' : 'bg-[#050505] border-white/10 text-white/40 hover:text-white'
                }`}
              >
                <span>Busy / High Load</span>
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Target Workload per Week</label>
              <div className="flex gap-2 items-center bg-[#050505] border border-white/10 rounded-[16px] px-3 py-2.5">
                <Clock className="w-4 h-4 text-neon-green" />
                <input
                  type="number"
                  value={weeklyTargetHours}
                  onChange={(e) => setWeeklyTargetHours(Number(e.target.value))}
                  className="bg-transparent font-mono text-xs text-white outline-none w-16"
                />
                <span className="text-[10px] font-mono text-white/50 uppercase">hours / week</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Primary Location & Timezone</label>
              <div className="flex gap-2 items-center bg-[#050505] border border-white/10 rounded-[16px] px-3 py-2.5">
                <Globe className="w-4 h-4 text-neon-green" />
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="bg-transparent font-mono text-xs text-neon-green outline-none w-full"
                >
                  <option className="bg-black text-white">UTC-5 (EST) New York</option>
                  <option className="bg-black text-white">UTC+0 (GMT) London</option>
                  <option className="bg-black text-white">UTC+8 (SGT) Singapore</option>
                  <option className="bg-black text-white">UTC+1 (CET) Berlin</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSaveAvailability}
              className="w-full py-3 bg-neon-green hover:bg-emerald-400 text-black font-bold uppercase tracking-widest text-xs rounded-[16px] transition flex items-center justify-center gap-2 mt-4"
            >
              <Save className="w-4 h-4" /> Save Telemetry
            </button>
          </div>
        </div>

        {/* Weekly schedule grids */}
        <div className="lg:col-span-2 bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">Consultation Scheduling Grid</h4>
            <span className="text-[9px] font-mono text-white/40 uppercase">Click blocks to toggle slots</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[10px] text-white border-collapse">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-2.5 text-white/40 font-bold uppercase">Time Slot</th>
                  {days.map((d) => (
                    <th key={d} className="py-2.5 px-2 text-white/40 font-bold uppercase text-center">{d.slice(0, 3)}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {timeslots.map((slot) => (
                  <tr key={slot}>
                    <td className="py-3 text-white/60 font-bold">{slot}</td>
                    {days.map((day) => {
                      const key = `${day}-${slot}`;
                      const isActive = activeSlots[key];
                      return (
                        <td key={day} className="py-3 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => toggleSlot(day, slot)}
                            className={`w-7 h-7 rounded-[8px] border transition-all duration-300 mx-auto flex items-center justify-center ${
                              isActive ? 'bg-neon-green/20 border-neon-green text-neon-green' : 'bg-transparent border-white/10 text-white/25 hover:border-white/30'
                            }`}
                          >
                            {isActive ? '✓' : ''}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-white/[0.01] border border-white/5 rounded-[16px] text-[11px] font-mono text-white/50 leading-relaxed">
            <span className="font-bold text-white uppercase block mb-1">Integrations Enabled:</span>
            Clients booking calls via the "Browse Experts" page are auto-restricted to the verified green slots matching your committed slots index.
          </div>
        </div>
      </div>
    </div>
  );
}
