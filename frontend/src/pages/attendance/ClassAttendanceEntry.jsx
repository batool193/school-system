import { useEffect, useState } from 'react';
import Select from '../../components/common/Select';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import { classesService } from '../../services/api/classesService';
import { enrollmentsService } from '../../services/api/enrollmentsService';
import { attendanceService } from '../../services/api/attendanceService';
import { useAuth } from '../../hooks/useAuth';

const STATUS_OPTIONS = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
];

const today = () => new Date().toISOString().slice(0, 10);

// Lets a teacher pick a class and a date, then mark present/absent (with an
// optional note) for every enrolled student in one pass. No roster is faked
// while the backend is disconnected — the table only appears once
// enrollmentsService actually returns enrollments.
export default function ClassAttendanceEntry({ onSaved }) {
  const { user } = useAuth();

  const [classes, setClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [classesError, setClassesError] = useState(null);

  const [classId, setClassId] = useState('');
  const [date, setDate] = useState(today());

  const [roster, setRoster] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState(null);

  const [entries, setEntries] = useState({}); // studentId -> { status, notes }
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    let active = true;
    setClassesLoading(true);
    classesService
      .getClasses({})
      .then((data) => {
        if (active) setClasses(data);
      })
      .catch((err) => {
        if (active) setClassesError(err.message || 'Failed to load classes');
      })
      .finally(() => {
        if (active) setClassesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!classId) {
      setRoster([]);
      return;
    }
    let active = true;
    setRosterLoading(true);
    setRosterError(null);
    setEntries({});
    enrollmentsService
      .getEnrollments({ classId, status: 'active' })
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
  }, [classId]);

  const updateEntry = (studentId, field, value) => {
    setEntries((prev) => ({
      ...prev,
      [studentId]: { status: 'present', notes: '', ...prev[studentId], [field]: value },
    }));
  };

  const handleSaveAll = async () => {
    if (!date) {
      setSaveError('Select a date before saving.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      for (const enrollment of roster) {
        const entry = entries[enrollment.studentId] || { status: 'present', notes: '' };
        // eslint-disable-next-line no-await-in-loop
        await attendanceService.createAttendance({
          classId,
          studentId: enrollment.studentId,
          teacherId: user?.id,
          date,
          status: entry.status,
          notes: entry.notes,
        });
      }

      setEntries({});
      onSaved?.();
    } catch (err) {
      setSaveError(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <h2 className="text-sm font-semibold text-slate-800">Record Attendance</h2>
      <p className="mt-1 text-sm text-slate-500">Select a class and date to mark attendance for the roster.</p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:max-w-lg sm:grid-cols-2">
        <Select
          label="Class"
          options={classes.map((c) => ({ value: c.id, label: `${c.gradeLevel} - ${c.section} (${c.academicYear})` }))}
          placeholder={classesLoading ? 'Loading classes...' : 'Select a class'}
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          disabled={classesLoading || Boolean(classesError)}
        />
        <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      {classesError && <p className="mt-1 text-sm text-red-600">{classesError}</p>}

      {classId && (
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
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {roster.map((enrollment) => (
                      <tr key={enrollment.id}>
                        <td className="px-4 py-3 text-sm text-slate-900">{enrollment.student?.fullName}</td>
                        <td className="px-4 py-3">
                          <Select
                            options={STATUS_OPTIONS}
                            className="w-36"
                            value={entries[enrollment.studentId]?.status ?? 'present'}
                            onChange={(e) => updateEntry(enrollment.studentId, 'status', e.target.value)}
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
                  Save Attendance
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
