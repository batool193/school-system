import { useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import FormSection from '../../components/forms/FormSection';

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const EMPTY_FORM = {
  fullName: '',
  nationalId: '',
  dateOfBirth: '',
  gender: '',
  guardianName: '',
  guardianRelationship: '',
  guardianPhone: '',
  guardianEmail: '',
  address: '',
  status: 'active',
};

// Reused by both the "Add Student" and "Edit Student" dialogs.
// `serverErrors` holds field-level messages from the backend (e.g. Laravel's
// 422 validation response, including national-ID uniqueness) once
// studentsService is connected.
export default function StudentForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.fullName.trim()) errors.fullName = 'Full name is required';
    if (!form.nationalId.trim()) errors.nationalId = 'National ID is required';
    if (!form.dateOfBirth) errors.dateOfBirth = 'Date of birth is required';
    if (!form.guardianName.trim()) errors.guardianName = 'Guardian name is required';
    if (!form.guardianPhone.trim()) errors.guardianPhone = 'Guardian phone is required';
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
      <FormSection title="Student Information">
        <Input
          label="Full Name"
          name="fullName"
          value={form.fullName}
          onChange={handleChange('fullName')}
          error={error('fullName')}
          required
        />
        <Input
          label="National ID"
          name="nationalId"
          value={form.nationalId}
          onChange={handleChange('nationalId')}
          error={error('nationalId')}
          required
        />
        <Input
          label="Date of Birth"
          type="date"
          name="dateOfBirth"
          value={form.dateOfBirth}
          onChange={handleChange('dateOfBirth')}
          error={error('dateOfBirth')}
          required
        />
        <Select
          label="Gender"
          name="gender"
          options={GENDER_OPTIONS}
          placeholder="Select gender"
          value={form.gender}
          onChange={handleChange('gender')}
          error={error('gender')}
        />
      </FormSection>

      <FormSection title="Guardian Information">
        <Input
          label="Guardian Name"
          name="guardianName"
          value={form.guardianName}
          onChange={handleChange('guardianName')}
          error={error('guardianName')}
          required
        />
        <Input
          label="Relationship to Student"
          name="guardianRelationship"
          value={form.guardianRelationship}
          onChange={handleChange('guardianRelationship')}
          error={error('guardianRelationship')}
        />
      </FormSection>

      <FormSection title="Contact Information">
        <Input
          label="Guardian Phone"
          name="guardianPhone"
          value={form.guardianPhone}
          onChange={handleChange('guardianPhone')}
          error={error('guardianPhone')}
          required
        />
        <Input
          label="Guardian Email"
          type="email"
          name="guardianEmail"
          value={form.guardianEmail}
          onChange={handleChange('guardianEmail')}
          error={error('guardianEmail')}
        />
        <div className="sm:col-span-2">
          <Input
            label="Address"
            name="address"
            value={form.address}
            onChange={handleChange('address')}
            error={error('address')}
          />
        </div>
      </FormSection>

      <FormSection title="Status">
        <Select
          label="Status"
          name="status"
          options={STATUS_OPTIONS}
          value={form.status}
          onChange={handleChange('status')}
          error={error('status')}
          required
        />
      </FormSection>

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
