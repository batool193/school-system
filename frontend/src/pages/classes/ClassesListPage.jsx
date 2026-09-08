import { useCallback, useEffect, useState } from 'react';
import { classesService } from '../../services/api/classesService';
import { getServerErrors } from '../../utils/getServerErrors';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import ClassForm from './ClassForm';

export default function ClassesListPage() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', classItem? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await classesService.getClasses({});
      setClasses(data);
    } catch (err) {
      setError(err.message || 'Failed to load classes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await classesService.createClass(values);
      setFormModal(null);
      fetchClasses();
    } catch (err) {
      setFormError(err.message || 'Failed to create class');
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
      await classesService.updateClass(formModal.classItem.id, values);
      setFormModal(null);
      fetchClasses();
    } catch (err) {
      setFormError(err.message || 'Failed to update class');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await classesService.deleteClass(deleteTarget.id);
      setDeleteTarget(null);
      fetchClasses();
    } catch (err) {
      setError(err.message || 'Failed to delete class');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Classes"
        description="Manage classes, grades, and sections."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Add Class</Button>}
      />

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchClasses}
        isEmpty={classes.length === 0}
        emptyTitle="No classes found"
        emptyMessage="Add a class to get started."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Grade / Level</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Section</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Branch</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Academic Year</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Capacity</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Teacher</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {classes.map((classItem) => (
              <tr key={classItem.id}>
                <td className="px-4 py-3 text-sm text-slate-900">{classItem.gradeLevel}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{classItem.section}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{classItem.branch}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{classItem.academicYear}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{classItem.capacity}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{classItem.teacher?.fullName}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setFormModal({ mode: 'edit', classItem })}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(classItem)}>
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
        title={formModal?.mode === 'edit' ? 'Edit Class' : 'Add Class'}
        size="lg"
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
            <ClassForm
              initialValues={formModal.classItem}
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
        title="Delete class"
        message={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.gradeLevel} - ${deleteTarget.section}? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
