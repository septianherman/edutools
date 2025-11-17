import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/react-app/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { StudentResponse } from '@/react-app/lib/question-analysis';

interface StudentResponsesTableProps {
  students: StudentResponse[];
  title?: string;
  description?: string;
}

export default function StudentResponsesTable({ 
  students, 
  title = "Student Responses", 
  description 
}: StudentResponsesTableProps) {
  if (students.length === 0) return null;

  const maxQuestionsToShow = Math.min(10, students[0].answers.length);
  const totalQuestions = students[0].answers.length;
  const maxStudentsToShow = Math.min(10, students.length);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">No</TableHead>
                <TableHead className="min-w-[100px]">Username</TableHead>
                <TableHead className="min-w-[150px]">Name</TableHead>
                {Array.from({ length: maxQuestionsToShow }, (_, i) => (
                  <TableHead key={i} className="w-16 text-center">
                    Q{i + 1}
                  </TableHead>
                ))}
                {totalQuestions > maxQuestionsToShow && (
                  <TableHead className="w-16 text-center">...</TableHead>
                )}
                <TableHead className="w-20 text-center">Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.slice(0, maxStudentsToShow).map((student, index) => (
                <TableRow key={`${student.username}-${index}`}>
                  <TableCell className="font-medium">
                    {student.no}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {student.username}
                  </TableCell>
                  <TableCell>
                    {student.nama}
                  </TableCell>
                  {student.answers.slice(0, maxQuestionsToShow).map((answer, qIndex) => (
                    <TableCell key={qIndex} className="text-center">
                      <span className={`inline-flex w-6 h-6 items-center justify-center rounded text-xs font-medium ${
                        answer === 1 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {answer}
                      </span>
                    </TableCell>
                  ))}
                  {totalQuestions > maxQuestionsToShow && (
                    <TableCell className="text-center text-muted-foreground">
                      ...
                    </TableCell>
                  )}
                  <TableCell className="text-center font-medium">
                    {student.totalScore}/{totalQuestions}
                  </TableCell>
                </TableRow>
              ))}
              {students.length > maxStudentsToShow && (
                <TableRow>
                  <TableCell 
                    colSpan={4 + maxQuestionsToShow + (totalQuestions > maxQuestionsToShow ? 1 : 0)} 
                    className="text-center text-muted-foreground py-4"
                  >
                    ... and {students.length - maxStudentsToShow} more students
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        
        {(students.length > maxStudentsToShow || totalQuestions > maxQuestionsToShow) && (
          <div className="mt-4 text-sm text-muted-foreground text-center">
            Showing preview of {Math.min(maxStudentsToShow, students.length)} students 
            and {Math.min(maxQuestionsToShow, totalQuestions)} questions
          </div>
        )}
      </CardContent>
    </Card>
  );
}
