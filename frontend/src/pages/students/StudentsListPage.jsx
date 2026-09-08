import { useCallback, useEffect, useState } from 'react';
import { studentsService } from '../../services/api/studentsService';
import { getServerErrors } from '../../utils/getServerErrors';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import StudentFilters from './StudentFilters';
import StudentForm from './StudentForm';
import StudentDetails from './StudentDetails';

export default function StudentsListPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', student? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentsService.getStudents({ search });
      setStudents(data);
    } catch (err) {
      setError(err.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await studentsService.createStudent(values);
      setFormModal(null);
      fetchStudents();
    } catch (err) {
      setFormError(err.message || 'Failed to create student');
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
      await studentsService.updateStudent(formModal.student.id, values);
      setFormModal(null);
      fetchStudents();
    } catch (err) {
      setFormError(err.message || 'Failed to update student');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await studentsService.deleteStudent(deleteTarget.id);
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      setError(err.message || 'Failed to delete student');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Students"
        description="Manage student and guardian information."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Add Student</Button>}
      />

      <StudentFilters search={search} onSearchChange={setSearch} />

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchStudents}
        isEmpty={students.length === 0}
        emptyTitle="No students found"
        emptyMessage="Add a student to get started."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Full Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">National ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Guardian</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Guardian Phone</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {students.map((student) => (
              <tr key={student.id}>
                <td className="px-4 py-3 text-sm text-slate-900">{student.fullName}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{student.nationalId}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{student.guardianName}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{student.guardianPhone}</td>
                <td className="px-4 py-3">
                  <StatusBadge
                    label={student.status === 'active' ? 'Active' : 'Inactive'}
                    tone={student.status === 'active' ? 'success' : 'neutral'}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setViewTarget(student)}>
                      View
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setFormModal({ mode: 'edit', student })}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(student)}>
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
        title={formModal?.mode === 'edit' ? 'Edit Student' : 'Add Student'}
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
            <StudentForm
              initialValues={formModal.student}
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

      <Modal open={Boolean(viewTarget)} title="Student Information" size="lg" onClose={() => setViewTarget(null)}>
        {viewTarget && <StudentDetails student={viewTarget} />}
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete student"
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
