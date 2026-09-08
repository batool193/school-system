import { useCallback, useEffect, useState } from 'react';
import { attendanceService } from '../../services/api/attendanceService';
import { getServerErrors } from '../../utils/getServerErrors';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TableContainer from '../../components/tables/TableContainer';
import AttendanceFilters from './AttendanceFilters';
import AttendanceForm from './AttendanceForm';
import ClassAttendanceEntry from './ClassAttendanceEntry';

export default function AttendanceListPage() {
  const { user } = useAuth();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [classId, setClassId] = useState('');
  const [date, setDate] = useState('');

  const [formModal, setFormModal] = useState(null); // { mode: 'create' | 'edit', attendanceRecord? }
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await attendanceService.getAttendance({ classId, date });
      setRecords(data);
    } catch (err) {
      setError(err.message || 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }, [classId, date]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const handleCreateSubmit = async (values) => {
    setFormSubmitting(true);
    setFormError(null);
    setServerErrors({});
    try {
      await attendanceService.createAttendance({ ...values, teacherId: user?.id });
      setFormModal(null);
      fetchAttendance();
    } catch (err) {
      setFormError(err.message || 'Failed to record attendance');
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
      await attendanceService.updateAttendance(formModal.attendanceRecord.id, { ...values, teacherId: user?.id });
      setFormModal(null);
      fetchAttendance();
    } catch (err) {
      setFormError(err.message || 'Failed to update attendance');
      setServerErrors(getServerErrors(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await attendanceService.deleteAttendance(deleteTarget.id);
      setDeleteTarget(null);
      fetchAttendance();
    } catch (err) {
      setError(err.message || 'Failed to delete attendance record');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Attendance"
        description="Record and manage student attendance."
        actions={<Button onClick={() => setFormModal({ mode: 'create' })}>Add Record</Button>}
      />

      <div className="mb-6">
        <ClassAttendanceEntry onSaved={fetchAttendance} />
      </div>

      <AttendanceFilters classId={classId} onClassChange={setClassId} date={date} onDateChange={setDate} />

      <TableContainer
        loading={loading}
        error={error}
        onRetry={fetchAttendance}
        isEmpty={records.length === 0}
        emptyTitle="No attendance records found"
        emptyMessage="Record attendance using the sheet above or add a single record."
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Student</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Class</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Notes</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {records.map((record) => (
              <tr key={record.id}>
                <td className="px-4 py-3 text-sm text-slate-900">{record.student?.fullName}</td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {record.class ? `${record.class.gradeLevel} - ${record.class.section}` : ''}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">{record.date}</td>
                <td className="px-4 py-3">
                  <StatusBadge
                    label={record.status === 'present' ? 'Present' : 'Absent'}
                    tone={record.status === 'present' ? 'success' : 'danger'}
                  />
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">{record.notes}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setFormModal({ mode: 'edit', attendanceRecord: record })}
                    >
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(record)}>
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
        title={formModal?.mode === 'edit' ? 'Edit Attendance' : 'Add Attendance Record'}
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
            <AttendanceForm
              initialValues={formModal.attendanceRecord}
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
        title="Delete attendance record"
        message="Are you sure you want to delete this attendance record? This cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
