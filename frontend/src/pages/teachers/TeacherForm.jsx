import { useEffect, useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { usersService } from '../../services/api/usersService';
import { ROLES } from '../../constants/roles';

const EMPTY_FORM = { userId: '', fullName: '', nationalId: '', specialization: '', hireDate: '' };

// Reused by both the "Add Teacher" and "Edit Teacher" dialogs.
// `serverErrors` holds field-level messages from the backend (e.g. Laravel's
// 422 validation response, including national-ID uniqueness) once
// teachersService is connected.
export default function TeacherForm({ initialValues, submitting, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});

  const [userOptions, setUserOptions] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(null);

  useEffect(() => {
    let active = true;
    setUsersLoading(true);
    setUsersError(null);
    // TODO: once connected, this should only return users with role=teacher
    // that are not already linked to another Teacher record.
    usersService
      .getUsers({ role: ROLES.TEACHER })
      .then((users) => {
        if (active) setUserOptions(users.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` })));
      })
      .catch((err) => {
        if (active) setUsersError(err.message || 'Failed to load user accounts');
      })
      .finally(() => {
        if (active) setUsersLoading(false);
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
    if (!form.userId) errors.userId = 'A linked user account is required';
    if (!form.fullName.trim()) errors.fullName = 'Full name is required';
    if (!form.nationalId.trim()) errors.nationalId = 'National ID is required';
    if (!form.hireDate) errors.hireDate = 'Hire date is required';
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
      <Select
        label="Linked User Account"
        name="userId"
        options={userOptions}
        placeholder={usersLoading ? 'Loading user accounts...' : 'Select a user account'}
        value={form.userId}
        onChange={handleChange('userId')}
        error={fieldErrors.userId || serverErrors.userId}
        disabled={usersLoading || Boolean(usersError)}
        required
      />
      {usersError && <p className="-mt-3 text-sm text-red-600">{usersError}</p>}

      <Input
        label="Full Name"
        name="fullName"
        value={form.fullName}
        onChange={handleChange('fullName')}
        error={fieldErrors.fullName || serverErrors.fullName}
        required
      />
      <Input
        label="National ID"
        name="nationalId"
        value={form.nationalId}
        onChange={handleChange('nationalId')}
        error={fieldErrors.nationalId || serverErrors.nationalId}
        required
      />
      <Input
        label="Specialization"
        name="specialization"
        value={form.specialization}
        onChange={handleChange('specialization')}
        error={fieldErrors.specialization || serverErrors.specialization}
      />
      <Input
        label="Hire Date"
        type="date"
        name="hireDate"
        value={form.hireDate}
        onChange={handleChange('hireDate')}
        error={fieldErrors.hireDate || serverErrors.hireDate}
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
