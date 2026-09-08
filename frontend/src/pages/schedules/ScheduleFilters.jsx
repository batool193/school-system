import Select from '../../components/common/Select';
import { classesService } from '../../services/api/classesService';
import { teachersService } from '../../services/api/teachersService';
import { useAsyncOptions } from '../../hooks/useAsyncOptions';
import { DAYS_OF_WEEK } from '../../constants/days';

export default function ScheduleFilters({ classId, onClassChange, teacherId, onTeacherChange, day, onDayChange }) {
  const classes = useAsyncOptions(
    () => classesService.getClasses({}),
    (c) => ({ value: c.id, label: `${c.gradeLevel} - ${c.section} (${c.academicYear})` })
  );
  const teachers = useAsyncOptions(
    () => teachersService.getTeachers({}),
    (t) => ({ value: t.id, label: t.fullName })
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
      <Select
        options={teachers.options}
        placeholder={teachers.loading ? 'Loading teachers...' : 'All teachers'}
        value={teacherId}
        onChange={(e) => onTeacherChange(e.target.value)}
        disabled={teachers.loading}
        className="sm:w-56"
      />
      <Select
        options={DAYS_OF_WEEK}
        placeholder="All days"
        value={day}
        onChange={(e) => onDayChange(e.target.value)}
        className="sm:w-44"
      />
    </div>
  );
}
