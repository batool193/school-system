import { classesService } from '../../services/api/classesService';
import { attendanceService } from '../../services/api/attendanceService';
import { gradesService } from '../../services/api/gradesService';
import { examsService } from '../../services/api/examsService';
import { useResourceCount } from '../../hooks/useResourceCount';
import StatTile from './StatTile';

// Backend should scope these lists to the authenticated teacher — the
// frontend just requests each resource and reports what comes back, with
// no locally fabricated counts.
export default function TeacherDashboard() {
  const classes = useResourceCount(() => classesService.getClasses({}));
  const attendance = useResourceCount(() => attendanceService.getAttendance({}));
  const grades = useResourceCount(() => gradesService.getGrades({}));
  const exams = useResourceCount(() => examsService.getExams({}));

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="My Classes" value={classes.count} loading={classes.loading} error={classes.error} />
        <StatTile
          label="Attendance Records"
          value={attendance.count}
          loading={attendance.loading}
          error={attendance.error}
        />
        <StatTile label="Grades Recorded" value={grades.count} loading={grades.loading} error={grades.error} />
        <StatTile label="Exams" value={exams.count} loading={exams.loading} error={exams.error} />
      </div>
    </div>
  );
}
