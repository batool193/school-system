import { useEffect, useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { teachersService } from '../../services/api/teachersService';

const EMPTY_FORM = { gradeLevel: '', section: '', branch: '', academicYear: '', capacity: '', teacherId: '' };

// Reused by both the "Add Class" and "Edit Class" dialogs.
// `serverErrors` holds field-level messages from the backend (e.g. Laravel's
// 422 validation response, including the grade/section/branch/year
// uniqueness rule) once classesService is connected.
export default function ClassForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});

  const [teacherOptions, setTeacherOptions] = useState([]);
  const [teachersLoading, setTeachersLoading] = useState(true);
  const [teachersError, setTeachersError] = useState(null);

  useEffect(() => {
    let active = true;
    setTeachersLoading(true);
    setTeachersError(null);
    teachersService
      .getTeachers({})
      .then((teachers) => {
        if (active) setTeacherOptions(teachers.map((t) => ({ value: t.id, label: t.fullName })));
      })
      .catch((err) => {
        if (active) setTeachersError(err.message || 'Failed to load teachers');
      })
      .finally(() => {
        if (active) setTeachersLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.gradeLevel.trim()) errors.gradeLevel = 'Grade/level is required';
    if (!form.section.trim()) errors.section = 'Section is required';
    if (!form.academicYear.trim()) errors.academicYear = 'Academic year is required';
    if (!form.capacity) errors.capacity = 'Capacity is required';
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
          label="Grade / Level"
          name="gradeLevel"
          value={form.gradeLevel}
          onChange={handleChange('gradeLevel')}
          error={error('gradeLevel')}
          required
        />
        <Input
          label="Section"
          name="section"
          value={form.section}
          onChange={handleChange('section')}
          error={error('section')}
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
          label="Academic Year"
          name="academicYear"
          placeholder="e.g. 2025-2026"
          value={form.academicYear}
          onChange={handleChange('academicYear')}
          error={error('academicYear')}
          required
        />
        <Input
          label="Capacity"
          type="number"
          min="1"
          name="capacity"
          value={form.capacity}
          onChange={handleChange('capacity')}
          error={error('capacity')}
          required
        />
        <Select
          label="Assigned Teacher"
          name="teacherId"
          options={teacherOptions}
          placeholder={teachersLoading ? 'Loading teachers...' : 'Select a teacher'}
          value={form.teacherId}
          onChange={handleChange('teacherId')}
          error={error('teacherId')}
          disabled={teachersLoading || Boolean(teachersError)}
        />
      </div>
      {teachersError && <p className="text-sm text-red-600">{teachersError}</p>}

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
