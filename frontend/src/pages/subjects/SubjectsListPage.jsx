import { useCallback, useEffect, useState } from 'react';
import { subjectsService } from '../../services/api/subjectsService';
import { getServerErrors } from '../../utils/getServerErrors';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import SubjectFilters from './SubjectFilters';
import SubjectForm from './SubjectForm';

export default function SubjectsListPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [type, setType] = useState('');

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', subject? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await subjectsService.getSubjects({ search, type });
      setSubjects(data);
    } catch (err) {
      setError(err.message || 'Failed to load subjects');
    } finally {
      setLoading(false);
    }
  }, [search, type]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await subjectsService.createSubject(values);
      setFormModal(null);
      fetchSubjects();
    } catch (err) {
      setFormError(err.message || 'Failed to create subject');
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
      await subjectsService.updateSubject(formModal.subject.id, values);
      setFormModal(null);
      fetchSubjects();
    } catch (err) {
      setFormError(err.message || 'Failed to update subject');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await subjectsService.deleteSubject(deleteTarget.id);
      setDeleteTarget(null);
      fetchSubjects();
    } catch (err) {
      setError(err.message || 'Failed to delete subject');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Subjects"
        description="Manage subjects and academic details."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Add Subject</Button>}
      />

      <SubjectFilters search={search} onSearchChange={setSearch} type={type} onTypeChange={setType} />

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchSubjects}
        isEmpty={subjects.length === 0}
        emptyTitle="No subjects found"
        emptyMessage="Add a subject to get started."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Grade</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Branch</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Weekly Hours</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Max / Pass Mark</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Type</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {subjects.map((subject) => (
              <tr key={subject.id}>
                <td className="px-4 py-3 text-sm text-slate-900">{subject.name}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{subject.grade}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{subject.branch}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{subject.weeklyHours}</td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {subject.maxMark} / {subject.passingMark}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge
                    label={subject.type === 'required' ? 'Required' : 'Optional'}
                    tone={subject.type === 'required' ? 'info' : 'neutral'}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setFormModal({ mode: 'edit', subject })}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(subject)}>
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
        title={formModal?.mode === 'edit' ? 'Edit Subject' : 'Add Subject'}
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
            <SubjectForm
              initialValues={formModal.subject}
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
        title="Delete subject"
        message={
          deleteTarget ? `Are you sure you want to delete ${deleteTarget.name}? This cannot be undone.` : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
