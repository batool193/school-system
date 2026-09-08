import SearchInput from '../../components/common/SearchInput';
import Select from '../../components/common/Select';

const TYPE_OPTIONS = [
  { value: 'required', label: 'Required' },
  { value: 'optional', label: 'Optional' },
];

export default function SubjectFilters({ search, onSearchChange, type, onTypeChange }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchInput value={search} onChange={onSearchChange} placeholder="Search by subject name..." className="sm:w-72" />
      <Select
        options={TYPE_OPTIONS}
        placeholder="All types"
        value={type}
        onChange={(e) => onTypeChange(e.target.value)}
        className="sm:w-48"
      />
    </div>
  );
}
