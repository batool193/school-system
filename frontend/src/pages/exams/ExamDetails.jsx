import Field from '../../components/common/Field';

// Read-only view for the "View exam information" action.
export default function ExamDetails({ exam }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Class" value={exam.class ? `${exam.class.gradeLevel} - ${exam.class.section}` : ''} />
      <Field label="Subject" value={exam.subject?.name} />
      <Field label="Exam Type" value={exam.examType} />
      <Field label="Semester" value={exam.semester} />
      <Field label="Exam Date" value={exam.examDate} />
      <Field label="Maximum Mark" value={exam.maxMark} />
    </div>
  );
}
