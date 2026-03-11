import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2, CheckCircle2, FileText, Search, Save, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function TestResultsTab({ selectedYear, lockedCenterId }: { selectedYear: string, lockedCenterId?: string }) {
    const { userData } = useAuth();
    const [centers, setCenters] = useState<any[]>([]);
    const [selectedCenter, setSelectedCenter] = useState(lockedCenterId || '');
    const [selectedTest, setSelectedTest] = useState('Test 1');
    const [selectedSubject, setSelectedSubject] = useState('Science');
    const [loading, setLoading] = useState(true);

    // Data for selected center
    const [students, setStudents] = useState<any[]>([]);
    const [testMarks, setTestMarks] = useState<Record<string, string>>({}); // studentId -> mark

    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    // Options
    const [testOptions, setTestOptions] = useState<string[]>(['Test 1', 'Test 2', 'Test 3']);
    const [isAddingTest, setIsAddingTest] = useState(false);
    const [newTestName, setNewTestName] = useState('');
    const subjectOptions = ['Science', 'Mathematics'];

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

    // Fetch students and existing test marks when center/test/subject changes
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
                if (studentsError) {
                    console.error("Error fetching students:", studentsError);
                }
                setStudents(studentsData || []);

                try {
                    // Fetch existing test results
                    const { data: resultsData, error: resultsError } = await supabase
                        .from('test_results')
                        .select('*')
                        .eq('center_id', selectedCenter)
                        .eq('test_name', selectedTest)
                        .eq('subject', selectedSubject);

                    if (resultsError) throw resultsError;

                    let existingMarks: Record<string, string> = {};
                    (resultsData || []).forEach((r: any) => {
                        existingMarks[r.student_id] = r.marks.toString();
                    });
                    setTestMarks(existingMarks);
                } catch (e: any) {
                    console.error("Error fetching test results (table might not exist yet):", e);
                    setTestMarks({});
                }

            } catch (error) {
                console.error("Error in generic fetch data for test tab:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedCenter, selectedTest, selectedSubject]);

    const handleMarkChange = (studentId: string, value: string) => {
        setTestMarks(prev => ({ ...prev, [studentId]: value }));
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');
        try {
            const recordsToUpsert = Object.keys(testMarks)
                .filter(studentId => testMarks[studentId] !== '')
                .map(studentId => ({
                    student_id: studentId,
                    center_id: selectedCenter,
                    test_name: selectedTest,
                    subject: selectedSubject,
                    marks: parseFloat(testMarks[studentId])
                }));

            if (recordsToUpsert.length > 0) {
                const { error: recordsError } = await supabase
                    .from('test_results')
                    .upsert(recordsToUpsert, { onConflict: 'student_id, test_name, subject' });

                if (recordsError) throw recordsError;
            }

            setMessage('Test marks saved successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error: any) {
            console.error("Error saving test results:", error);
            setMessage(error.message?.includes('relation "public.test_results" does not exist')
                ? 'Error: test_results table does not exist. Please run the SQL migration first.'
                : 'Error saving test results.');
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
                        <label className="block text-sm font-bold text-gray-700 mb-2">Test Name</label>
                        {isAddingTest ? (
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newTestName}
                                    onChange={(e) => setNewTestName(e.target.value)}
                                    placeholder="e.g. Midterm"
                                    className="flex-1 border border-gray-300 rounded-xl p-3 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
                                    autoFocus
                                />
                                <button
                                    onClick={() => {
                                        if (newTestName.trim() && !testOptions.includes(newTestName.trim())) {
                                            setTestOptions(prev => [...prev, newTestName.trim()]);
                                            setSelectedTest(newTestName.trim());
                                        }
                                        setIsAddingTest(false);
                                        setNewTestName('');
                                    }}
                                    className="px-4 py-2 bg-[#0D1B2A] text-white rounded-xl text-sm font-bold hover:bg-[#1a2d45]"
                                >
                                    Add
                                </button>
                                <button
                                    onClick={() => {
                                        setIsAddingTest(false);
                                        setNewTestName('');
                                    }}
                                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-300"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <select
                                    value={selectedTest}
                                    onChange={(e) => setSelectedTest(e.target.value)}
                                    className="flex-1 border border-gray-300 rounded-xl p-3 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
                                >
                                    {testOptions.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                                <button
                                    onClick={() => setIsAddingTest(true)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-200 shadow-sm border border-gray-200"
                                    title="Add New Test"
                                >
                                    +
                                </button>
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
                        <select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
                        >
                            {subjectOptions.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {selectedCenter ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-[#1A6FA8]" />
                            Enter Marks: {selectedSubject} - {selectedTest}
                        </h3>
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-bold bg-white px-3 py-1 rounded-full border border-gray-200">
                                {students.length} Students
                            </span>
                        </div>
                    </div>

                    {loading ? (
                        <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
                    ) : students.length === 0 ? (
                        <div className="p-8 text-center text-gray-500 text-sm">No students found for this center.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="text-gray-400 border-b border-gray-100">
                                        <th className="pb-3 pt-3 px-6 font-semibold">Student Name</th>
                                        <th className="pb-3 pt-3 px-6 font-semibold">Grade</th>
                                        <th className="pb-3 pt-3 px-6 font-semibold text-right">Marks (out of 100)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 max-h-[500px]">
                                    {students.map(student => (
                                        <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-3 px-6 font-medium text-gray-900">
                                                {student.name}
                                                <div className="text-xs text-gray-500 font-normal">Code: {student.access_code}</div>
                                            </td>
                                            <td className="py-3 px-6">{student.grade}</td>
                                            <td className="py-3 px-6 text-right">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    value={testMarks[student.id] || ''}
                                                    onChange={(e) => handleMarkChange(student.id, e.target.value)}
                                                    className="w-24 border border-gray-300 rounded-lg p-2 text-sm text-right focus:ring-[#0D1B2A] focus:border-[#0D1B2A] inline-block"
                                                    placeholder="—"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                    <p className="text-gray-500">Please select a center to enter marks.</p>
                </div>
            )}

            {selectedCenter && (
                <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm sticky bottom-6">
                    <div className="text-sm font-medium">
                        {message && (
                            <span className={message.includes('Error') ? "text-red-500 flex items-center gap-1" : "text-emerald-600 flex items-center gap-1"}>
                                {message.includes('Error') ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                                {message}
                            </span>
                        )}
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving || loading}
                        className="flex items-center gap-2 px-6 py-2.5 bg-[#0D1B2A] text-white rounded-xl text-sm font-bold hover:bg-[#1a2d45] transition-colors shadow-sm disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save Results
                    </button>
                </div>
            )}
        </div>
    );
}
