import React, { useState } from 'react';
import { Search, TrendingUp, TrendingDown, Minus, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '../../supabase';
import { cn } from '../../lib/utils';

export default function StudentPortal() {
  const [accessCode, setAccessCode] = useState('');
  const [showReport, setShowReport] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [student, setStudent] = useState<any>(null);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [tests, setTests] = useState<string[]>(['Test 1', 'Test 2', 'Test 3']); // default columns

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessCode.trim()) return;

    setLoading(true);
    setError('');

    try {
      // 1. Fetch student
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .select('*, centers(*)')
        .eq('access_code', accessCode.trim().toUpperCase())
        .maybeSingle();

      if (studentError || !studentData) {
        throw new Error('Student not found with this access code.');
      }

      setStudent(studentData);

      // 2. Fetch test results
      try {
        const { data: resultsData, error: resultsError } = await supabase
          .from('test_results')
          .select('*')
          .eq('student_id', studentData.id);

        if (resultsError) throw resultsError;
        setTestResults(resultsData || []);

        // Extract unique subjects and test names
        const uniqueSubjects = [...new Set((resultsData || []).map((r: any) => r.subject))] as string[];
        const uniqueTests = [...new Set((resultsData || []).map((r: any) => r.test_name))] as string[];

        if (uniqueSubjects.length > 0) setSubjects(uniqueSubjects);
        else setSubjects([]);

        if (uniqueTests.length > 0) setTests(uniqueTests.sort());
        else setTests(['Test 1', 'Test 2', 'Test 3']);

      } catch (err) {
        console.error("Test results fetch error (table may not exist):", err);
        setTestResults([]);
        setSubjects([]);
      }

      setShowReport(true);
    } catch (err: any) {
      setError(err.message || 'Error occurred while fetching data.');
    } finally {
      setLoading(false);
    }
  };

  const getMarkForSubjectAndTest = (subject: string, testName: string) => {
    const result = testResults.find(r => r.subject === subject && r.test_name === testName);
    return result ? parseFloat(result.marks) : null;
  };

  const getSubjectAverage = (subject: string) => {
    const marks = testResults.filter(r => r.subject === subject).map(r => parseFloat(r.marks));
    if (marks.length === 0) return null;
    return (marks.reduce((a, b) => a + b, 0) / marks.length).toFixed(1);
  };

  const getTrend = (subject: string) => {
    // Basic trend logic based on chronological tests (Test 1 -> Test 2 -> Test 3 etc.)
    const sortedResults = [...testResults]
      .filter(r => r.subject === subject)
      .sort((a, b) => a.test_name.localeCompare(b.test_name)); // simple alphabetical sort

    if (sortedResults.length < 2) return null;

    const latest = parseFloat(sortedResults[sortedResults.length - 1].marks);
    const previous = parseFloat(sortedResults[sortedResults.length - 2].marks);

    if (latest > previous) return 'up';
    if (latest < previous) return 'down';
    return 'flat';
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 w-full">
      <div className="mb-10">
        <h1 className="text-4xl font-black font-serif text-gray-900 mb-2">Student Grade Portal</h1>
        <p className="text-gray-500">Enter your access code provided by your Center In-Charge to view your report</p>
      </div>

      {!showReport ? (
        <div className="max-w-md bg-white rounded-2xl p-8 border border-gray-100 shadow-sm relative">
          <form onSubmit={handleSearch}>
            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">Student Access Code</label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder="e.g. STU-A1B2C3"
                  disabled={loading}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-[#0D1B2A] focus:border-transparent outline-none transition-all font-mono uppercase"
                />
              </div>
              {error && (
                <div className="mt-3 flex items-center gap-2 text-sm text-red-500 font-medium">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={loading || !accessCode.trim()}
              className="w-full h-14 flex items-center justify-center bg-gradient-to-br from-[#F4A228] to-[#E05C1A] text-white rounded-xl font-bold shadow-lg shadow-[#F4A228]/20 hover:scale-[1.02] transition-transform disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'View My Report'}
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-xl shadow-gray-200/50">
          <div className="bg-gradient-to-br from-[#0D1B2A] to-[#1a3a5c] p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />

            <div className="text-sm text-white/60 font-medium mb-2 uppercase tracking-wider">Student Report — {student?.centers?.name || 'Unknown Centre'}</div>
            <div className="text-3xl font-black font-serif mb-2">{student?.name}</div>
            <div className="text-sm text-[#F9C96B] font-medium">Grade {student?.grade} · {student?.centers?.program_year || 'Current'} Programme</div>

            <button
              onClick={() => {
                setShowReport(false);
                setAccessCode('');
              }}
              className="absolute top-8 right-8 text-white/50 hover:text-white text-sm font-medium underline underline-offset-4"
            >
              Logout
            </button>
          </div>

          <div className="p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Academic Performance</h3>

            {testResults.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <p className="text-gray-500 font-medium text-sm">No test results have been published for you yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b-2 border-gray-100">
                      <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Subject</th>
                      {tests.map(test => (
                        <th key={test} className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{test}</th>
                      ))}
                      <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Avg</th>
                      <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Trend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {subjects.map(subject => {
                      const avg = getSubjectAverage(subject);
                      const avgNum = avg ? parseFloat(avg) : 0;
                      const trend = getTrend(subject);

                      return (
                        <tr key={subject} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-4 px-4 font-bold text-gray-900">{subject}</td>
                          {tests.map(test => {
                            const mark = getMarkForSubjectAndTest(subject, test);
                            return (
                              <td key={test} className="py-4 px-4 text-gray-600 font-medium">
                                {mark !== null ? mark : '—'}
                              </td>
                            );
                          })}
                          <td className={cn(
                            "py-4 px-4 font-black",
                            avgNum >= 75 ? "text-[#27AE60]" : avgNum >= 50 ? "text-[#F4A228]" : avgNum > 0 ? "text-[#E74C3C]" : "text-gray-400"
                          )}>
                            {avg || '—'}
                          </td>
                          <td className="py-4 px-4">
                            {trend === 'up' && <TrendingUp className="w-5 h-5 text-[#27AE60]" />}
                            {trend === 'down' && <TrendingDown className="w-5 h-5 text-[#E74C3C]" />}
                            {trend === 'flat' && <Minus className="w-5 h-5 text-gray-400" />}
                            {!trend && <span className="text-gray-400">—</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
