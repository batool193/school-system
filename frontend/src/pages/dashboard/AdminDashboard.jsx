import { useEffect, useState } from 'react';
import { studentsService } from '../../services/api/studentsService';
import { teachersService } from '../../services/api/teachersService';
import { classesService } from '../../services/api/classesService';
import { subjectsService } from '../../services/api/subjectsService';
import { examsService } from '../../services/api/examsService';
import { useResourceCount } from '../../hooks/useResourceCount';
import StatTile from './StatTile';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

// Stands in for "recent administrative information" — there is no dedicated
// activity-log endpoint in the system, so this reuses the students list the
// backend already returns rather than inventing a new data source.
function useRecentStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    studentsService
      .getStudents({})
      .then((data) => {
        if (active) setStudents(data.slice(0, 5));
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load recent activity');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { students, loading, error };
}

export default function AdminDashboard() {
  const students = useResourceCount(() => studentsService.getStudents({}));
  const teachers = useResourceCount(() => teachersService.getTeachers({}));
  const classes = useResourceCount(() => classesService.getClasses({}));
  const subjects = useResourceCount(() => subjectsService.getSubjects({}));
  const exams = useResourceCount(() => examsService.getExams({}));

  const recent = useRecentStudents();

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatTile label="Students" value={students.count} loading={students.loading} error={students.error} />
        <StatTile label="Teachers" value={teachers.count} loading={teachers.loading} error={teachers.error} />
        <StatTile label="Classes" value={classes.count} loading={classes.loading} error={classes.error} />
        <StatTile label="Subjects" value={subjects.count} loading={subjects.loading} error={subjects.error} />
        <StatTile label="Exams" value={exams.count} loading={exams.loading} error={exams.error} />
      </div>

      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-800">Recent Administrative Activity</h2>

        {recent.loading && <LoadingState message="Loading recent activity..." />}
        {!recent.loading && recent.error && <ErrorState message={recent.error} />}
        {!recent.loading && !recent.error && recent.students.length === 0 && (
          <EmptyState title="No recent activity" message="Recently added students will appear here." />
        )}
        {!recent.loading && !recent.error && recent.students.length > 0 && (
          <ul className="mt-3 divide-y divide-slate-100">
            {recent.students.map((student) => (
              <li key={student.id} className="py-2 text-sm text-slate-700">
                {student.fullName} was added
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
