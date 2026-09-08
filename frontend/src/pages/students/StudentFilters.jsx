import SearchInput from '../../components/common/SearchInput';

export default function StudentFilters({ search, onSearchChange }) {
  return (
    <div className="mb-4">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search by name or national ID..."
        className="sm:w-72"
      />
    </div>
  );
}
