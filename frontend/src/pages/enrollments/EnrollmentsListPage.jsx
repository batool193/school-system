import { useCallback, useEffect, useState } from 'react';
import { enrollmentsService } from '../../services/api/enrollmentsService';
import { getServerErrors } from '../../utils/getServerErrors';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import EnrollmentForm from './EnrollmentForm';

export default function EnrollmentsListPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', enrollment? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchEnrollments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await enrollmentsService.getEnrollments({});
      setEnrollments(data);
    } catch (err) {
      setError(err.message || 'Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await enrollmentsService.createEnrollment(values);
      setFormModal(null);
      fetchEnrollments();
    } catch (err) {
      setFormError(err.message || 'Failed to register enrollment');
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
      await enrollmentsService.updateEnrollment(formModal.enrollment.id, values);
      setFormModal(null);
      fetchEnrollments();
    } catch (err) {
      setFormError(err.message || 'Failed to update enrollment');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await enrollmentsService.deleteEnrollment(deleteTarget.id);
      setDeleteTarget(null);
      fetchEnrollments();
    } catch (err) {
      setError(err.message || 'Failed to delete enrollment');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Enrollments"
        description="Manage student class enrollments across academic years."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Register Student</Button>}
      />

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchEnrollments}
        isEmpty={enrollments.length === 0}
        emptyTitle="No enrollments found"
        emptyMessage="Register a student into a class to get started."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Student</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Class</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Academic Year</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {enrollments.map((enrollment) => (
              <tr key={enrollment.id}>
                <td className="px-4 py-3 text-sm text-slate-900">{enrollment.student?.fullName}</td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {enrollment.class ? `${enrollment.class.gradeLevel} - ${enrollment.class.section}` : ''}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">{enrollment.academicYear}</td>
                <td className="px-4 py-3">
                  <StatusBadge
                    label={enrollment.status === 'active' ? 'Active' : 'Inactive'}
                    tone={enrollment.status === 'active' ? 'success' : 'neutral'}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setFormModal({ mode: 'edit', enrollment })}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(enrollment)}>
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
        title={formModal?.mode === 'edit' ? 'Edit Enrollment' : 'Register Student'}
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
            <EnrollmentForm
              initialValues={formModal.enrollment}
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
        title="Delete enrollment"
        message="Are you sure you want to remove this enrollment record? This cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
