import StatusBadge from '../../components/common/StatusBadge';
import Field from '../../components/common/Field';

function Section({ title, children }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-800">{title}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </div>
  );
}

// Read-only view for the "View student information" action.
export default function StudentDetails({ student }) {
  return (
    <div className="flex flex-col gap-4">
      <Section title="Student Information">
        <Field label="Full Name" value={student.fullName} />
        <Field label="National ID" value={student.nationalId} />
        <Field label="Date of Birth" value={student.dateOfBirth} />
        <Field label="Gender" value={student.gender} />
      </Section>

      <Section title="Guardian Information">
        <Field label="Guardian Name" value={student.guardianName} />
        <Field label="Relationship" value={student.guardianRelationship} />
      </Section>

      <Section title="Contact Information">
        <Field label="Guardian Phone" value={student.guardianPhone} />
        <Field label="Guardian Email" value={student.guardianEmail} />
        <Field label="Address" value={student.address} />
      </Section>

      <Section title="Status">
        <StatusBadge
          label={student.status === 'active' ? 'Active' : 'Inactive'}
          tone={student.status === 'active' ? 'success' : 'neutral'}
        />
      </Section>
    </div>
  );
}
