import { useCallback, useEffect, useState } from 'react';
import { examsService } from '../../services/api/examsService';
import { getServerErrors } from '../../utils/getServerErrors';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import ExamFilters from './ExamFilters';
import ExamForm from './ExamForm';
import ExamDetails from './ExamDetails';

export default function ExamsListPage() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [semester, setSemester] = useState('');

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', exam? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchExams = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await examsService.getExams({ classId, subjectId, semester });
      setExams(data);
    } catch (err) {
      setError(err.message || 'Failed to load exams');
    } finally {
      setLoading(false);
    }
  }, [classId, subjectId, semester]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await examsService.createExam(values);
      setFormModal(null);
      fetchExams();
    } catch (err) {
      setFormError(err.message || 'Failed to create exam');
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
      await examsService.updateExam(formModal.exam.id, values);
      setFormModal(null);
      fetchExams();
    } catch (err) {
      setFormError(err.message || 'Failed to update exam');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await examsService.deleteExam(deleteTarget.id);
      setDeleteTarget(null);
      fetchExams();
    } catch (err) {
      setError(err.message || 'Failed to delete exam');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Exams"
        description="Manage exams and exam schedules."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Create Exam</Button>}
      />

      <ExamFilters
        classId={classId}
        onClassChange={setClassId}
        subjectId={subjectId}
        onSubjectChange={setSubjectId}
        semester={semester}
        onSemesterChange={setSemester}
      />

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchExams}
        isEmpty={exams.length === 0}
        emptyTitle="No exams found"
        emptyMessage="Create an exam to get started."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Class</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Subject</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Type</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Semester</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Max Mark</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {exams.map((exam) => (
              <tr key={exam.id}>
                <td className="px-4 py-3 text-sm text-slate-900">
                  {exam.class ? `${exam.class.gradeLevel} - ${exam.class.section}` : ''}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">{exam.subject?.name}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{exam.examType}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{exam.semester}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{exam.examDate}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{exam.maxMark}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setViewTarget(exam)}>
                      View
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setFormModal({ mode: 'edit', exam })}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(exam)}>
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
        title={formModal?.mode === 'edit' ? 'Edit Exam' : 'Create Exam'}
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
            <ExamForm
              initialValues={formModal.exam}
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

      <Modal open={Boolean(viewTarget)} title="Exam Information" onClose={() => setViewTarget(null)}>
        {viewTarget && <ExamDetails exam={viewTarget} />}
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete exam"
        message="Are you sure you want to delete this exam? This cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
