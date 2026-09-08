import { useCallback, useEffect, useState } from 'react';
import { usersService } from '../../services/api/usersService';
import { getServerErrors } from '../../utils/getServerErrors';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import UserFilters from './UserFilters';
import UserForm from './UserForm';

export default function UsersListPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', user? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await usersService.getUsers({ search, status });
      setUsers(data);
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await usersService.createUser(values);
      setFormModal(null);
      fetchUsers();
    } catch (err) {
      setFormError(err.message || 'Failed to create user');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleEditSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await usersService.updateUser(formModal.user.id, values);
      setFormModal(null);
      fetchUsers();
    } catch (err) {
      setFormError(err.message || 'Failed to update user');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await usersService.deleteUser(deleteTarget.id);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      setError(err.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === 'active' ? 'inactive' : 'active';
    setStatusUpdatingId(user.id);
    try {
      await usersService.setUserStatus(user.id, nextStatus);
      fetchUsers();
    } catch (err) {
      setError(err.message || 'Failed to update user status');
    } finally {
      setStatusUpdatingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Users"
        description="Manage admin and teacher user accounts."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Add User</Button>}
      />

      <UserFilters search={search} onSearchChange={setSearch} status={status} onStatusChange={setStatus} />

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchUsers}
        isEmpty={users.length === 0}
        emptyTitle="No users found"
        emptyMessage="Add a user to get started."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Email</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Role</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3 text-sm text-slate-900">{user.name}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{user.email}</td>
                <td className="px-4 py-3 text-sm capitalize text-slate-600">{user.role}</td>
                <td className="px-4 py-3">
                  <StatusBadge
                    label={user.status === 'active' ? 'Active' : 'Inactive'}
                    tone={user.status === 'active' ? 'success' : 'neutral'}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      loading={statusUpdatingId === user.id}
                      onClick={() => handleToggleStatus(user)}
                    >
                      {user.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setFormModal({ mode: 'edit', user })}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(user)}>
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      <Modal
        open={Boolean(formModal)}
        title={formModal?.mode === 'edit' ? 'Edit User' : 'Add User'}
        onClose={() => {
          setFormModal(null);
          setFormError(null);
          setServerErrors({});
        }}
      >
        {formModal && (
          <>
            {formError && (
              <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>
            )}
            <UserForm
              initialValues={formModal.user}
              submitting={formSubmitting}
              serverErrors={serverErrors}
              onSubmit={formModal.mode === 'edit' ? handleEditSubmit : handleCreateSubmit}
              onCancel={() => {
                setFormModal(null);
                setFormError(null);
                setServerErrors({});
              }}
            />
          </>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete user"
        message={deleteTarget ? `Are you sure you want to delete ${deleteTarget.name}? This cannot be undone.` : ''}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
