import { useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';

const TYPE_OPTIONS = [
  { value: 'required', label: 'Required' },
  { value: 'optional', label: 'Optional' },
];

const EMPTY_FORM = {
  name: '',
  grade: '',
  branch: '',
  weeklyHours: '',
  maxMark: '',
  passingMark: '',
  type: 'required',
};

// Reused by both the "Add Subject" and "Edit Subject" dialogs.
// Grade/branch are kept as free text since no grade/branch master-data
// endpoint has been provided yet — swap for a backend-driven select once one is.
// `serverErrors` holds field-level messages from the backend once
// subjectsService is connected.
export default function SubjectForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Subject name is required';
    if (!form.grade.trim()) errors.grade = 'Grade is required';
    if (!form.weeklyHours) errors.weeklyHours = 'Weekly hours is required';
    if (!form.maxMark) errors.maxMark = 'Maximum mark is required';
    if (!form.passingMark) errors.passingMark = 'Passing mark is required';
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Subject Name"
          name="name"
          value={form.name}
          onChange={handleChange('name')}
          error={error('name')}
          required
        />
        <Select
          label="Subject Type"
          name="type"
          options={TYPE_OPTIONS}
          value={form.type}
          onChange={handleChange('type')}
          error={error('type')}
          required
        />
        <Input
          label="Associated Grade"
          name="grade"
          value={form.grade}
          onChange={handleChange('grade')}
          error={error('grade')}
          required
        />
        <Input
          label="Academic Branch"
          name="branch"
          value={form.branch}
          onChange={handleChange('branch')}
          error={error('branch')}
        />
        <Input
          label="Weekly Hours"
          type="number"
          min="0"
          name="weeklyHours"
          value={form.weeklyHours}
          onChange={handleChange('weeklyHours')}
          error={error('weeklyHours')}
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
        <Input
          label="Passing Mark"
          type="number"
          min="0"
          name="passingMark"
          value={form.passingMark}
          onChange={handleChange('passingMark')}
          error={error('passingMark')}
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
