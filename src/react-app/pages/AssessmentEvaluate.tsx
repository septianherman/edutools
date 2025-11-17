import { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import AssessmentEvaluator from '@/react-app/components/AssessmentEvaluator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { AlertCircle, ClipboardList } from 'lucide-react';
import { Assessment, AssessmentParticipant, AssessmentCriteria } from '@/react-app/lib/assessment-utils';

export default function AssessmentEvaluate() {
  const { token } = useParams<{ token: string }>();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [participants, setParticipants] = useState<AssessmentParticipant[]>([]);
  const [criteria, setCriteria] = useState<AssessmentCriteria[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      fetchAssessment();
    }
  }, [token]);

  const fetchAssessment = async () => {
    try {
      const response = await fetch(`/api/assessments/token/${token}`);
      if (response.ok) {
        const data = await response.json();
        setAssessment(data.assessment);
        setParticipants(data.participants);
        setCriteria(data.criteria);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Assessment not found');
      }
    } catch (error) {
      console.error('Failed to fetch assessment:', error);
      setError('Failed to load assessment. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitEvaluation = async (evaluatorName: string, evaluations: any[]): Promise<boolean> => {
    try {
      const response = await fetch(`/api/assessments/token/${token}/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          evaluator_name: evaluatorName,
          evaluations,
        }),
      });

      if (response.ok) {
        return true;
      } else {
        const errorData = await response.json();
        alert('Failed to submit evaluation: ' + (errorData.error || 'Unknown error'));
        return false;
      }
    } catch (error) {
      console.error('Failed to submit evaluation:', error);
      alert('Failed to submit evaluation. Please try again.');
      return false;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 animate-pulse" />
              Loading Assessment...
            </CardTitle>
            <CardDescription>
              Verifying access and loading evaluation form
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
              </div>
              <p className="text-sm text-muted-foreground">Please wait...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500/10 via-orange-500/10 to-yellow-500/10 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-red-700">
              Access Denied
            </CardTitle>
            <CardDescription>
              Unable to access the assessment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-700">{error}</p>
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p><strong>Possible reasons:</strong></p>
                <ul className="text-left space-y-1">
                  <li>• Assessment has been deactivated</li>
                  <li>• Invalid or expired access token</li>
                  <li>• Assessment may have been deleted</li>
                  <li>• You may have already submitted an evaluation</li>
                </ul>
                <p className="mt-4">
                  Please contact the assessment coordinator for assistance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!assessment || !participants.length || !criteria.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-500/10 via-orange-500/10 to-red-500/10 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-yellow-700">
              Assessment Incomplete
            </CardTitle>
            <CardDescription>
              This assessment is not ready for evaluation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-700">
                  The assessment setup appears to be incomplete. There may be missing participants or evaluation criteria.
                </p>
              </div>
              <div className="text-sm text-muted-foreground">
                Please contact the assessment coordinator to resolve this issue.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <AssessmentEvaluator
      assessment={assessment}
      participants={participants}
      criteria={criteria}
      onSubmit={handleSubmitEvaluation}
    />
  );
}
