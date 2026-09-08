import { useCallback, useEffect, useState } from 'react';
import { gradesService } from '../../services/api/gradesService';
import { getServerErrors } from '../../utils/getServerErrors';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import GradeForm from './GradeForm';
import ExamGradeEntry from './ExamGradeEntry';

export default function GradesListPage() {
  const { user } = useAuth();

  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', grade? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGrades = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await gradesService.getGrades({});
      setGrades(data);
    } catch (err) {
      setError(err.message || 'Failed to load grades');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await gradesService.createGrade({ ...values, teacherId: user?.id });
      setFormModal(null);
      fetchGrades();
    } catch (err) {
      setFormError(err.message || 'Failed to create grade');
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
      await gradesService.updateGrade(formModal.grade.id, { ...values, teacherId: user?.id });
      setFormModal(null);
      fetchGrades();
    } catch (err) {
      setFormError(err.message || 'Failed to update grade');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await gradesService.deleteGrade(deleteTarget.id);
      setDeleteTarget(null);
      fetchGrades();
    } catch (err) {
      setError(err.message || 'Failed to delete grade');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Grades"
        description="Record and manage student grades."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Add Grade</Button>}
      />

      <div className="mb-6">
        <ExamGradeEntry onSaved={fetchGrades} />
      </div>

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchGrades}
        isEmpty={grades.length === 0}
        emptyTitle="No grades recorded yet"
        emptyMessage="Add a grade or use the grade entry sheet above."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Student</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Exam</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Score</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Notes</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {grades.map((grade) => (
              <tr key={grade.id}>
                <td className="px-4 py-3 text-sm text-slate-900">{grade.student?.fullName}</td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {grade.exam ? `${grade.exam.subject?.name || ''} - ${grade.exam.examType}` : ''}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">{grade.score}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{grade.notes}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setFormModal({ mode: 'edit', grade })}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(grade)}>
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
        title={formModal?.mode === 'edit' ? 'Edit Grade' : 'Add Grade'}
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
            <GradeForm
              initialValues={formModal.grade}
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
        title="Delete grade"
        message="Are you sure you want to delete this grade record? This cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
