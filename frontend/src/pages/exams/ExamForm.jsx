import { useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { classesService } from '../../services/api/classesService';
import { subjectsService } from '../../services/api/subjectsService';
import { useAsyncOptions } from '../../hooks/useAsyncOptions';

const EMPTY_FORM = { classId: '', subjectId: '', examType: '', examDate: '', maxMark: '', semester: '' };

// Reused by both the "Create Exam" and "Edit Exam" dialogs.
// examType and semester are free text — no fixed list has been specified,
// so the backend stays the source of truth for valid values.
// `serverErrors` holds field-level messages from the backend once
// examsService is connected.
export default function ExamForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});

  const classes = useAsyncOptions(
    () => classesService.getClasses({}),
    (c) => ({ value: c.id, label: `${c.gradeLevel} - ${c.section} (${c.academicYear})` })
  );
  const subjects = useAsyncOptions(
    () => subjectsService.getSubjects({}),
    (s) => ({ value: s.id, label: s.name })
  );

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.classId) errors.classId = 'A class is required';
    if (!form.subjectId) errors.subjectId = 'A subject is required';
    if (!form.examType.trim()) errors.examType = 'Exam type is required';
    if (!form.examDate) errors.examDate = 'Exam date is required';
    if (!form.maxMark) errors.maxMark = 'Maximum mark is required';
    if (!form.semester.trim()) errors.semester = 'Semester is required';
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
        label="Subject"
        name="subjectId"
        options={subjects.options}
        placeholder={subjects.loading ? 'Loading subjects...' : 'Select a subject'}
        value={form.subjectId}
        onChange={handleChange('subjectId')}
        error={error('subjectId')}
        disabled={subjects.loading || Boolean(subjects.error)}
        required
      />
      {subjects.error && <p className="-mt-3 text-sm text-red-600">{subjects.error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Exam Type"
          name="examType"
          placeholder="e.g. Midterm, Final, Quiz"
          value={form.examType}
          onChange={handleChange('examType')}
          error={error('examType')}
          required
        />
        <Input
          label="Semester"
          name="semester"
          placeholder="e.g. Semester 1"
          value={form.semester}
          onChange={handleChange('semester')}
          error={error('semester')}
          required
        />
        <Input
          label="Exam Date"
          type="date"
          name="examDate"
          value={form.examDate}
          onChange={handleChange('examDate')}
          error={error('examDate')}
          required
        />
        <Input
          label="Maximum Mark"
          type="number"
          min="0"
          name="maxMark"
          value={form.maxMark}
          onChange={handleChange('maxMark')}
          error={error('maxMark')}
          required
        />
      </div>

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
