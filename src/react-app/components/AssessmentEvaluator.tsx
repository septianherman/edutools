import { useState } from 'react';
import { CheckCircle, Star, Send, User } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';
import { Assessment, AssessmentParticipant, AssessmentCriteria } from '@/react-app/lib/assessment-utils';

interface AssessmentEvaluatorProps {
  assessment: Assessment;
  participants: AssessmentParticipant[];
  criteria: AssessmentCriteria[];
  onSubmit: (evaluatorName: string, evaluations: any[]) => Promise<boolean>;
  isLoading?: boolean;
}

export default function AssessmentEvaluator({ 
  assessment, 
  participants, 
  criteria, 
  onSubmit,
  isLoading = false 
}: AssessmentEvaluatorProps) {
  const [evaluatorName, setEvaluatorName] = useState('');
  const [evaluations, setEvaluations] = useState<{[key: string]: string}>({});
  const [notes, setNotes] = useState<{[key: string]: string}>({});
  const [submitted, setSubmitted] = useState(false);
  const [step, setStep] = useState<'name' | 'evaluate'>('name');

  const ratingOptions = [
    { value: 'kurang', label: 'Kurang', color: 'bg-red-500' },
    { value: 'cukup', label: 'Cukup', color: 'bg-yellow-500' },
    { value: 'baik', label: 'Baik', color: 'bg-blue-500' },
    { value: 'sangat_baik', label: 'Sangat Baik', color: 'bg-green-500' },
  ];

  const handleStartEvaluation = () => {
    if (evaluatorName.trim()) {
      setStep('evaluate');
    }
  };

  const handleRatingChange = (participantId: number, criteriaId: number, rating: string) => {
    const key = `${participantId}-${criteriaId}`;
    setEvaluations(prev => ({ ...prev, [key]: rating }));
  };

  const handleNotesChange = (participantId: number, criteriaId: number, note: string) => {
    const key = `${participantId}-${criteriaId}`;
    setNotes(prev => ({ ...prev, [key]: note }));
  };

  const handleSubmit = async () => {
    const evaluationData = [];
    
    for (const participant of participants) {
      for (const criterium of criteria) {
        const key = `${participant.id}-${criterium.id}`;
        const rating = evaluations[key];
        
        if (rating) {
          evaluationData.push({
            participant_id: participant.id,
            criteria_id: criterium.id,
            rating,
            notes: notes[key] || undefined,
          });
        }
      }
    }

    if (evaluationData.length === 0) {
      alert('Please provide at least one rating');
      return;
    }

    const success = await onSubmit(evaluatorName, evaluationData);
    if (success) {
      setSubmitted(true);
    }
  };

  const getTotalRatings = () => {
    return Object.keys(evaluations).length;
  };

  const getRequiredRatings = () => {
    return participants.length * criteria.length;
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-green-700">
              Evaluation Submitted!
            </CardTitle>
            <CardDescription>
              Thank you for your evaluation, {evaluatorName}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-700">
                  Your evaluation has been recorded successfully. The results will be compiled with other evaluators' feedback.
                </p>
              </div>
              <div className="text-sm text-muted-foreground">
                Assessment: {assessment.title}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'name') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Star className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Welcome Evaluator</CardTitle>
            <CardDescription>
              {assessment.title}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-800 mb-2">Assessment Details:</h4>
                <div className="text-sm text-blue-700 space-y-1">
                  <p>• Type: {assessment.assessment_type === 'group' ? 'Group' : 'Individual'} evaluation</p>
                  <p>• Participants: {participants.length}</p>
                  <p>• Criteria: {criteria.length}</p>
                  <p>• Total ratings needed: {getRequiredRatings()}</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Your Name *</label>
                <Input
                  type="text"
                  value={evaluatorName}
                  onChange={(e) => setEvaluatorName(e.target.value)}
                  placeholder="Enter your name as evaluator"
                  className="w-full"
                  maxLength={100}
                />
              </div>
              
              <Button
                onClick={handleStartEvaluation}
                disabled={!evaluatorName.trim()}
                className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                size="lg"
              >
                Start Evaluation
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10">
      {/* Fixed Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-lg font-semibold text-green-700">{assessment.title}</h2>
              <p className="text-sm text-muted-foreground">Evaluator: {evaluatorName}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Progress</div>
              <div className="text-lg font-bold text-green-600">
                {getTotalRatings()} / {getRequiredRatings()}
              </div>
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-green-600 to-teal-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(getTotalRatings() / getRequiredRatings()) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 pt-32">

        {/* Evaluation Grid */}
        <div className="space-y-6">
          {participants.map((participant) => (
            <Card key={participant.id} className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50">
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  {assessment.assessment_type === 'group' ? 'Group' : 'Participant'}: {participant.participant_name}
                  {participant.group_name && ` (${participant.group_name})`}
                </CardTitle>
                {participant.participant_order && (
                  <CardDescription>
                    Order: #{participant.participant_order}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  {criteria.map((criterium) => {
                    const key = `${participant.id}-${criterium.id}`;
                    const selectedRating = evaluations[key];
                    
                    return (
                      <div key={criterium.id} className="border border-muted rounded-lg p-4">
                        <div className="mb-4">
                          <h4 className="font-medium flex items-center gap-2">
                            {criterium.criteria_name}
                            <span className="text-xs bg-muted px-2 py-1 rounded">
                              Weight: {criterium.weight}
                            </span>
                          </h4>
                          {criterium.criteria_description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {criterium.criteria_description}
                            </p>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                          {ratingOptions.map((option) => (
                            <Button
                              key={option.value}
                              onClick={() => handleRatingChange(participant.id, criterium.id, option.value)}
                              className={`${
                                selectedRating === option.value 
                                  ? `${option.color} text-white ring-2 ring-white` 
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              } transition-all duration-200`}
                              size="sm"
                            >
                              {option.label}
                            </Button>
                          ))}
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Notes (Optional)
                          </label>
                          <Input
                            value={notes[key] || ''}
                            onChange={(e) => handleNotesChange(participant.id, criterium.id, e.target.value)}
                            placeholder="Add any additional comments..."
                            className="w-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Submit Button */}
        <div className="mt-8 text-center">
          <Card className="max-w-md mx-auto">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  {getTotalRatings() < getRequiredRatings() && (
                    <p className="text-yellow-600">
                      Please complete all ratings before submitting
                    </p>
                  )}
                  {getTotalRatings() === getRequiredRatings() && (
                    <p className="text-green-600">
                      All ratings completed! Ready to submit.
                    </p>
                  )}
                </div>
                
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                  size="lg"
                >
                  <Send className="h-4 w-4 mr-2" />
                  {isLoading ? 'Submitting...' : 'Submit Evaluation'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
