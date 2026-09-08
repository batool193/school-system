import { useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { studentsService } from '../../services/api/studentsService';
import { classesService } from '../../services/api/classesService';
import { useAsyncOptions } from '../../hooks/useAsyncOptions';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const EMPTY_FORM = { studentId: '', classId: '', academicYear: '', status: 'active' };

// Reused by both the "Register Student" and "Edit Enrollment" dialogs.
// `serverErrors` holds field-level messages from the backend once
// enrollmentsService is connected.
export default function EnrollmentForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});

  const students = useAsyncOptions(
    () => studentsService.getStudents({}),
    (s) => ({ value: s.id, label: `${s.fullName} (${s.nationalId})` })
  );
  const classes = useAsyncOptions(
    () => classesService.getClasses({}),
    (c) => ({ value: c.id, label: `${c.gradeLevel} - ${c.section} (${c.academicYear})` })
  );

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.studentId) errors.studentId = 'A student is required';
    if (!form.classId) errors.classId = 'A class is required';
    if (!form.academicYear.trim()) errors.academicYear = 'Academic year is required';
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

      <Input
        label="Academic Year"
        name="academicYear"
        placeholder="e.g. 2025-2026"
        value={form.academicYear}
        onChange={handleChange('academicYear')}
        error={error('academicYear')}
        required
      />

      <Select
        label="Enrollment Status"
        name="status"
        options={STATUS_OPTIONS}
        value={form.status}
        onChange={handleChange('status')}
        error={error('status')}
        required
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
