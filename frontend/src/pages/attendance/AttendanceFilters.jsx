import Select from '../../components/common/Select';
import Input from '../../components/common/Input';
import { classesService } from '../../services/api/classesService';
import { useAsyncOptions } from '../../hooks/useAsyncOptions';

export default function AttendanceFilters({ classId, onClassChange, date, onDateChange }) {
  const classes = useAsyncOptions(
    () => classesService.getClasses({}),
    (c) => ({ value: c.id, label: `${c.gradeLevel} - ${c.section} (${c.academicYear})` })
  );

  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <Select
        options={classes.options}
        placeholder={classes.loading ? 'Loading classes...' : 'All classes'}
        value={classId}
        onChange={(e) => onClassChange(e.target.value)}
        disabled={classes.loading}
        className="sm:w-56"
      />
      <Input type="date" value={date} onChange={(e) => onDateChange(e.target.value)} className="sm:w-44" />
    </div>
  );
}
