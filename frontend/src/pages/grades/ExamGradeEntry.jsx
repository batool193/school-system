import { useEffect, useState } from 'react';
import Select from '../../components/common/Select';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import { examsService } from '../../services/api/examsService';
import { enrollmentsService } from '../../services/api/enrollmentsService';
import { gradesService } from '../../services/api/gradesService';
import { useAuth } from '../../hooks/useAuth';

// Lets a teacher pick an exam, then enter scores/notes for every student
// enrolled in that exam's class in one pass, instead of one form per student.
// No student roster is faked while the backend is disconnected — the roster
// table only appears once enrollmentsService actually returns enrollments.
export default function ExamGradeEntry({ onSaved }) {
  const { user } = useAuth();

  const [exams, setExams] = useState([]);
  const [examsLoading, setExamsLoading] = useState(true);
  const [examsError, setExamsError] = useState(null);

  const [examId, setExamId] = useState('');
  const [roster, setRoster] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState(null);

  const [entries, setEntries] = useState({}); // studentId -> { score, notes }
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    let active = true;
    setExamsLoading(true);
    examsService
      .getExams({})
      .then((data) => {
        if (active) setExams(data);
      })
      .catch((err) => {
        if (active) setExamsError(err.message || 'Failed to load exams');
      })
      .finally(() => {
        if (active) setExamsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedExam = exams.find((e) => String(e.id) === String(examId));

  useEffect(() => {
    if (!selectedExam) {
      setRoster([]);
      return;
    }
    let active = true;
    setRosterLoading(true);
    setRosterError(null);
    setEntries({});
    enrollmentsService
      .getEnrollments({ classId: selectedExam.classId, status: 'active' })
      .then((data) => {
        if (active) setRoster(data);
      })
      .catch((err) => {
        if (active) setRosterError(err.message || 'Failed to load class roster');
      })
      .finally(() => {
        if (active) setRosterLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedExam]);

  const updateEntry = (studentId, field, value) => {
    setEntries((prev) => ({ ...prev, [studentId]: { ...prev[studentId], [field]: value } }));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const rows = roster
        .map((enrollment) => ({ enrollment, entry: entries[enrollment.studentId] }))
        .filter((row) => row.entry?.score !== undefined && row.entry?.score !== '');

      if (rows.length === 0) {
        setSaveError('Enter a score for at least one student before saving.');
        return;
      }

      for (const row of rows) {
        // eslint-disable-next-line no-await-in-loop
        await gradesService.createGrade({
          examId: selectedExam.id,
          studentId: row.enrollment.studentId,
          teacherId: user?.id,
          score: row.entry.score,
          notes: row.entry.notes || '',
        });
      }

      setEntries({});
      onSaved?.();
    } catch (err) {
      setSaveError(err.message || 'Failed to save grades');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <h2 className="text-sm font-semibold text-slate-800">Grade Entry</h2>
      <p className="mt-1 text-sm text-slate-500">Select an exam to record scores for its class roster.</p>

      <div className="mt-4 max-w-sm">
        <Select
          label="Exam"
          options={exams.map((e) => ({
            value: e.id,
            label: `${e.subject?.name || 'Exam'} - ${e.examType} (${e.semester})`,
          }))}
          placeholder={examsLoading ? 'Loading exams...' : 'Select an exam'}
          value={examId}
          onChange={(e) => setExamId(e.target.value)}
          disabled={examsLoading || Boolean(examsError)}
        />
        {examsError && <p className="mt-1 text-sm text-red-600">{examsError}</p>}
      </div>

      {selectedExam && (
        <div className="mt-4">
          {rosterLoading && <LoadingState message="Loading class roster..." />}
          {!rosterLoading && rosterError && <ErrorState message={rosterError} />}
          {!rosterLoading && !rosterError && roster.length === 0 && (
            <EmptyState title="No enrolled students found" message="This class has no active enrollments yet." />
          )}

          {!rosterLoading && !rosterError && roster.length > 0 && (
            <>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Student</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Score</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Performance Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {roster.map((enrollment) => (
                      <tr key={enrollment.id}>
                        <td className="px-4 py-3 text-sm text-slate-900">{enrollment.student?.fullName}</td>
                        <td className="px-4 py-3">
                          <Input
                            type="number"
                            min="0"
                            className="w-24"
                            value={entries[enrollment.studentId]?.score ?? ''}
                            onChange={(e) => updateEntry(enrollment.studentId, 'score', e.target.value)}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Input
                            value={entries[enrollment.studentId]?.notes ?? ''}
                            onChange={(e) => updateEntry(enrollment.studentId, 'notes', e.target.value)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {saveError && <p className="mt-3 text-sm text-red-600">{saveError}</p>}

              <div className="mt-4 flex justify-end">
                <Button loading={saving} onClick={handleSaveAll}>
                  Save All Grades
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
