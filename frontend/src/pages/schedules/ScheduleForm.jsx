import { useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { classesService } from '../../services/api/classesService';
import { subjectsService } from '../../services/api/subjectsService';
import { teachersService } from '../../services/api/teachersService';
import { useAsyncOptions } from '../../hooks/useAsyncOptions';
import { DAYS_OF_WEEK } from '../../constants/days';

const EMPTY_FORM = { classId: '', subjectId: '', teacherId: '', day: '', period: '' };

// Reused by both the "Create Lesson" and "Edit Lesson" dialogs.
// `serverErrors` holds field-level messages from the backend (e.g. teacher or
// class double-booking) once schedulesService is connected.
export default function ScheduleForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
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
  const teachers = useAsyncOptions(
    () => teachersService.getTeachers({}),
    (t) => ({ value: t.id, label: t.fullName })
  );

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.classId) errors.classId = 'A class is required';
    if (!form.subjectId) errors.subjectId = 'A subject is required';
    if (!form.teacherId) errors.teacherId = 'A teacher is required';
    if (!form.day) errors.day = 'A day is required';
    if (!form.period) errors.period = 'A lesson/period number is required';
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

      <Select
        label="Teacher"
        name="teacherId"
        options={teachers.options}
        placeholder={teachers.loading ? 'Loading teachers...' : 'Select a teacher'}
        value={form.teacherId}
        onChange={handleChange('teacherId')}
        error={error('teacherId')}
        disabled={teachers.loading || Boolean(teachers.error)}
        required
      />
      {teachers.error && <p className="-mt-3 text-sm text-red-600">{teachers.error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Day"
          name="day"
          options={DAYS_OF_WEEK}
          placeholder="Select a day"
          value={form.day}
          onChange={handleChange('day')}
          error={error('day')}
          required
        />
        <Input
          label="Lesson / Period Number"
          type="number"
          min="1"
          name="period"
          value={form.period}
          onChange={handleChange('period')}
          error={error('period')}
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
