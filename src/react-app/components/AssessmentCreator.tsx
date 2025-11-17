import { useState } from 'react';
import { Plus, Trash2, Save, Upload, FileText } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';
import { AssessmentFormData, parseRandomizerExport } from '@/react-app/lib/assessment-utils';

interface AssessmentCreatorProps {
  onSave: (assessment: AssessmentFormData) => Promise<void>;
  initialData?: AssessmentFormData;
  isLoading?: boolean;
}

export default function AssessmentCreator({ onSave, initialData, isLoading = false }: AssessmentCreatorProps) {
  const [assessment, setAssessment] = useState<AssessmentFormData>(initialData || {
    title: '',
    description: '',
    creator_name: '',
    assessment_type: 'participant',
    max_evaluators: 10,
    participants: [],
    criteria: [{
      criteria_name: '',
      criteria_description: '',
      weight: 1,
    }]
  });

  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const { participants, type } = parseRandomizerExport(text);
      
      setAssessment(prev => ({
        ...prev,
        participants,
        assessment_type: type
      }));
      setUploadError(null);
    } catch (error) {
      setUploadError('Error parsing file: ' + (error as Error).message);
    }
  };

  const addCriteria = () => {
    setAssessment(prev => ({
      ...prev,
      criteria: [...prev.criteria, {
        criteria_name: '',
        criteria_description: '',
        weight: 1,
      }]
    }));
  };

  const removeCriteria = (index: number) => {
    if (assessment.criteria.length > 1) {
      setAssessment(prev => ({
        ...prev,
        criteria: prev.criteria.filter((_, i) => i !== index)
      }));
    }
  };

  const updateCriteria = (index: number, field: string, value: string | number) => {
    setAssessment(prev => ({
      ...prev,
      criteria: prev.criteria.map((c, i) => 
        i === index ? { ...c, [field]: value } : c
      )
    }));
  };

  const updateAssessment = (field: string, value: string | number) => {
    setAssessment(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    await onSave(assessment);
  };

  const isValid = assessment.title.trim() && 
    assessment.participants.length > 0 &&
    assessment.criteria.every(c => c.criteria_name.trim());

  return (
    <div className="space-y-6">
      {/* Assessment Info */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Information</CardTitle>
          <CardDescription>
            Set up your assessment details and import participants
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Assessment Title *</label>
            <Input
              value={assessment.title}
              onChange={(e) => updateAssessment('title', e.target.value)}
              placeholder="Enter assessment title..."
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <Input
              value={assessment.description}
              onChange={(e) => updateAssessment('description', e.target.value)}
              placeholder="Brief description of the assessment..."
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Creator Name</label>
            <Input
              value={assessment.creator_name}
              onChange={(e) => updateAssessment('creator_name', e.target.value)}
              placeholder="Your name..."
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Assessment Type</label>
            <select
              value={assessment.assessment_type}
              onChange={(e) => updateAssessment('assessment_type', e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-md bg-background"
            >
              <option value="participant">Individual Participants</option>
              <option value="group">Groups/Teams</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Maximum Evaluators</label>
            <Input
              type="number"
              min="1"
              max="100"
              value={assessment.max_evaluators}
              onChange={(e) => updateAssessment('max_evaluators', parseInt(e.target.value) || 10)}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Participants Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Import Participants
          </CardTitle>
          <CardDescription>
            Upload CSV file from RandomizerPro export or manual list
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Upload CSV File</label>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="w-full px-3 py-2 border border-input rounded-md bg-background file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium"
              />
            </div>

            {uploadError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{uploadError}</p>
              </div>
            )}

            {assessment.participants.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <h4 className="font-medium text-green-800 mb-2">
                  Participants Loaded ({assessment.participants.length})
                </h4>
                <div className="max-h-32 overflow-y-auto">
                  {assessment.participants.slice(0, 5).map((participant, index) => (
                    <div key={index} className="text-sm text-green-700">
                      {participant.participant_order}. {participant.participant_name}
                      {participant.group_name && ` (${participant.group_name})`}
                    </div>
                  ))}
                  {assessment.participants.length > 5 && (
                    <div className="text-sm text-green-600">
                      ... and {assessment.participants.length - 5} more
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Assessment Criteria */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Criteria</CardTitle>
          <CardDescription>
            Define the criteria for evaluation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {assessment.criteria.map((criteria, index) => (
              <div key={index} className="border border-muted rounded-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-medium">Criteria {index + 1}</h4>
                  {assessment.criteria.length > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeCriteria(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Criteria Name *</label>
                    <Input
                      value={criteria.criteria_name}
                      onChange={(e) => updateCriteria(index, 'criteria_name', e.target.value)}
                      placeholder="e.g., Presentation Quality"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Weight</label>
                    <select
                      value={criteria.weight}
                      onChange={(e) => updateCriteria(index, 'weight', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    >
                      {[1,2,3,4,5].map(w => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="mt-4">
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <Input
                    value={criteria.criteria_description}
                    onChange={(e) => updateCriteria(index, 'criteria_description', e.target.value)}
                    placeholder="Optional description..."
                  />
                </div>
              </div>
            ))}
            
            <Button
              variant="outline"
              onClick={addCriteria}
              className="w-full flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Criteria
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center">
        <Button
          onClick={handleSave}
          disabled={!isValid || isLoading}
          className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
          size="lg"
        >
          <Save className="h-4 w-4" />
          {isLoading ? 'Creating...' : 'Create Assessment'}
        </Button>
      </div>

      {/* Format Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <FileText className="h-5 w-5" />
            CSV Format Guide
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-blue-700 space-y-2">
            <p><strong>From RandomizerPro:</strong> Use exported CSV files directly</p>
            <p><strong>Manual format:</strong> name,order,group (optional)</p>
            <p><strong>Example:</strong> John Doe,1,Team A</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
