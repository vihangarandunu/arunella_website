import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3, Bell, School, ClipboardList, Users, GraduationCap,
  FileText, TrendingUp, Calendar, Ticket, ShoppingBag, DollarSign,
  Settings, Image as ImageIcon, Download, Plus, Database, Loader2,
  MapPin, CheckCircle2, AlertCircle, Clock, QrCode
} from 'lucide-react';
import { supabase } from '../../supabase';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../lib/utils';
import AttendanceTab from '../../components/admin/AttendanceTab';
import StudentsTab from '../../components/admin/StudentsTab';
import TeacherVisitsTab from '../../components/admin/TeacherVisitsTab';
import TestResultsTab from '../../components/admin/TestResultsTab';
import EventsManagementTab from '../../components/admin/EventsManagementTab';

const SIDEBAR_ITEMS = [
  {
    label: 'Overview', items: [
      { name: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
      { name: 'Notifications', icon: <Bell className="w-4 h-4" />, badge: 3 },
    ]
  },
  {
    label: 'Centers', items: [
      { name: 'All Centers', icon: <School className="w-4 h-4" /> },
      { name: 'Attendance', icon: <ClipboardList className="w-4 h-4" /> },
      { name: 'Teacher Visits', icon: <Users className="w-4 h-4" /> },
      { name: 'Students', icon: <GraduationCap className="w-4 h-4" /> },
    ]
  },
  {
    label: 'Academics', items: [
      { name: 'Test Results', icon: <FileText className="w-4 h-4" /> },
      { name: 'Grade Reports', icon: <TrendingUp className="w-4 h-4" /> },
      { name: 'Schedule', icon: <Calendar className="w-4 h-4" /> },
    ]
  },
  {
    label: 'Fundraising', items: [
      { name: 'Events & Tickets', icon: <Ticket className="w-4 h-4" /> },
      { name: 'Shop Orders', icon: <ShoppingBag className="w-4 h-4" /> },
      { name: 'Finances', icon: <DollarSign className="w-4 h-4" /> },
    ]
  },
  {
    label: 'System', items: [
      { name: 'User Management', icon: <Users className="w-4 h-4" /> },
      { name: 'Gallery', icon: <ImageIcon className="w-4 h-4" /> },
      { name: 'Settings', icon: <Settings className="w-4 h-4" /> },
    ]
  },
];

// GradeReportsView Component definition
const GradeReportsView = ({ students, centers }: { students: any[], centers: any[] }) => {
  const [filterCenterId, setFilterCenterId] = useState('');
  const [filterGrade, setFilterGrade] = useState('');

  const uniqueGrades = useMemo(() => {
    const grades = new Set(students.map(s => s.grade).filter(Boolean));
    return Array.from(grades).sort();
  }, [students]);

  const filteredStudents = students.filter(student => {
    const matchCenter = filterCenterId ? student.center_id === filterCenterId : true;
    const matchGrade = filterGrade ? student.grade === filterGrade : true;
    return matchCenter && matchGrade;
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h3 className="font-bold text-gray-900">Grade Reports</h3>
        <div className="flex items-center gap-3">
          <select
            value={filterCenterId}
            onChange={(e) => setFilterCenterId(e.target.value)}
            className="bg-white border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-[#0D1B2A] focus:border-[#0D1B2A] block p-2"
          >
            <option value="">All Schools</option>
            {centers.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="bg-white border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-[#0D1B2A] focus:border-[#0D1B2A] block p-2"
          >
            <option value="">All Grades</option>
            {uniqueGrades.map((g: any) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <p className="text-sm text-gray-500 py-8 text-center bg-gray-50/50 rounded-xl border border-gray-50">No students match the selected filters.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-100">
                <th className="pb-3 pt-3 px-4 font-semibold">Student</th>
                <th className="pb-3 pt-3 px-4 font-semibold">Center Location</th>
                <th className="pb-3 pt-3 px-4 font-semibold">Grade</th>
                <th className="pb-3 pt-3 px-4 font-semibold text-center">Math Avg</th>
                <th className="pb-3 pt-3 px-4 font-semibold text-center">Sci Avg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 font-medium text-gray-900">{student.name}</td>
                  <td className="py-3 px-4 text-gray-500">{student.centerName}</td>
                  <td className="py-3 px-4">{student.grade}</td>
                  <td className={cn(
                    "py-3 px-4 font-bold text-center",
                    student.mathAvg === 'N/A' ? "text-gray-400 font-normal" :
                      student.mathAvg >= 75 ? "text-[#27AE60]" : student.mathAvg >= 60 ? "text-[#1A6FA8]" : "text-[#E74C3C]"
                  )}>
                    {student.mathAvg}
                  </td>
                  <td className={cn(
                    "py-3 px-4 font-bold text-center",
                    student.sciAvg === 'N/A' ? "text-gray-400 font-normal" :
                      student.sciAvg >= 75 ? "text-[#27AE60]" : student.sciAvg >= 60 ? "text-[#1A6FA8]" : "text-[#E74C3C]"
                  )}>
                    {student.sciAvg}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default function Dashboard() {
  const { userData } = useAuth();
  const [activeTab, setActiveTab] = useState('Dashboard');
  const filteredSidebarItems = useMemo(() => {
    if (userData?.role === 'admin') return SIDEBAR_ITEMS;
    if (userData?.role === 'cic') {
      return [
        {
          label: 'Center Management', items: [
            { name: 'Attendance', icon: <ClipboardList className="w-4 h-4" /> },
            { name: 'Students', icon: <GraduationCap className="w-4 h-4" /> },
            { name: 'Test Results', icon: <FileText className="w-4 h-4" /> },
          ]
        }
      ];
    }
    return [];
  }, [userData]);

  useEffect(() => {
    if (userData?.role === 'cic') {
      setActiveTab('Attendance');
    }
  }, [userData]);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');
  const [isAddCenterModalOpen, setIsAddCenterModalOpen] = useState(false);
  const [isAddingCenter, setIsAddingCenter] = useState(false);
  const [newCenterData, setNewCenterData] = useState({
    name: '',
    location: '',
    programYear: '2026',
    cicId: '',
    schedule: [] as string[],
    maleCount: 0,
    femaleCount: 0,
    attendanceRate: 0,
    testScore: 'Fair'
  });

  const [data, setData] = useState({
    centers: [] as any[],
    students: [] as any[],
    events: [] as any[],
    loading: true
  });

  const fetchDashboardData = async (year: string) => {
    setData(prev => ({ ...prev, loading: true }));
    try {
      const [centersRes, studentsRes, attendanceRes, testRes, bookingsRes] = await Promise.all([
        supabase.from('centers').select('*').eq('program_year', year),
        supabase.from('students').select('*, centers!inner(*)').eq('centers.program_year', year),
        supabase.from('student_attendance_records').select('*, attendance_sessions!inner(*)').eq('attendance_sessions.centers.program_year', year).or(`program_year.eq.${year}`, { referencedTable: 'attendance_sessions.centers' }), // Basic join to get relevant attendance
        supabase.from('test_results').select('*, centers!inner(*)').eq('centers.program_year', year),
        supabase.from('ticket_bookings').select('*').eq('status', 'pending') // Usually would be 'confirmed' but we simulate pending locally
      ]);

      // Fallback for complex joins if first attempts fail due to postgrest syntax issues
      let attendanceData = attendanceRes.data || [];
      if (attendanceRes.error) {
        // Fetch sessions first, then records
        const { data: sessions } = await supabase.from('attendance_sessions').select('id, center_id, date, centers!inner(program_year)').eq('centers.program_year', year);
        if (sessions && sessions.length > 0) {
          const sessionIds = sessions.map(s => s.id);
          const { data: records } = await supabase.from('student_attendance_records').select('*').in('session_id', sessionIds);

          attendanceData = (records || []).map(r => {
            const session = sessions.find(s => s.id === r.session_id);
            return { ...r, center_id: session?.center_id, date: session?.date };
          });
        }
      }

      let testData = testRes.data || [];
      if (testRes.error) {
        const { data: tests } = await supabase.from('test_results').select('*');
        testData = tests || [];
      }
      
      const bookingsData = bookingsRes.data || [];
      const fundsRaised = bookingsData.reduce((acc, curr) => acc + (parseFloat(curr.total_price) || 0), 0);

      const rawCenters = centersRes.data || [];
      const rawStudents = studentsRes.data || [];

      const enrichedCenters = rawCenters.map(center => {
        // Calculate Male/Female
        const centerStudents = rawStudents.filter(s => s.center_id === center.id);
        const maleCount = centerStudents.filter(s => s.gender?.toLowerCase() === 'male').length;
        const femaleCount = centerStudents.filter(s => s.gender?.toLowerCase() === 'female').length;

        // Calculate Attendance Rate
        const centerAttendance = attendanceData.filter((a: any) => a.center_id === center.id);

        let attendanceRate = 0;
        if (centerAttendance.length > 0) {
          // Get unique dates
          const dates = [...new Set(centerAttendance.map((a: any) => a.date))];

          let dailyRates: number[] = [];

          dates.forEach(date => {
            const recordsForDate = centerAttendance.filter((a: any) => a.date === date);
            const presentCount = recordsForDate.filter((a: any) => a.is_present).length;
            const totalCount = recordsForDate.length;

            if (totalCount > 0) {
              dailyRates.push(presentCount / totalCount);
            }
          });

          if (dailyRates.length > 0) {
            const avgRate = dailyRates.reduce((a, b) => a + b, 0) / dailyRates.length;
            attendanceRate = Math.round(avgRate * 100);
          }
        }

        // Calculate Test Score
        const centerTests = testData.filter((t: any) => t.center_id === center.id);
        let testScore = 'Fair';
        if (centerTests.length > 0) {
          const avgMarks = centerTests.reduce((acc: number, curr: any) => acc + parseFloat(curr.marks || 0), 0) / centerTests.length;
          if (avgMarks >= 75) testScore = 'Perfect';
          else if (avgMarks >= 60) testScore = 'Good';
          else if (avgMarks >= 40) testScore = 'Fair';
          else testScore = 'Poor';
        }

        return {
          ...center,
          maleCount,
          femaleCount,
          attendanceRate,
          testScore,
          cicId: center.coordinator_name || 'Unassigned',
          schedule: ['Saturday', 'Sunday'] // Default schedule since it's not in DB yet
        };
      });

      // Enrich students with test averages and sort
      const enrichedStudents = rawStudents.map(student => {
        const studentTests = testData.filter((t: any) => t.student_id === student.id);

        const mathTests = studentTests.filter((t: any) => t.subject?.toLowerCase() === 'mathematics');
        const sciTests = studentTests.filter((t: any) => t.subject?.toLowerCase() === 'science');

        const mathAvg = mathTests.length > 0
          ? Math.round(mathTests.reduce((acc: number, curr: any) => acc + parseFloat(curr.marks || 0), 0) / mathTests.length)
          : 'N/A';

        const sciAvg = sciTests.length > 0
          ? Math.round(sciTests.reduce((acc: number, curr: any) => acc + parseFloat(curr.marks || 0), 0) / sciTests.length)
          : 'N/A';

        const centerName = rawCenters.find(c => c.id === student.center_id)?.name || 'Unknown Center';

        return {
          ...student,
          mathAvg,
          sciAvg,
          centerName
        };
      }).sort((a, b) => {
        if (a.centerName < b.centerName) return -1;
        if (a.centerName > b.centerName) return 1;

        // If center name is equal, sort by grade
        const gradeA = parseInt(a.grade?.replace(/\D/g, '') || '0');
        const gradeB = parseInt(b.grade?.replace(/\D/g, '') || '0');
        return gradeA - gradeB;
      });

      setData({
        centers: enrichedCenters,
        students: enrichedStudents,
        events: [], // Events not migrated yet
        fundsRaised,
        loading: false
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setData(prev => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    fetchDashboardData(selectedYear);
  }, [selectedYear]);

  const handleAddCenterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingCenter(true);
    try {
      const { error } = await supabase.from('centers').insert([{
        name: newCenterData.name,
        location: newCenterData.location,
        program_year: newCenterData.programYear,
        coordinator_name: newCenterData.cicId, // Mapping cicId to coordinator_name for now
      }]);

      if (error) throw error;

      setIsAddCenterModalOpen(false);
      setNewCenterData({
        name: '', location: '', programYear: '2026', cicId: '',
        schedule: [], maleCount: 0, femaleCount: 0, attendanceRate: 0, testScore: 'Fair'
      });
      fetchDashboardData(selectedYear); // Refresh data
    } catch (error) {
      console.error("Error adding center:", error);
      alert("Failed to add center. Please check permissions.");
    } finally {
      setIsAddingCenter(false);
    }
  };

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    setSeedMessage('Seeding...');
    try {
      // Basic seeding for centers
      const { error } = await supabase.from('centers').insert([
        { name: 'Mandaramnuwara MV', location: 'Nuwara Eliya', program_year: '2025', coordinator_name: 'Amal P.' },
        { name: 'Gampaha NS', location: 'Gampaha', program_year: '2025', coordinator_name: 'Buddhika R.' },
        { name: 'Kandy Central School', location: 'Kandy', program_year: '2026', coordinator_name: 'Amal P.' },
      ]);

      if (error) throw error;

      setSeedMessage('Success!');
      fetchDashboardData(selectedYear); // Refresh data
      setTimeout(() => setSeedMessage(''), 4000);
    } catch (error: any) {
      console.error('Error seeding database:', error);
      setSeedMessage('Error: Check console');
      setTimeout(() => setSeedMessage(''), 5000);
    } finally {
      setIsSeeding(false);
    }
  };

  const locations = useMemo(() => {
    const locs = new Set(data.centers.map(c => c.location));
    return ['All', ...Array.from(locs)];
  }, [data.centers]);

  const filteredCenters = useMemo(() => {
    if (selectedLocation === 'All') return data.centers;
    return data.centers.filter(c => c.location === selectedLocation);
  }, [data.centers, selectedLocation]);

  const getScoreColor = (score: string) => {
    switch (score) {
      case 'Perfect': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Good': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Fair': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Poor': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="flex flex-1 overflow-hidden bg-[#f5f6f8]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0D1B2A] text-white flex flex-col overflow-y-auto shrink-0 hidden lg:flex">
        <div className="p-5 border-b border-white/10 mb-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F4A228] to-[#E05C1A] flex items-center justify-center font-bold text-lg mb-3">
            {userData?.name?.charAt(0) || 'A'}
          </div>
          <div className="font-semibold text-sm">{userData?.name || 'Admin User'}</div>
          <div className="inline-block mt-1 px-2 py-0.5 bg-[#F4A228]/15 text-[#F9C96B] text-[11px] rounded-full font-medium uppercase">
            {userData?.role === 'admin' ? 'Super Admin' : userData?.role || 'Admin'}
          </div>
        </div>

        <div className="flex-1 px-3 pb-6">
          {filteredSidebarItems.map((section, idx) => (
            <div key={idx} className="mb-6">
              <div className="px-3 mb-2 text-[10px] font-bold tracking-widest text-white/30 uppercase">
                {section.label}
              </div>
              {section.items.map(item => (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors text-left",
                    activeTab === item.name
                      ? "bg-[#F4A228]/10 text-[#F4A228]"
                      : "text-white/60 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <span className={cn("opacity-70", activeTab === item.name && "opacity-100")}>{item.icon}</span>
                  <span className="flex-1">{item.name}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E05C1A] text-white text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-gray-900">Program Dashboard</h1>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-white border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-[#0D1B2A] focus:border-[#0D1B2A] block p-2 font-bold shadow-sm"
              >
                <option value="2026">2026 Program</option>
                <option value="2025">2025 Program</option>
              </select>
            </div>
            <p className="text-sm text-gray-500">Viewing data for the {selectedYear} academic year</p>
          </div>
          <div className="flex items-center gap-3">
            {userData?.role === 'admin' && (
              <>
                <button
                  onClick={() => setIsAddCenterModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-[#0D1B2A] text-white rounded-xl text-sm font-medium hover:bg-[#1a2d45] transition-colors shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Add Center
                </button>
              </>
            )}
          </div>
        </div>

        {activeTab === 'Dashboard' ? (
          data.loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-[#F4A228]" />
            </div>
          ) : (
            <>
              {/* KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <KpiCard title="Active Centers" value={data.centers.length.toString()} trend="In selected year" positive icon="🏫" />
                <KpiCard title="Enrolled Students" value={data.students.length.toString()} trend="In selected year" positive icon="👨‍🎓" />
                <KpiCard title="Upcoming Events" value={data.events.length.toString()} trend="In selected year" positive icon="🎟️" />
                <KpiCard title="Funds Raised" value={`LKR ${(data as any).fundsRaised?.toLocaleString() || '0'}`} trend="From Ticket Sales" positive icon="💰" />
              </div>

              <div className="grid lg:grid-cols-2 gap-6 mb-6">
                {/* Centers List */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-gray-900">Active Centers ({selectedYear})</h3>
                    <button className="text-sm text-[#1A6FA8] font-medium hover:underline">View all</button>
                  </div>

                  {data.centers.length === 0 ? (
                    <p className="text-sm text-gray-500 py-4 text-center">No centers found for {selectedYear}.</p>
                  ) : (
                    <div className="space-y-3">
                      {data.centers.map(center => (
                        <div key={center.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                          <div>
                            <h4 className="text-sm font-bold text-gray-900">{center.name}</h4>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {center.location} · CIC: {center.coordinator_name || 'Unassigned'}
                              {center.coordinator_phone && ` (${center.coordinator_phone})`}
                            </p>
                          </div>
                          <div className="px-3 py-1 rounded-full text-xs font-bold bg-[#27AE60]/10 text-[#27AE60]">
                            Active
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Student Performance */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-gray-900">Student Roster ({selectedYear})</h3>
                    <button onClick={() => setActiveTab('Grade Reports')} className="text-sm text-[#1A6FA8] font-medium hover:underline">Full reports</button>
                  </div>

                  {data.students.length === 0 ? (
                    <p className="text-sm text-gray-500 py-4 text-center">No students found for {selectedYear}.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="text-gray-400 border-b border-gray-100">
                            <th className="pb-3 pt-3 px-4 font-semibold">Student</th>
                            <th className="pb-3 pt-3 px-4 font-semibold">Center Location</th>
                            <th className="pb-3 pt-3 px-4 font-semibold">Grade</th>
                            <th className="pb-3 pt-3 px-4 font-semibold text-center">Math Avg</th>
                            <th className="pb-3 pt-3 px-4 font-semibold text-center">Sci Avg</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 max-h-[400px]">
                          {data.students.slice(0, 5).map(student => (
                            <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                              <td className="py-3 px-4 font-medium text-gray-900">{student.name}</td>
                              <td className="py-3 px-4 text-gray-500">{student.centerName}</td>
                              <td className="py-3 px-4">{student.grade}</td>
                              <td className={cn(
                                "py-3 px-4 font-bold text-center",
                                student.mathAvg === 'N/A' ? "text-gray-400 font-normal" :
                                  student.mathAvg >= 75 ? "text-[#27AE60]" : student.mathAvg >= 60 ? "text-[#1A6FA8]" : "text-[#E74C3C]"
                              )}>
                                {student.mathAvg}
                              </td>
                              <td className={cn(
                                "py-3 px-4 font-bold text-center",
                                student.sciAvg === 'N/A' ? "text-gray-400 font-normal" :
                                  student.sciAvg >= 75 ? "text-[#27AE60]" : student.sciAvg >= 60 ? "text-[#1A6FA8]" : "text-[#E74C3C]"
                              )}>
                                {student.sciAvg}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          )
        ) : activeTab === 'All Centers' ? (
          data.loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-[#F4A228]" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 mb-6">
                {locations.map(loc => (
                  <button
                    key={loc}
                    onClick={() => setSelectedLocation(loc)}
                    className={cn(
                      "px-4 py-2 rounded-full text-sm font-medium transition-colors border",
                      selectedLocation === loc
                        ? "bg-[#0D1B2A] text-white border-[#0D1B2A]"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {loc}
                  </button>
                ))}
              </div>

              {filteredCenters.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
                  <School className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No centers found</h3>
                  <p className="text-gray-500">Try selecting a different location or year.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredCenters.map(center => (
                    <div key={center.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                      <div className="p-6 border-b border-gray-50">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900 leading-tight">{center.name}</h3>
                            <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                              <MapPin className="w-3.5 h-3.5" /> {center.location}
                            </div>
                          </div>
                          <div className={cn("px-2.5 py-1 rounded-lg text-xs font-bold border", getScoreColor(center.testScore || 'Fair'))}>
                            {center.testScore || 'Fair'} Score
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-6">
                          <div className="bg-gray-50 rounded-xl p-3">
                            <div className="text-xs text-gray-500 font-medium mb-1">Students</div>
                            <div className="text-xl font-black text-gray-900">{(center.maleCount || 0) + (center.femaleCount || 0)}</div>
                            <div className="text-[10px] text-gray-500 mt-1 flex gap-2">
                              <span>M: {center.maleCount || 0}</span>
                              <span>F: {center.femaleCount || 0}</span>
                            </div>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-3">
                            <div className="text-xs text-gray-500 font-medium mb-1">Attendance</div>
                            <div className="text-xl font-black text-gray-900">{center.attendanceRate || 0}%</div>
                            <div className="text-[10px] text-emerald-600 mt-1 font-medium">
                              Avg. Rate
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-50/50 p-4 px-6 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">CIC: {center.cicId}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">{center.schedule?.join(', ')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        ) : activeTab === 'Attendance' ? (
          <AttendanceTab selectedYear={selectedYear} lockedCenterId={userData?.role === 'cic' ? userData.centerId : undefined} />
        ) : activeTab === 'Students' ? (
          <StudentsTab selectedYear={selectedYear} lockedCenterId={userData?.role === 'cic' ? userData.centerId : undefined} />
        ) : activeTab === 'Teacher Visits' ? (
          <TeacherVisitsTab />
        ) : activeTab === 'Test Results' ? (
          <TestResultsTab selectedYear={selectedYear} lockedCenterId={userData?.role === 'cic' ? userData.centerId : undefined} />
        ) : activeTab === 'Grade Reports' ? (
          <GradeReportsView students={data.students} centers={data.centers} />
        ) : activeTab === 'Events & Tickets' ? (
          <EventsManagementTab programYear={selectedYear} />
        ) : (
          <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-6xl mb-4">🚧</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{activeTab}</h2>
            <p className="text-gray-500">This module is currently under construction.</p>
          </div>
        )}
      </main>

      {/* Add Center Modal */}
      {isAddCenterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl my-8">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Add New Center</h2>
              <button onClick={() => setIsAddCenterModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>
            <form onSubmit={handleAddCenterSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Center Name</label>
                  <input required type="text" value={newCenterData.name} onChange={e => setNewCenterData({ ...newCenterData, name: e.target.value })} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" placeholder="e.g. Kandy Central School" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input required type="text" value={newCenterData.location} onChange={e => setNewCenterData({ ...newCenterData, location: e.target.value })} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" placeholder="e.g. Kandy" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Program Year</label>
                  <select value={newCenterData.programYear} onChange={e => setNewCenterData({ ...newCenterData, programYear: e.target.value })} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]">
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">CIC Name (Center In-Charge)</label>
                  <input required type="text" value={newCenterData.cicId} onChange={e => setNewCenterData({ ...newCenterData, cicId: e.target.value })} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" placeholder="e.g. Amal P." />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Conducting Days</label>
                  <div className="flex flex-wrap gap-2">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                      <label key={day} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={newCenterData.schedule.includes(day)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewCenterData({ ...newCenterData, schedule: [...newCenterData.schedule, day] });
                            } else {
                              setNewCenterData({ ...newCenterData, schedule: newCenterData.schedule.filter(d => d !== day) });
                            }
                          }}
                          className="rounded border-gray-300 text-[#0D1B2A] focus:ring-[#0D1B2A]"
                        />
                        {day.substring(0, 3)}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Male Students</label>
                  <input type="number" min="0" value={newCenterData.maleCount} onChange={e => setNewCenterData({ ...newCenterData, maleCount: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Female Students</label>
                  <input type="number" min="0" value={newCenterData.femaleCount} onChange={e => setNewCenterData({ ...newCenterData, femaleCount: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Attendance Rate (%)</label>
                  <input type="number" min="0" max="100" value={newCenterData.attendanceRate} onChange={e => setNewCenterData({ ...newCenterData, attendanceRate: parseInt(e.target.value) || 0 })} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Test Score</label>
                  <select value={newCenterData.testScore} onChange={e => setNewCenterData({ ...newCenterData, testScore: e.target.value })} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]">
                    <option value="Perfect">Perfect</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Poor">Poor</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-gray-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsAddCenterModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={isAddingCenter} className="px-4 py-2 text-sm font-medium text-white bg-[#0D1B2A] rounded-lg hover:bg-[#1a2d45] disabled:opacity-50 flex items-center gap-2">
                  {isAddingCenter && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Center
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ title, value, trend, positive, icon }: { title: string, value: string, trend: string, positive: boolean, icon: string }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden">
      <div className="absolute top-4 right-4 text-4xl opacity-10 grayscale">{icon}</div>
      <div className="text-sm text-gray-500 font-medium mb-2">{title}</div>
      <div className="text-3xl font-black font-serif text-gray-900 mb-2">{value}</div>
      <div className={cn("text-xs font-bold", positive ? "text-[#27AE60]" : "text-[#E74C3C]")}>{trend}</div>
    </div>
  );
}
