import SearchInput from '../../components/common/SearchInput';
import Select from '../../components/common/Select';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export default function UserFilters({ search, onSearchChange, status, onStatusChange }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchInput value={search} onChange={onSearchChange} placeholder="Search by email..." className="sm:w-72" />
      <Select
        options={STATUS_OPTIONS}
        placeholder="All statuses"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="sm:w-48"
      />
    </div>
  );
}
