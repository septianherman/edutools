import { useState } from 'react';
import { Plus, Trash2, Save, Eye } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';
import { QuizFormData } from '@/react-app/lib/quiz-utils';
import QuizImporter from '@/react-app/components/QuizImporter';
import RichTextEditor from '@/react-app/components/RichTextEditor';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/react-app/components/ui/tabs';
import { TabsProvider } from '@/react-app/hooks/useTabs';

interface QuizCreatorProps {
  onSave: (quiz: QuizFormData) => Promise<void>;
  initialData?: QuizFormData;
  isLoading?: boolean;
}

export default function QuizCreator({ onSave, initialData, isLoading = false }: QuizCreatorProps) {
  const [quiz, setQuiz] = useState<QuizFormData>(initialData || {
    title: '',
    description: '',
    creator_name: '',
    questions: [{
      question_text: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_answer: 'A',
      time_limit: 30,
    }]
  });

  const [previewMode, setPreviewMode] = useState(false);

  const addQuestion = () => {
    setQuiz(prev => ({
      ...prev,
      questions: [...prev.questions, {
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: 'A',
        time_limit: 30,
      }]
    }));
  };

  const removeQuestion = (index: number) => {
    if (quiz.questions.length > 1) {
      setQuiz(prev => ({
        ...prev,
        questions: prev.questions.filter((_, i) => i !== index)
      }));
    }
  };

  const updateQuestion = (index: number, field: string, value: string | number) => {
    setQuiz(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => 
        i === index ? { ...q, [field]: value } : q
      )
    }));
  };

  const updateQuiz = (field: string, value: string) => {
    setQuiz(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    await onSave(quiz);
  };

  const handleImportQuestions = (importedQuestions: any[]) => {
    setQuiz(prev => ({
      ...prev,
      questions: [...prev.questions, ...importedQuestions]
    }));
  };

  const isValid = quiz.title.trim() && 
    quiz.questions.every(q => 
      q.question_text.trim() && 
      q.option_a.trim() && 
      q.option_b.trim() && 
      q.correct_answer
    );

  if (previewMode) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Preview: {quiz.title}</h2>
          <Button variant="outline" onClick={() => setPreviewMode(false)}>
            Back to Edit
          </Button>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>{quiz.title}</CardTitle>
            {quiz.description && (
              <CardDescription>{quiz.description}</CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              {quiz.questions.length} questions
            </p>
          </CardContent>
        </Card>

        {quiz.questions.map((question, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="text-lg">
                Question {index + 1}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="text-lg mb-4" 
                dangerouslySetInnerHTML={{ __html: question.question_text }}
              ></div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className={`p-4 rounded-lg text-white font-semibold ${
                  question.correct_answer === 'A' ? 'bg-green-500' : 'bg-red-500'
                }`}>
                  A) {question.option_a}
                </div>
                <div className={`p-4 rounded-lg text-white font-semibold ${
                  question.correct_answer === 'B' ? 'bg-green-500' : 'bg-blue-500'
                }`}>
                  B) {question.option_b}
                </div>
                {question.option_c && (
                  <div className={`p-4 rounded-lg text-white font-semibold ${
                    question.correct_answer === 'C' ? 'bg-green-500' : 'bg-yellow-500'
                  }`}>
                    C) {question.option_c}
                  </div>
                )}
                {question.option_d && (
                  <div className={`p-4 rounded-lg text-white font-semibold ${
                    question.correct_answer === 'D' ? 'bg-green-500' : 'bg-green-600'
                  }`}>
                    D) {question.option_d}
                  </div>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Time limit: {question.time_limit} seconds
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <TabsProvider defaultValue="create">
      <div className="space-y-6">
        {/* Tabs */}
        <Tabs>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="create">Buat Soal</TabsTrigger>
            <TabsTrigger value="import">Import Soal</TabsTrigger>
          </TabsList>
          
          <TabsContent value="create">
            {/* Quiz Header */}
      <Card>
        <CardHeader>
          <CardTitle>Quiz Information</CardTitle>
          <CardDescription>
            Set up your quiz details and questions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Quiz Title *</label>
            <Input
              value={quiz.title}
              onChange={(e) => updateQuiz('title', e.target.value)}
              placeholder="Enter quiz title..."
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <Input
              value={quiz.description}
              onChange={(e) => updateQuiz('description', e.target.value)}
              placeholder="Brief description of the quiz..."
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Creator Name</label>
            <Input
              value={quiz.creator_name}
              onChange={(e) => updateQuiz('creator_name', e.target.value)}
              placeholder="Your name..."
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Questions */}
      {quiz.questions.map((question, index) => (
        <Card key={index}>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg">Question {index + 1}</CardTitle>
              {quiz.questions.length > 1 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeQuestion(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Question *</label>
              <RichTextEditor
                value={question.question_text}
                onChange={(value) => updateQuestion(index, 'question_text', value)}
                placeholder="Enter your question..."
                height="120px"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Option A *</label>
                <Input
                  value={question.option_a}
                  onChange={(e) => updateQuestion(index, 'option_a', e.target.value)}
                  placeholder="Option A"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Option B *</label>
                <Input
                  value={question.option_b}
                  onChange={(e) => updateQuestion(index, 'option_b', e.target.value)}
                  placeholder="Option B"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Option C</label>
                <Input
                  value={question.option_c}
                  onChange={(e) => updateQuestion(index, 'option_c', e.target.value)}
                  placeholder="Option C (optional)"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Option D</label>
                <Input
                  value={question.option_d}
                  onChange={(e) => updateQuestion(index, 'option_d', e.target.value)}
                  placeholder="Option D (optional)"
                  className="w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Correct Answer *</label>
                <select
                  value={question.correct_answer}
                  onChange={(e) => updateQuestion(index, 'correct_answer', e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  {question.option_c && <option value="C">C</option>}
                  {question.option_d && <option value="D">D</option>}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Time Limit (seconds)</label>
                <select
                  value={question.time_limit}
                  onChange={(e) => updateQuestion(index, 'time_limit', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  <option value={15}>15 seconds</option>
                  <option value={30}>30 seconds</option>
                  <option value={45}>45 seconds</option>
                  <option value={60}>60 seconds</option>
                  <option value={90}>90 seconds</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center">
        <Button
          variant="outline"
          onClick={addQuestion}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Question
        </Button>
        
        <Button
          variant="outline"
          onClick={() => setPreviewMode(true)}
          className="flex items-center gap-2"
          disabled={!isValid}
        >
          <Eye className="h-4 w-4" />
          Preview
        </Button>
        
        <Button
          onClick={handleSave}
          disabled={!isValid || isLoading}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
        >
          <Save className="h-4 w-4" />
          {isLoading ? 'Saving...' : 'Save Quiz'}
        </Button>
      </div>
          </TabsContent>
          
          <TabsContent value="import">
            <QuizImporter onImport={handleImportQuestions} />
          </TabsContent>
        </Tabs>
      </div>
    </TabsProvider>
  );
}
