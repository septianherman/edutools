import { useState, useEffect } from 'react';
import { ArrowLeft, Settings, Share2, Users, ClipboardList, BarChart3, Copy, Check, Power, PowerOff, CheckSquare, Square, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { useNavigate, useParams } from 'react-router';
import { Assessment, AssessmentParticipant, AssessmentCriteria } from '@/react-app/lib/assessment-utils';

export default function AssessmentManage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [participants, setParticipants] = useState<AssessmentParticipant[]>([]);
  const [criteria, setCriteria] = useState<AssessmentCriteria[]>([]);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id) {
      fetchAssessment();
    }
  }, [id]);

  const fetchAssessment = async () => {
    try {
      const response = await fetch(`/api/assessments/${id}`);
      if (response.ok) {
        const data = await response.json();
        setAssessment(data.assessment);
        setParticipants(data.participants);
        setCriteria(data.criteria);
        setEvaluations(data.evaluations);
      } else {
        navigate('/assessment');
      }
    } catch (error) {
      console.error('Failed to fetch assessment:', error);
      navigate('/assessment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleActive = async () => {
    if (!assessment) return;

    try {
      const response = await fetch(`/api/assessments/${assessment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !assessment.is_active }),
      });

      if (response.ok) {
        setAssessment(prev => prev ? { ...prev, is_active: !prev.is_active } : null);
      }
    } catch (error) {
      console.error('Failed to toggle assessment status:', error);
    }
  };

  const copyEvaluationLink = async () => {
    if (!assessment) return;
    
    const link = `${window.location.origin}/evaluate/${assessment.access_token}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      prompt('Copy this evaluation link:', link);
    }
  };

  const handleViewResults = () => {
    navigate(`/assessment/results/${id}`);
  };

  const handleBack = () => {
    navigate('/assessment');
  };

  const handleToggleParticipant = async (participantId: number, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/assessments/${id}/participants/${participantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active_for_evaluation: !currentStatus }),
      });

      if (response.ok) {
        setParticipants(prev => prev.map(p => 
          p.id === participantId 
            ? { ...p, is_active_for_evaluation: !currentStatus }
            : p
        ));
      }
    } catch (error) {
      console.error('Failed to toggle participant status:', error);
    }
  };

  const handleSelectAll = async () => {
    try {
      const updates = participants.map(p => 
        fetch(`/api/assessments/${id}/participants/${p.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_active_for_evaluation: true }),
        })
      );

      await Promise.all(updates);
      setParticipants(prev => prev.map(p => ({ ...p, is_active_for_evaluation: true })));
    } catch (error) {
      console.error('Failed to select all participants:', error);
    }
  };

  const handleUnselectAll = async () => {
    try {
      const updates = participants.map(p => 
        fetch(`/api/assessments/${id}/participants/${p.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_active_for_evaluation: false }),
        })
      );

      await Promise.all(updates);
      setParticipants(prev => prev.map(p => ({ ...p, is_active_for_evaluation: false })));
    } catch (error) {
      console.error('Failed to unselect all participants:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-teal-500/10 to-blue-500/10 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Loading Assessment...</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-green-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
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
            <CardTitle>Assessment Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={handleBack}>Back to Assessments</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const uniqueEvaluators = [...new Set(evaluations.map(e => e.evaluator_name))];
  const activeParticipants = participants.filter(p => p.is_active_for_evaluation);
  const evaluationProgress = activeParticipants.length > 0 
    ? (evaluations.length / (activeParticipants.length * criteria.length * assessment.max_evaluators)) * 100
    : 0;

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
              Back to Assessments
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{assessment.title}</h1>
              <p className="text-muted-foreground">Assessment Management</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={handleToggleActive}
              variant={assessment.is_active ? "destructive" : "default"}
              className="flex items-center gap-2"
            >
              {assessment.is_active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
              {assessment.is_active ? 'Deactivate' : 'Activate'}
            </Button>
            <Button
              onClick={handleViewResults}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
            >
              <BarChart3 className="h-4 w-4" />
              View Results
            </Button>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-lg font-bold ${assessment.is_active ? 'text-green-600' : 'text-gray-600'}`}>
                {assessment.is_active ? 'Active' : 'Inactive'}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{assessment.assessment_type === 'group' ? 'Groups' : 'Participants'}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeParticipants.length}</div>
              <p className="text-xs text-muted-foreground">
                / {participants.length} total
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Evaluators</CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{uniqueEvaluators.length}</div>
              <p className="text-xs text-muted-foreground">
                / {assessment.max_evaluators} max
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Evaluations</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{evaluations.length}</div>
              <p className="text-xs text-muted-foreground">
                {evaluationProgress.toFixed(1)}% complete
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Evaluation Link */}
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5" />
              Evaluation Link
            </CardTitle>
            <CardDescription>
              Share this link with external evaluators to participate in the assessment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex-1 bg-white rounded-lg p-3 border border-blue-200 font-mono text-sm break-all">
                {window.location.origin}/evaluate/{assessment.access_token}
              </div>
              <Button
                onClick={copyEvaluationLink}
                variant="outline"
                className="flex items-center gap-2"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
            <div className="mt-3 text-sm text-muted-foreground">
              <strong>Access Token:</strong> {assessment.access_token}
            </div>
          </CardContent>
        </Card>

        {/* Assessment Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Participants */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    {assessment.assessment_type === 'group' ? 'Groups' : 'Participants'} ({participants.length})
                  </CardTitle>
                  <CardDescription>
                    Klik untuk mengaktifkan/nonaktifkan peserta dalam evaluasi
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSelectAll}
                    className="flex items-center gap-1 text-green-600 hover:text-green-700"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Select All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUnselectAll}
                    className="flex items-center gap-1 text-red-600 hover:text-red-700"
                  >
                    <XCircle className="h-4 w-4" />
                    Unselect All
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {participants.map((participant, index) => (
                  <div 
                    key={participant.id} 
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all hover:shadow-sm ${
                      participant.is_active_for_evaluation 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                    onClick={() => handleToggleParticipant(participant.id, participant.is_active_for_evaluation ?? false)}
                  >
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleParticipant(participant.id, participant.is_active_for_evaluation ?? false);
                        }}
                      >
                        {participant.is_active_for_evaluation ? (
                          <CheckSquare className="h-4 w-4 text-green-600" />
                        ) : (
                          <Square className="h-4 w-4 text-gray-400" />
                        )}
                      </Button>
                      <div>
                        <span className="font-medium">{participant.participant_name}</span>
                        {participant.group_name && (
                          <span className="text-sm text-muted-foreground ml-2">({participant.group_name})</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        #{participant.participant_order || index + 1}
                      </span>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        participant.is_active_for_evaluation 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {participant.is_active_for_evaluation ? 'Aktif' : 'Nonaktif'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Tip:</strong> Hanya peserta yang dicentang (aktif) yang akan muncul di halaman evaluasi untuk evaluator eksternal.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Criteria */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5" />
                Assessment Criteria ({criteria.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {criteria.map((criterion) => (
                  <div key={criterion.id} className="p-2 bg-muted/30 rounded">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{criterion.criteria_name}</span>
                      <span className="text-xs bg-primary/10 px-2 py-1 rounded">
                        Weight: {criterion.weight}
                      </span>
                    </div>
                    {criterion.criteria_description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {criterion.criteria_description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Evaluators List */}
        {uniqueEvaluators.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Evaluators ({uniqueEvaluators.length})</CardTitle>
              <CardDescription>
                People who have submitted evaluations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {uniqueEvaluators.map((evaluator, index) => {
                  const evaluatorEvaluations = evaluations.filter(e => e.evaluator_name === evaluator);
                  return (
                    <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                      <p className="font-medium text-sm">{evaluator}</p>
                      <p className="text-xs text-muted-foreground">
                        {evaluatorEvaluations.length} evaluations
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Progress Indicator */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Evaluation Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Completed Evaluations</span>
                <span>{evaluations.length} / {activeParticipants.length * criteria.length * assessment.max_evaluators}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-green-600 to-teal-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(evaluationProgress, 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {evaluationProgress.toFixed(1)}% complete (aktif saja)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
