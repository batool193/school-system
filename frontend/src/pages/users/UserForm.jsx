import { useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { ROLES } from '../../constants/roles';

const ROLE_OPTIONS = [
  { value: ROLES.ADMIN, label: 'Admin' },
  { value: ROLES.TEACHER, label: 'Teacher' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const EMPTY_FORM = { name: '', email: '', role: ROLES.TEACHER, status: 'active' };

// Reused by both the "Add User" and "Edit User" dialogs.
// `serverErrors` holds field-level messages from the backend (e.g. Laravel's
// 422 validation response) once usersService is connected.
export default function UserForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.email.trim()) errors.email = 'Email is required';
    return errors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Full Name"
        name="name"
        value={form.name}
        onChange={handleChange('name')}
        error={fieldErrors.name || serverErrors.name}
        required
      />
      <Input
        label="Email"
        type="email"
        name="email"
        value={form.email}
        onChange={handleChange('email')}
        error={fieldErrors.email || serverErrors.email}
        required
      />
      <Select
        label="Role"
        name="role"
        options={ROLE_OPTIONS}
        value={form.role}
        onChange={handleChange('role')}
        error={serverErrors.role}
        required
      />
      <Select
        label="Status"
        name="status"
        options={STATUS_OPTIONS}
        value={form.status}
        onChange={handleChange('status')}
        error={serverErrors.status}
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
