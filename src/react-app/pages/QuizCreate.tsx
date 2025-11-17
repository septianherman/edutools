import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { useNavigate, useParams } from 'react-router';
import QuizCreator from '@/react-app/components/QuizCreator';
import { QuizFormData } from '@/react-app/lib/quiz-utils';

export default function QuizCreate() {
  const [isLoading, setIsLoading] = useState(false);
  const [initialData, setInitialData] = useState<QuizFormData | undefined>();
  const navigate = useNavigate();
  const { quizId } = useParams<{ quizId: string }>();

  // Load existing quiz for editing
  useEffect(() => {
    if (quizId) {
      fetchQuizForEdit();
    }
  }, [quizId]);

  const fetchQuizForEdit = async () => {
    if (!quizId) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`/api/quizzes/${quizId}`);
      if (response.ok) {
        const data = await response.json();
        const formData: QuizFormData = {
          title: data.quiz.title,
          description: data.quiz.description || '',
          creator_name: data.quiz.creator_name || '',
          questions: data.questions.map((q: any) => ({
            question_text: q.question_text,
            option_a: q.option_a,
            option_b: q.option_b,
            option_c: q.option_c || '',
            option_d: q.option_d || '',
            correct_answer: q.correct_answer,
            time_limit: q.time_limit,
          }))
        };
        setInitialData(formData);
      }
    } catch (error) {
      console.error('Failed to fetch quiz:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (quiz: QuizFormData) => {
    setIsLoading(true);
    try {
      const url = quizId ? `/api/quizzes/${quizId}` : '/api/quizzes';
      const method = quizId ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quiz),
      });

      if (response.ok) {
        navigate('/quiz');
      } else {
        const error = await response.text();
        alert(`Failed to ${quizId ? 'update' : 'save'} quiz: ` + error);
      }
    } catch (error) {
      console.error(`Failed to ${quizId ? 'update' : 'save'} quiz:`, error);
      alert(`Failed to ${quizId ? 'update' : 'save'} quiz. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/quiz');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            onClick={handleBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Quizzes
          </Button>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {quizId ? 'Edit Quiz' : 'Create New Quiz'}
            </h1>
            <p className="text-muted-foreground">
              {quizId ? 'Update your quiz content and settings' : 'Build an engaging interactive quiz for your students'}
            </p>
          </div>
        </div>

        {/* Quiz Creator */}
        {(!quizId || initialData) && (
          <QuizCreator 
            onSave={handleSave} 
            initialData={initialData}
            isLoading={isLoading} 
          />
        )}
      </div>
    </div>
  );
}
