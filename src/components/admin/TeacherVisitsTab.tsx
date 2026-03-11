import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import { Loader2, Users, MapPin, Calendar, Clock, ChevronDown, ChevronUp } from 'lucide-react';

export default function TeacherVisitsTab() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [visits, setVisits] = useState<any[]>([]);
  const [centers, setCenters] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [expandedTeacher, setExpandedTeacher] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Fetch all teachers (role: teacher or cic)
        const { data: teachersData, error: teachersError } = await supabase
          .from('users')
          .select('*')
          .in('role', ['teacher', 'cic']);
        if (teachersError) throw teachersError;
        setTeachers(teachersData || []);

        // 2. Fetch all confirmed teacher visits
        const { data: visitsData, error: visitsError } = await supabase
          .from('teacher_visits')
          .select('*')
          .eq('status', 'confirmed')
          .order('date', { ascending: false });
        if (visitsError) throw visitsError;
        setVisits(visitsData || []);

        // 3. Fetch all centers
        const { data: centersData, error: centersError } = await supabase
          .from('centers')
          .select('*');
        if (centersError) throw centersError;
        
        const centersMap: Record<string, any> = {};
        (centersData || []).forEach(d => {
          centersMap[d.id] = d;
        });
        setCenters(centersMap);

      } catch (error) {
        console.error("Error fetching teacher visits data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const toggleTeacher = (teacherId: string) => {
    if (expandedTeacher === teacherId) {
      setExpandedTeacher(null);
    } else {
      setExpandedTeacher(teacherId);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#F4A228]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1A6FA8]" />
            Teacher Visits Overview
          </h3>
          <span className="text-xs font-bold bg-white px-3 py-1 rounded-full border border-gray-200">
            {teachers.length} Teachers
          </span>
        </div>
        
        {teachers.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">No teachers found.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {teachers.map(teacher => {
              const teacherVisits = visits.filter(v => v.teacher_id === teacher.id);
              const totalVisits = teacherVisits.length;
              
              // Group visits by center
              const visitsByCenter: Record<string, any[]> = {};
              teacherVisits.forEach(v => {
                if (!visitsByCenter[v.center_id]) {
                  visitsByCenter[v.center_id] = [];
                }
                visitsByCenter[v.center_id].push(v);
              });

              const isExpanded = expandedTeacher === teacher.id;

              return (
                <div key={teacher.id} className="bg-white">
                  <div 
                    className="p-6 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleTeacher(teacher.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-[#1A6FA8]/10 flex items-center justify-center text-[#1A6FA8] font-bold">
                        {teacher.name?.charAt(0) || 'T'}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{teacher.name}</h4>
                        <p className="text-xs text-gray-500">{teacher.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-sm font-bold text-gray-900">{totalVisits}</div>
                        <div className="text-xs text-gray-500">Total Visits</div>
                      </div>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-6 pb-6 pt-2 bg-gray-50/50 border-t border-gray-50">
                      {totalVisits === 0 ? (
                        <p className="text-sm text-gray-500 text-center py-4">No visits recorded yet.</p>
                      ) : (
                        <div className="space-y-6">
                          {Object.entries(visitsByCenter).map(([centerId, centerVisits]) => {
                            const center = centers[centerId];
                            return (
                              <div key={centerId} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                                <div className="bg-gray-100/50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-[#F4A228]" />
                                    <span className="font-bold text-sm text-gray-900">
                                      {center ? `${center.name} (${center.location})` : 'Unknown Center'}
                                    </span>
                                  </div>
                                  <span className="text-xs font-bold bg-white px-2 py-1 rounded-md border border-gray-200 text-gray-600">
                                    {centerVisits.length} visits
                                  </span>
                                </div>
                                <div className="divide-y divide-gray-50">
                                  {centerVisits.map((visit, idx) => (
                                    <div key={visit.id || idx} className="px-4 py-3 flex items-center justify-between text-sm">
                                      <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1.5 text-gray-600">
                                          <Calendar className="w-4 h-4 text-gray-400" />
                                          <span>{visit.date}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-gray-600">
                                          <Clock className="w-4 h-4 text-gray-400" />
                                          <span>{visit.session}</span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
