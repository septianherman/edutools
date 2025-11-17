import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Users, Trophy } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { useNavigate, useParams } from 'react-router';
import QuizResultsExporter from '@/react-app/components/QuizResultsExporter';
import GameResults from '@/react-app/components/GameResults';

interface QuizSession {
  id: number;
  quiz_id: number;
  game_code: string;
  host_name: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface QuizParticipant {
  id: number;
  session_id: number;
  participant_name: string;
  score: number;
  is_connected: boolean;
  joined_at: string;
  updated_at: string;
}

interface QuizResponse {
  id: number;
  session_id: number;
  participant_id: number;
  question_id: number;
  selected_answer: string;
  is_correct: boolean;
  response_time: number;
  points_earned: number;
  created_at: string;
  question_text: string;
  correct_answer: string;
}

interface QuizQuestion {
  id: number;
  quiz_id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c?: string;
  option_d?: string;
  correct_answer: string;
  time_limit: number;
  question_order: number;
}

interface Quiz {
  id: number;
  title: string;
  description?: string;
  creator_name?: string;
}

export default function QuizResults() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<QuizSession | null>(null);
  const [participants, setParticipants] = useState<QuizParticipant[]>([]);
  const [responses, setResponses] = useState<QuizResponse[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionId) {
      fetchResults();
    }
  }, [sessionId]);

  const fetchResults = async () => {
    if (!sessionId) return;
    
    setIsLoading(true);
    try {
      // Fetch session details
      const sessionResponse = await fetch(`/api/game-sessions/${sessionId}`);
      if (!sessionResponse.ok) {
        throw new Error('Session not found');
      }
      
      const sessionData = await sessionResponse.json();
      setSession(sessionData.session);
      setParticipants(sessionData.participants || []);
      setQuiz(sessionData.quiz);
      setQuestions(sessionData.questions || []);

      // Fetch detailed responses
      const responsesResponse = await fetch(`/api/game-sessions/${sessionId}/responses`);
      if (responsesResponse.ok) {
        const responsesData = await responsesResponse.json();
        setResponses(responsesData);
      }
      
    } catch (error) {
      console.error('Error fetching results:', error);
      setError(error instanceof Error ? error.message : 'Failed to load results');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/quiz');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Loading Results...</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 flex items-center justify-center">
        <Card className="w-96 text-center">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
            <CardDescription>{error || 'Session not found'}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleBack}>Back to Quizzes</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10">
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
              Back to Quizzes
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Quiz Results</h1>
              <p className="text-muted-foreground">
                {quiz?.title} - Game Code: {session.game_code}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {new Date(session.created_at).toLocaleString('id-ID')}
          </div>
        </div>

        {/* Session Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Quiz Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Host</p>
                <p className="font-semibold">{session.host_name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Participants</p>
                <p className="font-semibold flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {participants.length}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Questions</p>
                <p className="font-semibold">{questions.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="font-semibold capitalize">{session.status}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Final Results Display */}
        <div className="mb-8">
          <GameResults
            participants={participants}
            isFinalResults={true}
          />
        </div>

        {/* Export Options */}
        {responses.length > 0 && (
          <QuizResultsExporter
            session={session}
            participants={participants}
            responses={responses}
            questions={questions}
          />
        )}
      </div>
    </div>
  );
}
