import { useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import { classesService } from '../../services/api/classesService';
import { studentsService } from '../../services/api/studentsService';
import { useAsyncOptions } from '../../hooks/useAsyncOptions';

const STATUS_OPTIONS = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
];

const EMPTY_FORM = { classId: '', studentId: '', date: '', status: 'present', notes: '' };

// Reused by both the "Record Attendance" and "Edit Attendance" dialogs.
// The teacher relationship is not part of this form — it is attached from
// the authenticated session when submitting (see AttendanceListPage).
// `serverErrors` holds field-level messages from the backend once
// attendanceService is connected.
export default function AttendanceForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});

  const classes = useAsyncOptions(
    () => classesService.getClasses({}),
    (c) => ({ value: c.id, label: `${c.gradeLevel} - ${c.section} (${c.academicYear})` })
  );
  const students = useAsyncOptions(
    () => studentsService.getStudents({}),
    (s) => ({ value: s.id, label: `${s.fullName} (${s.nationalId})` })
  );

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.classId) errors.classId = 'A class is required';
    if (!form.studentId) errors.studentId = 'A student is required';
    if (!form.date) errors.date = 'A date is required';
    return errors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    onSubmit(form);
  };

  const error = (field) => fieldErrors[field] || serverErrors[field];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Select
        label="Class"
        name="classId"
        options={classes.options}
        placeholder={classes.loading ? 'Loading classes...' : 'Select a class'}
        value={form.classId}
        onChange={handleChange('classId')}
        error={error('classId')}
        disabled={classes.loading || Boolean(classes.error)}
        required
      />
      {classes.error && <p className="-mt-3 text-sm text-red-600">{classes.error}</p>}

      <Select
        label="Student"
        name="studentId"
        options={students.options}
        placeholder={students.loading ? 'Loading students...' : 'Select a student'}
        value={form.studentId}
        onChange={handleChange('studentId')}
        error={error('studentId')}
        disabled={students.loading || Boolean(students.error)}
        required
      />
      {students.error && <p className="-mt-3 text-sm text-red-600">{students.error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Date"
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange('date')}
          error={error('date')}
          required
        />
        <Select
          label="Status"
          name="status"
          options={STATUS_OPTIONS}
          value={form.status}
          onChange={handleChange('status')}
          error={error('status')}
          required
        />
      </div>

      <Textarea
        label="Notes"
        name="notes"
        value={form.notes}
        onChange={handleChange('notes')}
        error={error('notes')}
      />

      <div className="mt-2 flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          Save
        </Button>
      </div>
    </form>
  );
}
