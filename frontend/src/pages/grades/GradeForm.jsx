import { useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import { examsService } from '../../services/api/examsService';
import { studentsService } from '../../services/api/studentsService';
import { useAsyncOptions } from '../../hooks/useAsyncOptions';

const EMPTY_FORM = { examId: '', studentId: '', score: '', notes: '' };

// Reused by both the "Add Grade" and "Edit Grade" dialogs.
// The teacher relationship is not part of this form — it is attached from
// the authenticated session when submitting (see GradesListPage).
// `serverErrors` holds field-level messages from the backend once
// gradesService is connected.
export default function GradeForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});

  const exams = useAsyncOptions(
    () => examsService.getExams({}),
    (e) => ({ value: e.id, label: `${e.subject?.name || 'Exam'} - ${e.examType} (${e.semester})` })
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
    if (!form.examId) errors.examId = 'An exam is required';
    if (!form.studentId) errors.studentId = 'A student is required';
    if (form.score === '' || form.score === null) errors.score = 'Score is required';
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
        label="Exam"
        name="examId"
        options={exams.options}
        placeholder={exams.loading ? 'Loading exams...' : 'Select an exam'}
        value={form.examId}
        onChange={handleChange('examId')}
        error={error('examId')}
        disabled={exams.loading || Boolean(exams.error)}
        required
      />
      {exams.error && <p className="-mt-3 text-sm text-red-600">{exams.error}</p>}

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

      <Input
        label="Score"
        type="number"
        min="0"
        name="score"
        value={form.score}
        onChange={handleChange('score')}
        error={error('score')}
        required
      />

      <Textarea
        label="Performance Notes"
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
