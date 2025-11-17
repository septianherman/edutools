import { useState, useEffect } from 'react';
import { ArrowLeft, BarChart3 } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { useNavigate, useParams } from 'react-router';
import AssessmentResults from '@/react-app/components/AssessmentResults';
import { Assessment, AssessmentResult, DetailedResult } from '@/react-app/lib/assessment-utils';

export default function AssessmentResultsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [detailedResults, setDetailedResults] = useState<DetailedResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchResults();
    }
  }, [id]);

  const fetchResults = async () => {
    try {
      const response = await fetch(`/api/assessments/${id}/results`);
      if (response.ok) {
        const data = await response.json();
        setAssessment(data.assessment);
        setResults(data.results);
        setDetailedResults(data.detailed_results);
      } else {
        navigate('/assessment');
      }
    } catch (error) {
      console.error('Failed to fetch assessment results:', error);
      navigate('/assessment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate(`/assessment/manage/${id}`);
  };

  const handleBackToAssessments = () => {
    navigate('/assessment');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 animate-pulse" />
              Loading Results...
            </CardTitle>
            <CardDescription>
              Calculating assessment results and rankings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full animate-pulse" style={{ width: '80%' }}></div>
              </div>
              <p className="text-sm text-muted-foreground">Please wait...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10 flex items-center justify-center">
        <Card className="w-96 text-center">
          <CardHeader>
            <CardTitle className="text-red-600">Assessment Not Found</CardTitle>
            <CardDescription>
              The requested assessment could not be found or you don't have permission to view it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleBackToAssessments}>Back to Assessments</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="outline"
              onClick={handleBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Management
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                Assessment Results
              </h1>
              <p className="text-muted-foreground">{assessment.title}</p>
            </div>
          </div>

          <Card className="text-center py-12">
            <CardContent>
              <BarChart3 className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
              <CardTitle className="mb-2">No Evaluation Data Yet</CardTitle>
              <CardDescription className="mb-6">
                No evaluations have been submitted for this assessment yet. 
                Share the evaluation link to start collecting data.
              </CardDescription>
              <div className="space-y-2">
                <Button onClick={handleBack} variant="outline">
                  Back to Management
                </Button>
                <Button onClick={handleBackToAssessments}>
                  All Assessments
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={handleBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Management
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                Assessment Results
              </h1>
              <p className="text-muted-foreground">{assessment.title}</p>
            </div>
          </div>
          
          <Button
            onClick={handleBackToAssessments}
            variant="outline"
          >
            All Assessments
          </Button>
        </div>

        {/* Results Component */}
        <AssessmentResults
          assessment={assessment}
          results={results}
          detailedResults={detailedResults}
        />
      </div>
    </div>
  );
}
