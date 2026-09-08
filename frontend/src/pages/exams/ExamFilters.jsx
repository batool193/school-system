import Select from '../../components/common/Select';
import SearchInput from '../../components/common/SearchInput';
import { classesService } from '../../services/api/classesService';
import { subjectsService } from '../../services/api/subjectsService';
import { useAsyncOptions } from '../../hooks/useAsyncOptions';

export default function ExamFilters({
  classId,
  onClassChange,
  subjectId,
  onSubjectChange,
  semester,
  onSemesterChange,
}) {
  const classes = useAsyncOptions(
    () => classesService.getClasses({}),
    (c) => ({ value: c.id, label: `${c.gradeLevel} - ${c.section} (${c.academicYear})` })
  );
  const subjects = useAsyncOptions(
    () => subjectsService.getSubjects({}),
    (s) => ({ value: s.id, label: s.name })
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
        options={subjects.options}
        placeholder={subjects.loading ? 'Loading subjects...' : 'All subjects'}
        value={subjectId}
        onChange={(e) => onSubjectChange(e.target.value)}
        disabled={subjects.loading}
        className="sm:w-56"
      />
      <SearchInput
        value={semester}
        onChange={onSemesterChange}
        placeholder="Search by semester..."
        className="sm:w-56"
      />
    </div>
  );
}
