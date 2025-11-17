import { useState } from 'react';
import { BarChart3, ArrowRight, Home } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { useNavigate } from 'react-router';
import QuestionCSVUploader from '@/react-app/components/QuestionCSVUploader';
import StudentResponsesTable from '@/react-app/components/StudentResponsesTable';
import { StudentResponse } from '@/react-app/lib/question-analysis';

export default function AnalysisUpload() {
  const [students, setStudents] = useState<StudentResponse[]>([]);
  const navigate = useNavigate();

  const handleDataLoaded = (loadedStudents: StudentResponse[]) => {
    setStudents(loadedStudents);
    // Store students data in localStorage for analysis page
    localStorage.setItem('questionAnalysisData', JSON.stringify(loadedStudents));
  };

  const handleProceedToAnalysis = () => {
    navigate('/analysis/results');
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-green-500/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent mb-2">
            Question Analysis
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload student response data to analyze question difficulty, discrimination index, and overall test quality.
          </p>
        </div>

        {/* Navigation */}
        <div className="flex justify-start mb-8">
          <Button
            variant="outline"
            onClick={handleBackToDashboard}
            className="flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        {/* CSV Uploader */}
        <div className="mb-8">
          <QuestionCSVUploader onDataLoaded={handleDataLoaded} />
        </div>

        {/* Students Table */}
        {students.length > 0 && (
          <div className="mb-8">
            <StudentResponsesTable
              students={students}
              title="Student Responses Data"
              description={`${students.length} students with ${students[0]?.answers.length || 0} questions`}
            />
          </div>
        )}

        {/* Proceed to Analysis */}
        {students.length > 0 && (
          <div className="text-center">
            <Button
              onClick={handleProceedToAnalysis}
              size="lg"
              className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-lg px-8 py-3 h-auto"
            >
              Proceed to Analysis
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Empty State */}
        {students.length === 0 && (
          <div className="text-center py-12">
            <BarChart3 className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No response data loaded</h3>
            <p className="text-muted-foreground">
              Upload a CSV file with student responses to get started with question analysis
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
