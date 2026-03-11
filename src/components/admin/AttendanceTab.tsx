import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2, CheckCircle2, AlertCircle, Users, GraduationCap, Calendar as CalendarIcon, Search, Plus } from 'lucide-react';

export default function AttendanceTab({ selectedYear, lockedCenterId }: { selectedYear: string, lockedCenterId?: string }) {
  const { userData } = useAuth();
  const [centers, setCenters] = useState<any[]>([]);
  const [selectedCenter, setSelectedCenter] = useState(lockedCenterId || '');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSession, setSelectedSession] = useState<'AM' | 'PM'>('AM');
  const [loading, setLoading] = useState(true);
  
  // Data for selected center
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  
  // Attendance state
  const [studentAttendance, setStudentAttendance] = useState<Record<string, boolean>>({});
  const [teacherAttendance, setTeacherAttendance] = useState<Record<string, boolean>>({});
  
  // Teacher search state
  const [searchRegNo, setSearchRegNo] = useState('');
  const [searchingTeacher, setSearchingTeacher] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Add student state
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', gender: 'male', grade: '' });
  const [addingStudent, setAddingStudent] = useState(false);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Fetch centers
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

  // Fetch students, teachers, and existing attendance when center or date changes
  useEffect(() => {
    if (!selectedCenter) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch students for this center
        const { data: studentsData, error: studentsError } = await supabase
          .from('students')
          .select('*')
          .eq('center_id', selectedCenter);
        if (studentsError) throw studentsError;
        setStudents(studentsData || []);

        // Fetch existing student attendance
        const { data: attData, error: attError } = await supabase
          .from('attendance_sessions')
          .select('*, student_attendance_records(*)')
          .eq('center_id', selectedCenter)
          .eq('date', selectedDate)
          .eq('session', selectedSession)
          .maybeSingle();
        
        if (attError) throw attError;
        
        let existingStudentAtt: Record<string, boolean> = {};
        if (attData && attData.student_attendance_records) {
          attData.student_attendance_records.forEach((r: any) => {
            existingStudentAtt[r.student_id] = r.is_present;
          });
        } else {
          // Default all to false
          (studentsData || []).forEach(s => existingStudentAtt[s.id] = false);
        }
        setStudentAttendance(existingStudentAtt);

        // We no longer fetch all teachers. We only fetch teachers who already have a visit record for this date and center.
        const { data: visitsData, error: visitsError } = await supabase
          .from('teacher_visits')
          .select('*, users(*)')
          .eq('center_id', selectedCenter)
          .eq('date', selectedDate);
        
        if (visitsError) throw visitsError;
        
        const uniqueTeacherIds = [...new Set((visitsData || []).map(d => d.teacher_id))];
        
        let existingTeacherAtt: Record<string, boolean> = {};
        const teachersData: any[] = [];
        
        for (const visit of (visitsData || [])) {
          if (visit.users && !teachersData.find(t => t.id === visit.users.id)) {
            teachersData.push(visit.users);
            existingTeacherAtt[visit.users.id] = visit.status === 'confirmed';
          }
        }
        
        setTeachers(teachersData);
        setTeacherAttendance(existingTeacherAtt);

      } catch (error) {
        console.error("Error fetching attendance data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCenter, selectedDate, selectedSession]);

  const handleSearchTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchRegNo.trim()) return;
    
    setSearchingTeacher(true);
    setSearchError('');
    
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('reg_no', searchRegNo.trim())
        .maybeSingle();
      
      if (error || !data) {
        setSearchError('Teacher not found with this registration number.');
      } else {
        const teacherData = data;
        
        // Check if already in list
        if (!teachers.find(t => t.id === teacherData.id)) {
          setTeachers(prev => [...prev, teacherData]);
        }
        
        // Mark as present
        setTeacherAttendance(prev => ({ ...prev, [teacherData.id]: true }));
        setSearchRegNo('');
      }
    } catch (err) {
      console.error("Error searching teacher:", err);
      setSearchError('Error searching for teacher.');
    } finally {
      setSearchingTeacher(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.grade || !selectedCenter) return;
    
    setAddingStudent(true);
    try {
      // Generate a random 6-character alphanumeric access code
      const accessCode = 'STU-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const newStudentData = {
        name: newStudent.name,
        gender: newStudent.gender,
        grade: newStudent.grade,
        center_id: selectedCenter,
        access_code: accessCode,
      };
      
      const { data, error } = await supabase
        .from('students')
        .insert([newStudentData])
        .select()
        .single();
        
      if (error) throw error;
      
      // Update local state
      const addedStudent = data;
      setStudents(prev => [...prev, addedStudent]);
      setStudentAttendance(prev => ({ ...prev, [data.id]: false }));
      
      setShowAddStudent(false);
      setNewStudent({ name: '', gender: 'male', grade: '' });
      setMessage('Student added successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error("Error adding student:", error);
      setMessage('Error adding student.');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setAddingStudent(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      // 1. Save Student Attendance
      // First, get or create the session
      let sessionId;
      const { data: existingSession, error: sessionError } = await supabase
        .from('attendance_sessions')
        .select('id')
        .eq('center_id', selectedCenter)
        .eq('date', selectedDate)
        .eq('session', selectedSession)
        .maybeSingle();

      if (sessionError) throw sessionError;

      if (existingSession) {
        sessionId = existingSession.id;
      } else {
        const { data: newSession, error: newSessionError } = await supabase
          .from('attendance_sessions')
          .insert([{
            center_id: selectedCenter,
            date: selectedDate,
            session: selectedSession,
            marked_by: userData?.uid
          }])
          .select()
          .single();
        
        if (newSessionError) throw newSessionError;
        sessionId = newSession.id;
      }

      // Upsert student attendance records
      const recordsToUpsert = Object.keys(studentAttendance).map(studentId => ({
        session_id: sessionId,
        student_id: studentId,
        is_present: studentAttendance[studentId]
      }));

      if (recordsToUpsert.length > 0) {
        const { error: recordsError } = await supabase
          .from('student_attendance_records')
          .upsert(recordsToUpsert, { onConflict: 'session_id, student_id' });
        
        if (recordsError) throw recordsError;
      }

      // 2. Save Teacher Visits
      for (const teacherId of Object.keys(teacherAttendance)) {
        const isPresent = teacherAttendance[teacherId];
        
        if (isPresent) {
          // Check if visit exists
          const { data: existingVisit } = await supabase
            .from('teacher_visits')
            .select('id')
            .eq('center_id', selectedCenter)
            .eq('teacher_id', teacherId)
            .eq('date', selectedDate)
            .maybeSingle();

          if (existingVisit) {
            await supabase
              .from('teacher_visits')
              .update({ status: 'confirmed' })
              .eq('id', existingVisit.id);
          } else {
            await supabase
              .from('teacher_visits')
              .insert([{
                center_id: selectedCenter,
                teacher_id: teacherId,
                date: selectedDate,
                status: 'confirmed'
              }]);
          }
        } else {
          // If marked absent, set status to 'not-marked'
          const { data: existingVisit } = await supabase
            .from('teacher_visits')
            .select('id')
            .eq('center_id', selectedCenter)
            .eq('teacher_id', teacherId)
            .eq('date', selectedDate)
            .maybeSingle();

          if (existingVisit) {
            await supabase
              .from('teacher_visits')
              .update({ status: 'not-marked' })
              .eq('id', existingVisit.id);
          } else {
             await supabase
              .from('teacher_visits')
              .insert([{
                center_id: selectedCenter,
                teacher_id: teacherId,
                date: selectedDate,
                status: 'not-marked'
              }]);
          }
        }
      }

      setMessage('Attendance saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error("Error saving attendance:", error);
      setMessage('Error saving attendance.');
    } finally {
      setSaving(false);
    }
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Select Center</label>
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
            <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Session</label>
            <div className="flex bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setSelectedSession('AM')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${selectedSession === 'AM' ? 'bg-white text-[#0D1B2A] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                AM Session
              </button>
              <button
                onClick={() => setSelectedSession('PM')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${selectedSession === 'PM' ? 'bg-white text-[#0D1B2A] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                PM Session
              </button>
            </div>
          </div>
        </div>
      </div>

      {selectedCenter ? (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Students Column */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#1A6FA8]" />
                Student Attendance
              </h3>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold bg-white px-3 py-1 rounded-full border border-gray-200">
                  {students.length} Students
                </span>
                <button
                  onClick={() => setShowAddStudent(true)}
                  className="flex items-center gap-1 bg-[#1A6FA8] text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#155a8a] transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  Add Student
                </button>
              </div>
            </div>
            
            {loading ? (
              <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
            ) : students.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-sm">No students found for this center.</div>
            ) : (
              <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                {students.map(student => (
                  <div key={student.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div>
                      <div className="font-medium text-gray-900 text-sm">{student.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5">Grade {student.grade} • {student.accessCode}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={studentAttendance[student.id] || false}
                        onChange={(e) => setStudentAttendance(prev => ({ ...prev, [student.id]: e.target.checked }))}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#27AE60]"></div>
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Teachers Column */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 bg-gray-50/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#F4A228]" />
                  Teacher Visits
                </h3>
                <span className="text-xs font-bold bg-white px-3 py-1 rounded-full border border-gray-200">
                  {teachers.length} Marked
                </span>
              </div>
              
              <form onSubmit={handleSearchTeacher} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Reg No (e.g. E/24/322)"
                  value={searchRegNo}
                  onChange={(e) => setSearchRegNo(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
                />
                <button
                  type="submit"
                  disabled={searchingTeacher || !searchRegNo.trim()}
                  className="bg-[#0D1B2A] text-white px-4 rounded-xl flex items-center justify-center hover:bg-[#1a2d45] disabled:opacity-50 transition-colors"
                >
                  {searchingTeacher ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </button>
              </form>
              {searchError && <p className="text-red-500 text-xs mt-2">{searchError}</p>}
            </div>
            
            {loading ? (
              <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
            ) : teachers.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-sm">No teachers marked for this date yet. Search their Reg No to add them.</div>
            ) : (
              <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                {teachers.map(teacher => (
                  <div key={teacher.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div>
                      <div className="font-medium text-gray-900 text-sm">{teacher.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{teacher.regNo || teacher.email}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={teacherAttendance[teacher.id] || false}
                        onChange={(e) => setTeacherAttendance(prev => ({ ...prev, [teacher.id]: e.target.checked }))}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1A6FA8]"></div>
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
          <p className="text-gray-500">Please select a center to mark attendance.</p>
        </div>
      )}

      {selectedCenter && (
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm sticky bottom-6">
          <div className="text-sm font-medium">
            {message && (
              <span className={message.includes('Error') ? "text-red-500" : "text-emerald-600 flex items-center gap-1"}>
                {!message.includes('Error') && <CheckCircle2 className="w-4 h-4" />}
                {message}
              </span>
            )}
          </div>
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#0D1B2A] text-white rounded-xl text-sm font-bold hover:bg-[#1a2d45] transition-colors shadow-sm disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            Save Attendance
          </button>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Student</h3>
            <form onSubmit={handleAddStudent} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
                  placeholder="Enter student name"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Gender</label>
                <select
                  value={newStudent.gender}
                  onChange={(e) => setNewStudent({...newStudent, gender: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Grade</label>
                <input
                  type="text"
                  required
                  value={newStudent.grade}
                  onChange={(e) => setNewStudent({...newStudent, grade: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
                  placeholder="e.g. 10"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddStudent(false)}
                  className="flex-1 py-3 border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingStudent}
                  className="flex-1 py-3 bg-[#0D1B2A] text-white font-bold rounded-xl hover:bg-[#1a3a5c] transition-colors disabled:opacity-70 flex items-center justify-center"
                >
                  {addingStudent ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
