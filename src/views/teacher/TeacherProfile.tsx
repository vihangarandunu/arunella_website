import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import { GraduationCap, MapPin, Calendar, Clock, Loader2 } from 'lucide-react';

export default function TeacherProfile() {
  const { userData, loading: authLoading } = useAuth();
  const [visits, setVisits] = useState<any[]>([]);
  const [centers, setCenters] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!userData || (userData.role !== 'teacher' && userData.role !== 'cic')) {
        setLoading(false);
        return;
      }

      try {
        // Fetch teacher visits
        const { data: visitsData, error: visitsError } = await supabase
          .from('teacher_visits')
          .select('*')
          .eq('teacher_id', userData.uid)
          .eq('status', 'confirmed')
          .order('date', { ascending: false });

        if (visitsError) throw visitsError;
        setVisits(visitsData || []);

        // Fetch centers to map center_id to center name
        if (visitsData && visitsData.length > 0) {
          const centerIds = [...new Set(visitsData.map((v: any) => v.center_id))];

          const { data: centersData, error: centersError } = await supabase
            .from('centers')
            .select('*')
            .in('id', centerIds);

          if (centersError) throw centersError;

          const centersMap: Record<string, any> = {};
          (centersData || []).forEach(c => {
            centersMap[c.id] = c;
          });
          setCenters(centersMap);
        }
      } catch (error) {
        console.error("Error fetching teacher profile data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading) {
      fetchProfileData();
    }
  }, [userData, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#F4A228]" />
      </div>
    );
  }

  if (!userData || (userData.role !== 'teacher' && userData.role !== 'cic')) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="text-4xl mb-4">👨‍🏫</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
        <p className="text-gray-500">You must be logged in as a teacher or CIC to view this page.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50 p-6 lg:p-12 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#F4A228]/10 to-[#E05C1A]/10 rounded-full blur-3xl -mr-20 -mt-20"></div>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#0D1B2A] to-[#1a2d45] flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {userData.name.charAt(0)}
            </div>
            <div className="text-center md:text-left flex-1">
              <h1 className="text-3xl font-black text-gray-900 mb-2">{userData.name}</h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-sm text-gray-600">
                <span className="flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-full font-medium">
                  <GraduationCap className="w-4 h-4" />
                  {userData.regNo || 'No Reg No'}
                </span>
                {userData.batch && (
                  <span className="flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-full font-medium">
                    <Calendar className="w-4 h-4" />
                    Batch {userData.batch}
                  </span>
                )}
              </div>
            </div>
            <div className="bg-[#F4A228]/10 text-[#E05C1A] px-4 py-3 rounded-2xl text-center min-w-[120px]">
              <div className="text-3xl font-black">{visits.length}</div>
              <div className="text-xs font-bold uppercase tracking-wider mt-1">Total Visits</div>
            </div>
          </div>
        </div>

        {/* Teaching History */}
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#F4A228]" />
          Teaching History
        </h2>

        {visits.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
            <div className="text-5xl mb-4 opacity-50">🏫</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No visits recorded yet</h3>
            <p className="text-gray-500 max-w-sm mx-auto">
              When a Center In-Charge marks your attendance at a school, it will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visits.map((visit) => {
              const center = centers[visit.center_id];
              return (
                <div key={visit.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#0D1B2A]/5 flex items-center justify-center shrink-0">
                      <School className="w-6 h-6 text-[#0D1B2A]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{center?.name || 'Unknown Center'}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {center?.location || 'Unknown Location'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-1 border-t sm:border-t-0 pt-4 sm:pt-0 border-gray-100">
                    <div className="text-sm font-bold text-gray-900 bg-gray-50 px-3 py-1.5 rounded-lg">
                      {new Date(visit.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                    <div className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                      Attendance Confirmed
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Add School icon since it wasn't imported at the top
function School(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 22v-4a2 2 0 1 0-4 0v4" />
      <path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2" />
      <path d="M18 5v17" />
      <path d="m4 6 8-4 8 4" />
      <path d="M6 5v17" />
      <circle cx="12" cy="9" r="2" />
    </svg>
  );
}
