import { useCallback, useEffect, useState } from 'react';
import { teachersService } from '../../services/api/teachersService';
import { getServerErrors } from '../../utils/getServerErrors';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import TeacherFilters from './TeacherFilters';
import TeacherForm from './TeacherForm';

export default function TeachersListPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [nationalId, setNationalId] = useState('');
  const [specialization, setSpecialization] = useState('');

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', teacher? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await teachersService.getTeachers({ nationalId, specialization });
      setTeachers(data);
    } catch (err) {
      setError(err.message || 'Failed to load teachers');
    } finally {
      setLoading(false);
    }
  }, [nationalId, specialization]);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await teachersService.createTeacher(values);
      setFormModal(null);
      fetchTeachers();
    } catch (err) {
      setFormError(err.message || 'Failed to create teacher');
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
      await teachersService.updateTeacher(formModal.teacher.id, values);
      setFormModal(null);
      fetchTeachers();
    } catch (err) {
      setFormError(err.message || 'Failed to update teacher');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await teachersService.deleteTeacher(deleteTarget.id);
      setDeleteTarget(null);
      fetchTeachers();
    } catch (err) {
      setError(err.message || 'Failed to delete teacher');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Teachers"
        description="Manage teacher records and specializations."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Add Teacher</Button>}
      />

      <TeacherFilters
        nationalId={nationalId}
        onNationalIdChange={setNationalId}
        specialization={specialization}
        onSpecializationChange={setSpecialization}
      />

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchTeachers}
        isEmpty={teachers.length === 0}
        emptyTitle="No teachers found"
        emptyMessage="Add a teacher to get started."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Full Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">National ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Specialization</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Hire Date</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Linked User</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {teachers.map((teacher) => (
              <tr key={teacher.id}>
                <td className="px-4 py-3 text-sm text-slate-900">{teacher.fullName}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{teacher.nationalId}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{teacher.specialization}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{teacher.hireDate}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{teacher.user?.email}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setFormModal({ mode: 'edit', teacher })}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(teacher)}>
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
        title={formModal?.mode === 'edit' ? 'Edit Teacher' : 'Add Teacher'}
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
            <TeacherForm
              initialValues={formModal.teacher}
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
        title="Delete teacher"
        message={
          deleteTarget ? `Are you sure you want to delete ${deleteTarget.fullName}? This cannot be undone.` : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
