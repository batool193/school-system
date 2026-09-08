import { useCallback, useEffect, useState } from 'react';
import { schedulesService } from '../../services/api/schedulesService';
import { getServerErrors } from '../../utils/getServerErrors';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import ScheduleFilters from './ScheduleFilters';
import ScheduleForm from './ScheduleForm';
import { DAYS_OF_WEEK } from '../../constants/days';

const DAY_LABELS = Object.fromEntries(DAYS_OF_WEEK.map((d) => [d.value, d.label]));

export default function SchedulesListPage() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [classId, setClassId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [day, setDay] = useState('');

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', schedule? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSchedules = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await schedulesService.getSchedules({ classId, teacherId, day });
      setSchedules(data);
    } catch (err) {
      setError(err.message || 'Failed to load schedules');
    } finally {
      setLoading(false);
    }
  }, [classId, teacherId, day]);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await schedulesService.createSchedule(values);
      setFormModal(null);
      fetchSchedules();
    } catch (err) {
      setFormError(err.message || 'Failed to create lesson');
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
      await schedulesService.updateSchedule(formModal.schedule.id, values);
      setFormModal(null);
      fetchSchedules();
    } catch (err) {
      setFormError(err.message || 'Failed to update lesson');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await schedulesService.deleteSchedule(deleteTarget.id);
      setDeleteTarget(null);
      fetchSchedules();
    } catch (err) {
      setError(err.message || 'Failed to delete lesson');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Schedules"
        description="Manage class and teacher schedules."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Create Lesson</Button>}
      />

      <ScheduleFilters
        classId={classId}
        onClassChange={setClassId}
        teacherId={teacherId}
        onTeacherChange={setTeacherId}
        day={day}
        onDayChange={setDay}
      />

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchSchedules}
        isEmpty={schedules.length === 0}
        emptyTitle="No lessons found"
        emptyMessage="Create a lesson to get started."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Day</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Period</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Class</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Subject</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Teacher</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {schedules.map((schedule) => (
              <tr key={schedule.id}>
                <td className="px-4 py-3 text-sm text-slate-900">{DAY_LABELS[schedule.day] || schedule.day}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{schedule.period}</td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {schedule.class ? `${schedule.class.gradeLevel} - ${schedule.class.section}` : ''}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">{schedule.subject?.name}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{schedule.teacher?.fullName}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setFormModal({ mode: 'edit', schedule })}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(schedule)}>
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
        title={formModal?.mode === 'edit' ? 'Edit Lesson' : 'Create Lesson'}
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
            <ScheduleForm
              initialValues={formModal.schedule}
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
        title="Delete lesson"
        message="Are you sure you want to delete this lesson from the schedule? This cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
