import React, { useState } from 'react';
import { Home, ClipboardList, Users, BarChart3, User, Bell, ChevronLeft, Check, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function MobileApp() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="flex-1 bg-gray-100 flex items-center justify-center p-6">
      <div className="w-[320px] h-[650px] bg-[#0D1B2A] rounded-[40px] p-3 shadow-2xl relative overflow-hidden flex flex-col">
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-[#0D1B2A] rounded-b-2xl z-20" />
        
        {/* Screen */}
        <div className="flex-1 bg-white rounded-[30px] overflow-hidden flex flex-col relative">
          
          {/* Status Bar */}
          <div className="h-7 flex items-center justify-between px-6 text-[10px] font-bold text-gray-500 z-10 relative bg-transparent">
            <span>9:41</span>
            <div className="flex gap-1">
              <span>●●●</span>
              <span>📶</span>
              <span>🔋</span>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto pb-16">
            {activeTab === 'home' && <CicHome />}
            {activeTab === 'attendance' && <AttendanceMarking />}
          </div>

          {/* Bottom Nav */}
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-between px-2 pt-2 pb-4">
            <NavBtn icon={<Home className="w-5 h-5" />} label="Home" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
            <NavBtn icon={<ClipboardList className="w-5 h-5" />} label="Attend." active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} />
            <NavBtn icon={<Users className="w-5 h-5" />} label="Students" />
            <NavBtn icon={<BarChart3 className="w-5 h-5" />} label="Reports" />
            <NavBtn icon={<User className="w-5 h-5" />} label="Profile" />
          </div>
        </div>
      </div>
      
      <div className="ml-12 max-w-sm hidden md:block">
        <h2 className="text-3xl font-black font-serif text-gray-900 mb-4">Mobile App Preview</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          The Arunella mobile app is designed for Center In-Charges (CICs) and Representatives to manage operations on the go.
        </p>
        <ul className="space-y-4 text-sm font-medium text-gray-700">
          <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-[#F4A228]" /> Offline-first attendance marking</li>
          <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-[#F4A228]" /> Teacher visit logging</li>
          <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-[#F4A228]" /> Real-time alerts for reps</li>
          <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-[#F4A228]" /> Student roster management</li>
        </ul>
        <div className="mt-8 p-4 bg-blue-50 text-blue-800 rounded-xl text-sm border border-blue-100">
          <strong>Interactive Demo:</strong> Click the "Attend." icon in the bottom navigation to view the attendance marking screen.
        </div>
      </div>
    </div>
  );
}

function CicHome() {
  return (
    <div>
      <div className="bg-gradient-to-br from-[#0D1B2A] to-[#1a3a5c] p-5 text-white pt-2">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="text-xs text-white/70 mb-1">Good morning, <b className="text-[#F9C96B]">Amal</b> 👋</div>
            <div className="font-bold text-lg">Kandy Central</div>
          </div>
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
        </div>
        
        <div className="flex gap-2">
          <div className="flex-1 bg-white/10 rounded-xl p-3 text-center">
            <div className="text-xl font-black text-[#F4A228]">22</div>
            <div className="text-[10px] text-white/60 font-medium uppercase tracking-wider mt-1">Students</div>
          </div>
          <div className="flex-1 bg-white/10 rounded-xl p-3 text-center">
            <div className="text-xl font-black text-[#4ade80]">Sun</div>
            <div className="text-[10px] text-white/60 font-medium uppercase tracking-wider mt-1">Today</div>
          </div>
          <div className="flex-1 bg-[#F4A228]/20 border border-[#F4A228]/30 rounded-xl p-3 text-center">
            <div className="text-xl font-black text-[#F4A228]">AM</div>
            <div className="text-[10px] text-white/60 font-medium uppercase tracking-wider mt-1">Pending</div>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-gradient-to-br from-[#F4A228] to-[#E05C1A] text-white rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-center shadow-md shadow-[#F4A228]/20">
            <ClipboardList className="w-6 h-6" />
            <span className="text-xs font-bold">Mark AM Attendance</span>
          </div>
          <div className="bg-gradient-to-br from-[#1A6FA8] to-[#1a3a5c] text-white rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-center shadow-md shadow-[#1A6FA8]/20">
            <Users className="w-6 h-6" />
            <span className="text-xs font-bold">Log Teacher Visit</span>
          </div>
          <div className="bg-gray-50 text-gray-800 border border-gray-100 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-center">
            <FileText className="w-6 h-6" />
            <span className="text-xs font-bold">Enter Test Marks</span>
          </div>
          <div className="bg-gray-50 text-gray-800 border border-gray-100 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-center">
            <GraduationCap className="w-6 h-6" />
            <span className="text-xs font-bold">Student List</span>
          </div>
        </div>

        <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Recent Activity</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-10 h-10 rounded-lg bg-[#27AE60]/10 text-[#27AE60] flex items-center justify-center shrink-0">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-gray-900">AM Attendance — Saturday</div>
              <div className="text-[10px] text-gray-500 mt-0.5">20/22 present · 7 Mar</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-10 h-10 rounded-lg bg-[#1A6FA8]/10 text-[#1A6FA8] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-gray-900">Science Test Results</div>
              <div className="text-[10px] text-gray-500 mt-0.5">Entered by Amal · 1 Mar</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AttendanceMarking() {
  const [session, setSession] = useState('AM');
  const [attendance, setAttendance] = useState<Record<number, boolean>>({
    1: true, 2: true, 3: false, 4: true, 5: true
  });

  const toggleStatus = (id: number, status: boolean) => {
    setAttendance(prev => ({ ...prev, [id]: status }));
  };

  const presentCount = Object.values(attendance).filter(Boolean).length;
  const absentCount = Object.values(attendance).filter(v => v === false).length;

  return (
    <div className="flex flex-col h-full">
      <div className="bg-gradient-to-br from-[#1A6FA8] to-[#0D1B2A] p-5 text-white pt-2">
        <div className="flex items-center gap-3 mb-2">
          <ChevronLeft className="w-5 h-5" />
          <h3 className="font-bold text-sm">Morning Attendance</h3>
        </div>
        <p className="text-[10px] text-white/70 ml-8">Kandy Central School · Sun 8 Mar 2026</p>
      </div>

      <div className="flex gap-2 p-3 bg-gray-50 border-b border-gray-200">
        <button 
          onClick={() => setSession('AM')}
          className={cn("flex-1 py-2 rounded-lg text-xs font-bold transition-colors border", session === 'AM' ? "bg-[#0D1B2A] text-white border-[#0D1B2A]" : "bg-white text-gray-600 border-gray-200")}
        >
          Morning Session
        </button>
        <button 
          onClick={() => setSession('PM')}
          className={cn("flex-1 py-2 rounded-lg text-xs font-bold transition-colors border", session === 'PM' ? "bg-[#0D1B2A] text-white border-[#0D1B2A]" : "bg-white text-gray-600 border-gray-200")}
        >
          Afternoon Session
        </button>
      </div>

      <div className="flex justify-between px-4 py-3 bg-[#fff8ed] border-b border-[#fdecc8] text-[11px]">
        <span className="text-gray-700">✅ Present: <b className="text-gray-900">{presentCount}</b></span>
        <span className="text-gray-700">❌ Absent: <b className="text-gray-900">{absentCount}</b></span>
        <span className="text-gray-700">⏳ Pending: <b className="text-gray-900">{5 - presentCount - absentCount}</b></span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <StudentRow id={1} name="Kumara Perera" initials="KP" color="bg-[#4fb3e8]" status={attendance[1]} onToggle={toggleStatus} />
        <StudentRow id={2} name="Amali Silva" initials="AS" color="bg-[#27ae60]" status={attendance[2]} onToggle={toggleStatus} />
        <StudentRow id={3} name="Roshan Bandara" initials="RB" color="bg-[#e74c3c]" status={attendance[3]} onToggle={toggleStatus} />
        <StudentRow id={4} name="Nimali Fernando" initials="NF" color="bg-[#8e44ad]" status={attendance[4]} onToggle={toggleStatus} />
        <StudentRow id={5} name="Sahan Kumara" initials="SK" color="bg-[#e05c1a]" status={attendance[5]} onToggle={toggleStatus} />
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        <button className="w-full py-3.5 rounded-xl bg-gradient-to-br from-[#F4A228] to-[#E05C1A] text-white font-bold text-xs shadow-lg shadow-[#F4A228]/20">
          Submit {session} Attendance ✓
        </button>
      </div>
    </div>
  );
}

function StudentRow({ id, name, initials, color, status, onToggle }: any) {
  return (
    <div className="flex items-center gap-3 p-2 border-b border-gray-50 last:border-0">
      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0", color)}>
        {initials}
      </div>
      <div className="flex-1 text-xs font-bold text-gray-900">{name}</div>
      <div className="flex gap-1 shrink-0">
        <button 
          onClick={() => onToggle(id, true)}
          className={cn("w-8 h-8 rounded-lg flex items-center justify-center border transition-colors", status === true ? "bg-[#27AE60] border-[#27AE60] text-white" : "bg-white border-gray-200 text-gray-400")}
        >
          <Check className="w-4 h-4" />
        </button>
        <button 
          onClick={() => onToggle(id, false)}
          className={cn("w-8 h-8 rounded-lg flex items-center justify-center border transition-colors", status === false ? "bg-[#E74C3C] border-[#E74C3C] text-white" : "bg-white border-gray-200 text-gray-400")}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function NavBtn({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex-1 flex flex-col items-center gap-1 py-1 transition-colors",
        active ? "text-[#0D1B2A]" : "text-gray-400 hover:text-gray-600"
      )}
    >
      {icon}
      <span className="text-[9px] font-bold">{label}</span>
      {active && <div className="w-1 h-1 rounded-full bg-[#F4A228] mt-0.5" />}
    </button>
  );
}

// Missing icons for MobileApp
function FileText(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>;
}

function GraduationCap(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>;
}
