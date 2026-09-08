import SearchInput from '../../components/common/SearchInput';

export default function TeacherFilters({
  nationalId,
  onNationalIdChange,
  specialization,
  onSpecializationChange,
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchInput
        value={nationalId}
        onChange={onNationalIdChange}
        placeholder="Search by national ID..."
        className="sm:w-64"
      />
      <SearchInput
        value={specialization}
        onChange={onSpecializationChange}
        placeholder="Filter by specialization..."
        className="sm:w-64"
      />
    </div>
  );
}
