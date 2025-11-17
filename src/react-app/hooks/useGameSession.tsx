import { useState, useEffect, useCallback } from 'react';
import { GameSession, GameParticipant, Quiz, QuizQuestion } from '@/react-app/lib/quiz-utils';

interface UseGameSessionResult {
  session: GameSession | null;
  participants: GameParticipant[];
  quiz: Quiz | null;
  questions: QuizQuestion[];
  currentQuestion: QuizQuestion | null;
  isLoading: boolean;
  error: string | null;
  refreshSession: () => Promise<void>;
  updateSession: (updates: Partial<GameSession>) => Promise<void>;
  joinSession: (name: string) => Promise<GameParticipant | null>;
  submitAnswer: (participantId: number, questionId: number, answer: string, responseTime: number) => Promise<void>;
}

export function useGameSession(sessionId?: number, gameCode?: string): UseGameSessionResult {
  const [session, setSession] = useState<GameSession | null>(null);
  const [participants, setParticipants] = useState<GameParticipant[]>([]);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentQuestion = questions.find(q => 
    q.question_order === (session?.current_question || 0) + 1
  ) || null;

  const fetchSession = useCallback(async () => {
    if (!sessionId && !gameCode) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const endpoint = sessionId 
        ? `/api/game-sessions/${sessionId}`
        : `/api/game-sessions/by-code/${gameCode}`;
      
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error('Failed to fetch session');
      }
      
      const data = await response.json();
      setSession(data.session);
      setParticipants(data.participants || []);
      setQuiz(data.quiz);
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, gameCode]);

  const updateSession = async (updates: Partial<GameSession>) => {
    if (!session) return;
    
    try {
      const response = await fetch(`/api/game-sessions/${session.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update session');
      }
      
      await fetchSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update session');
    }
  };

  const joinSession = async (name: string): Promise<GameParticipant | null> => {
    if (!session) return null;
    
    try {
      const response = await fetch(`/api/game-sessions/${session.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participant_name: name }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to join session');
      }
      
      const participant = await response.json();
      await fetchSession(); // Refresh to get updated participants
      return participant;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join session');
      return null;
    }
  };

  const submitAnswer = async (
    participantId: number, 
    questionId: number, 
    answer: string, 
    responseTime: number
  ) => {
    if (!session) return;
    
    try {
      const response = await fetch(`/api/game-sessions/${session.id}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participant_id: participantId,
          question_id: questionId,
          selected_answer: answer,
          response_time: responseTime,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to submit answer');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit answer');
    }
  };

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  // Poll for updates during active games
  useEffect(() => {
    if (!session || session.status === 'finished') return;
    
    const interval = setInterval(fetchSession, 2000);
    return () => clearInterval(interval);
  }, [session?.status, fetchSession]);

  return {
    session,
    participants,
    quiz,
    questions,
    currentQuestion,
    isLoading,
    error,
    refreshSession: fetchSession,
    updateSession,
    joinSession,
    submitAnswer,
  };
}
