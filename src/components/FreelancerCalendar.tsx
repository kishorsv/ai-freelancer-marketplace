import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Video, Plus, Trash2, ArrowUpRight } from 'lucide-react';

interface MeetingEvent {
  id: string;
  title: string;
  client: string;
  date: string;
  time: string;
  duration: string;
  status: 'scheduled' | 'passed' | 'pending';
  roomUrl?: string;
}

export function FreelancerCalendar() {
  const [events, setEvents] = useState<MeetingEvent[]>([
    {
      id: 'm-1',
      title: 'LLaMA-3.1 Swarm Architecture Walkthrough',
      client: 'Sarah Jenkins (Aperture Systems)',
      date: '2026-07-22',
      time: '10:00 AM',
      duration: '45 min',
      status: 'scheduled',
      roomUrl: 'https://video.ai-studio/room-aperture-swarm'
    },
    {
      id: 'm-2',
      title: 'CUDA Tensor Core Alignment Review',
      client: 'NVIDIA DLI Proctors',
      date: '2026-07-25',
      time: '2:30 PM',
      duration: '60 min',
      status: 'scheduled',
      roomUrl: 'https://video.ai-studio/room-cuda-screening'
    }
  ]);

  const [newEvent, setNewEvent] = useState({
    title: '',
    client: '',
    date: '',
    time: '',
    duration: '30 min'
  });

  const handleAddMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.date || !newEvent.time) return;

    setEvents((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        title: newEvent.title,
        client: newEvent.client || 'General Consultation Node',
        date: newEvent.date,
        time: newEvent.time,
        duration: newEvent.duration,
        status: 'scheduled',
        roomUrl: `https://video.ai-studio/room-meeting-${Date.now()}`
      }
    ]);

    setNewEvent({
      title: '',
      client: '',
      date: '',
      time: '',
      duration: '30 min'
    });

    alert('Your consultation event is synchronized and locked into the technical schedule index.');
  };

  return (
    <div className="space-y-6" id="freelancer-calendar-panel">
      {/* Header */}
      <div>
        <h3 className="text-sm font-black text-white uppercase tracking-tight">Interview & Consultation Schedule</h3>
        <p className="text-xs text-white/50 font-mono mt-0.5">Control live video screenings, smart contract review calls, and proctored technical evaluations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Event List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
              Scheduled Calendar Events
            </h4>

            <div className="space-y-3">
              {events.map((evt) => (
                <div key={evt.id} className="p-4 bg-[#050505] border border-white/10 rounded-[16px] hover:border-neon-green/20 transition flex justify-between items-center flex-wrap gap-4 group">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse"></span>
                      <h5 className="text-xs font-bold text-white uppercase tracking-tight">{evt.title}</h5>
                    </div>
                    <p className="text-[11px] text-white/60 font-mono">{evt.client}</p>

                    <div className="flex gap-4 text-[10px] font-mono text-white/40">
                      <span className="flex items-center gap-1"><CalendarIcon className="w-3.5 h-3.5 text-neon-green" /> {evt.date}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {evt.time} ({evt.duration})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 ml-auto sm:ml-0">
                    {evt.roomUrl && (
                      <a
                        href={evt.roomUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-3 bg-neon-green hover:bg-emerald-400 text-black font-mono font-bold text-[9px] uppercase tracking-wider rounded-none transition flex items-center gap-1"
                      >
                        <Video className="w-3.5 h-3.5" /> Launch Video <ArrowUpRight className="w-2.5 h-2.5" />
                      </a>
                    )}
                    <button
                      onClick={() => setEvents((prev) => prev.filter((item) => item.id !== evt.id))}
                      className="text-white/20 hover:text-rose-500 transition opacity-0 group-hover:opacity-100 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Add Event Panel */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4 h-fit">
          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
            Synchronize Call Node
          </h4>

          <form onSubmit={handleAddMeeting} className="space-y-3.5 font-mono text-xs">
            <div>
              <label className="block text-[9px] text-white/40 uppercase tracking-wider mb-1">Meeting Purpose</label>
              <input
                type="text"
                required
                placeholder="e.g. Model Serving review"
                value={newEvent.title}
                onChange={(e) => setNewEvent((prev) => ({ ...prev, title: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[12px] px-3 py-2 text-xs text-white outline-none focus:border-neon-green"
              />
            </div>

            <div>
              <label className="block text-[9px] text-white/40 uppercase tracking-wider mb-1">Client/Institution Node</label>
              <input
                type="text"
                placeholder="e.g. Acme Corp AI Systems"
                value={newEvent.client}
                onChange={(e) => setNewEvent((prev) => ({ ...prev, client: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[12px] px-3 py-2 text-xs text-white outline-none focus:border-neon-green"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] text-white/40 uppercase tracking-wider mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={newEvent.date}
                  onChange={(e) => setNewEvent((prev) => ({ ...prev, date: e.target.value }))}
                  className="w-full bg-[#050505] border border-white/10 rounded-[12px] px-3 py-2 text-xs text-neon-green outline-none focus:border-neon-green"
                />
              </div>

              <div>
                <label className="block text-[9px] text-white/40 uppercase tracking-wider mb-1">Time</label>
                <input
                  type="text"
                  required
                  placeholder="10:00 AM"
                  value={newEvent.time}
                  onChange={(e) => setNewEvent((prev) => ({ ...prev, time: e.target.value }))}
                  className="w-full bg-[#050505] border border-white/10 rounded-[12px] px-3 py-2 text-xs text-white outline-none focus:border-neon-green"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-neon-green hover:bg-emerald-400 text-black font-bold uppercase text-[10px] tracking-widest rounded-[12px] transition"
            >
              Commit Consultation Call
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
