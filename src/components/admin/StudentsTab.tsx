import { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2, GraduationCap, Calendar as CalendarIcon, FileText, Check, X } from 'lucide-react';

export default function StudentsTab({ selectedYear, lockedCenterId }: { selectedYear: string, lockedCenterId?: string }) {
  const { userData } = useAuth();
  const [centers, setCenters] = useState<any[]>([]);
  const [selectedCenter, setSelectedCenter] = useState(lockedCenterId || '');
  const [loading, setLoading] = useState(true);
  
  const [students, setStudents] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [testMarks, setTestMarks] = useState<any[]>([]);
  
  const [selectedDate, setSelectedDate] = useState<string>('');
  
  useEffect(() => {
    const fetchCenters = async () => {
      setLoading(true);
      try {
        let query = supabase.from('centers').select('*');
        if (lockedCenterId) {
          query = query.eq('id', lockedCenterId);
        } else {
          query = query.eq('program_year', selectedYear);
        }
        
        const { data, error } = await query;
        if (error) throw error;
        
        setCenters(data || []);
        if (data && data.length > 0 && !lockedCenterId) {
          setSelectedCenter(data[0].id);
        } else if (lockedCenterId) {
          setSelectedCenter(lockedCenterId);
        } else {
          setSelectedCenter('');
        }
      } catch (error) {
        console.error("Error fetching centers:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCenters();
  }, [selectedYear, lockedCenterId]);

  useEffect(() => {
    if (!selectedCenter) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch students
        const { data: studentsData, error: studentsError } = await supabase
          .from('students')
          .select('*')
          .eq('center_id', selectedCenter);
        if (studentsError) throw studentsError;
        setStudents(studentsData || []);

        // Fetch attendance sessions and records
        const { data: sessionsData, error: sessionsError } = await supabase
          .from('attendance_sessions')
          .select('*, student_attendance_records(*)')
          .eq('center_id', selectedCenter);
        if (sessionsError) throw sessionsError;
        
        // Transform to match previous structure
        const attData = (sessionsData || []).map(session => {
          const records: Record<string, boolean> = {};
          session.student_attendance_records.forEach((r: any) => {
            records[r.student_id] = r.is_present;
          });
          return {
            id: session.id,
            date: session.date,
            session: session.session,
            records
          };
        });
        
        setAttendanceRecords(attData);
        
        // Set default selected date to the most recent attendance date
        if (attData.length > 0) {
          const dates = [...new Set(attData.map((a: any) => a.date))].sort().reverse();
          setSelectedDate(dates[0] as string);
        } else {
          setSelectedDate('');
        }

        // Test marks not migrated to Supabase yet, keep empty
        setTestMarks([]);

      } catch (error) {
        console.error("Error fetching student data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCenter]);

  // Extract unique dates and test names
  const availableDates = Array.from(new Set<string>(attendanceRecords.map(a => a.date as string))).sort().reverse();
  const availableTests = Array.from(new Set<string>(testMarks.map(t => t.testName as string))).sort();

  // Helper to get attendance for a student on the selected date
  const getStudentAttendance = (studentId: string) => {
    if (!selectedDate) return null;
    // Find all records for this date (could be AM and PM)
    const recordsForDate = attendanceRecords.filter(a => a.date === selectedDate);
    if (recordsForDate.length === 0) return null;
    
    // If they were present in any session, consider them present, or show AM/PM
    const amRecord = recordsForDate.find(a => a.session === 'AM');
    const pmRecord = recordsForDate.find(a => a.session === 'PM');
    
    const presentAM = amRecord?.records?.[studentId] || false;
    const presentPM = pmRecord?.records?.[studentId] || false;
    
    return { presentAM, presentPM, hasAM: !!amRecord, hasPM: !!pmRecord };
  };

  // Helper to get test mark for a student
  const getStudentTestMark = (studentId: string, testName: string) => {
    const testRecord = testMarks.find(t => t.testName === testName);
    if (!testRecord || !testRecord.marks) return '-';
    return testRecord.marks[studentId] || '-';
  };

  if (loading && centers.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#F4A228]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Select Center (School)</label>
            <select 
              value={selectedCenter}
              onChange={(e) => setSelectedCenter(e.target.value)}
              disabled={!!lockedCenterId}
              className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A] disabled:bg-gray-100 disabled:opacity-70"
            >
              {centers.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.location})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Attendance Date</label>
            <select 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
            >
              <option value="">Select a date...</option>
              {availableDates.map(date => (
                <option key={date} value={date}>{date}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {selectedCenter ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#1A6FA8]" />
              Students Overview
            </h3>
            <span className="text-xs font-bold bg-white px-3 py-1 rounded-full border border-gray-200">
              {students.length} Students
            </span>
          </div>
          
          {loading ? (
            <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
          ) : students.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No students found for this center.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500">
                    <th className="p-4 font-bold">Student Name</th>
                    <th className="p-4 font-bold">Grade</th>
                    <th className="p-4 font-bold">Access Code</th>
                    <th className="p-4 font-bold text-center">
                      Attendance {selectedDate ? `(${selectedDate})` : ''}
                    </th>
                    {availableTests.map(test => (
                      <th key={test} className="p-4 font-bold text-center">{test}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-sm">
                  {students.map(student => {
                    const att = getStudentAttendance(student.id);
                    return (
                      <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="p-4 font-medium text-gray-900">{student.name}</td>
                        <td className="p-4 text-gray-500">{student.grade}</td>
                        <td className="p-4 text-gray-500 font-mono text-xs">{student.access_code}</td>
                        <td className="p-4">
                          {att ? (
                            <div className="flex flex-col items-center gap-1 text-xs">
                              {att.hasAM && (
                                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${att.presentAM ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                  {att.presentAM ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />} AM
                                </span>
                              )}
                              {att.hasPM && (
                                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${att.presentPM ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                  {att.presentPM ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />} PM
                                </span>
                              )}
                              {!att.hasAM && !att.hasPM && <span className="text-gray-400">-</span>}
                            </div>
                          ) : (
                            <div className="text-center text-gray-400">-</div>
                          )}
                        </td>
                        {availableTests.map(test => (
                          <td key={test} className="p-4 text-center font-medium text-gray-700">
                            {getStudentTestMark(student.id, test)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
          <p className="text-gray-500">Please select a center to view students.</p>
        </div>
      )}
    </div>
  );
}
