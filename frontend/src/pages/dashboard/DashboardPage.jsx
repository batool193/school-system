import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../constants/roles';
import PageHeader from '../../components/common/PageHeader';
import AdminDashboard from './AdminDashboard';
import TeacherDashboard from './TeacherDashboard';

export default function DashboardPage() {
  const { role } = useAuth();

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of school activity." />
      {role === ROLES.ADMIN && <AdminDashboard />}
      {role === ROLES.TEACHER && <TeacherDashboard />}
    </div>
  );
}
