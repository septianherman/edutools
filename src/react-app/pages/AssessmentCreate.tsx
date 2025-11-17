import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { useNavigate } from 'react-router';
import AssessmentCreator from '@/react-app/components/AssessmentCreator';
import { AssessmentFormData } from '@/react-app/lib/assessment-utils';

export default function AssessmentCreate() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSave = async (assessment: AssessmentFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assessment),
      });

      if (response.ok) {
        const result = await response.json();
        alert(`Assessment created successfully!\nAccess Token: ${result.access_token}\n\nShare this link with evaluators:\n${window.location.origin}/evaluate/${result.access_token}`);
        navigate('/assessment');
      } else {
        const error = await response.text();
        alert('Failed to create assessment: ' + error);
      }
    } catch (error) {
      console.error('Failed to create assessment:', error);
      alert('Failed to create assessment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/assessment');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            onClick={handleBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Assessments
          </Button>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
              Create New Assessment
            </h1>
            <p className="text-muted-foreground">
              Set up participant/group evaluation with external evaluators
            </p>
          </div>
        </div>

        {/* Assessment Creator */}
        <AssessmentCreator onSave={handleSave} isLoading={isLoading} />
      </div>
    </div>
  );
}
