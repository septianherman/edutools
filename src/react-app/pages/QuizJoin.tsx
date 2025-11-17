import { useState, useEffect } from 'react';

import { useGameSession } from '@/react-app/hooks/useGameSession';
import JoinGame from '@/react-app/components/JoinGame';
import GameLobby from '@/react-app/components/GameLobby';
import GamePlay from '@/react-app/components/GamePlay';
import GameResults from '@/react-app/components/GameResults';

export default function QuizJoin() {
  
  const [gameCode, setGameCode] = useState<string>('');
  const [participantId, setParticipantId] = useState<number | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);

  const { 
    session, 
    participants, 
    quiz: _quiz, 
    questions: _questions, 
    currentQuestion,
    submitAnswer
  } = useGameSession(undefined, gameCode);

  const handleJoin = async (code: string, playerName: string): Promise<boolean> => {
    setIsJoining(true);
    setJoinError(null);
    
    try {
      // First verify the game code exists
      const sessionResponse = await fetch(`/api/game-sessions/by-code/${code}`);
      if (!sessionResponse.ok) {
        if (sessionResponse.status === 404) {
          setJoinError('Game not found. Please check the game code.');
        } else {
          setJoinError('Failed to connect to game. Please try again.');
        }
        return false;
      }
      
      const sessionData = await sessionResponse.json();
      if (sessionData.session.status !== 'waiting') {
        setJoinError('Game has already started or ended.');
        return false;
      }

      // Check if game is full before attempting to join
      const participantCount = sessionData.participants?.length || 0;
      const maxParticipants = sessionData.session.max_participants || 100;
      
      if (participantCount >= maxParticipants) {
        setJoinError('Game is full. Please try again later.');
        return false;
      }
      
      // Check for duplicate names
      const existingNames = sessionData.participants?.map((p: any) => p.participant_name.toLowerCase()) || [];
      if (existingNames.includes(playerName.toLowerCase())) {
        setJoinError('This name is already taken. Please choose a different name.');
        return false;
      }
      
      // Directly join the session using the session ID from the response
      const joinResponse = await fetch(`/api/game-sessions/${sessionData.session.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participant_name: playerName }),
      });
      
      if (!joinResponse.ok) {
        const errorData = await joinResponse.json().catch(() => ({}));
        setJoinError(errorData.error || 'Failed to join game. Please try again.');
        return false;
      }
      
      const participant = await joinResponse.json();
      
      // Set game code and participant ID for the session
      setGameCode(code);
      setParticipantId(participant.id);
      
      return true;
    } catch (error) {
      console.error('Join error:', error);
      setJoinError('Connection failed. Please check your internet and try again.');
      return false;
    } finally {
      setIsJoining(false);
    }
  };

  const handleAnswer = async (answer: string, responseTime: number) => {
    if (!participantId || !currentQuestion || hasAnswered) return;
    
    setHasAnswered(true);
    await submitAnswer(participantId, currentQuestion.id, answer, responseTime);
  };

  // Reset answered state when question changes
  useEffect(() => {
    if (session?.current_question !== currentQuestionIndex) {
      setCurrentQuestionIndex(session?.current_question || 0);
      setHasAnswered(false);
    }
  }, [session?.current_question, currentQuestionIndex]);

  // Timer effect
  useEffect(() => {
    if (!currentQuestion || session?.status !== 'playing') return;
    
    setTimeRemaining(currentQuestion.time_limit);
    
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          
          // Visual feedback for participants when time runs out
          if (!hasAnswered) {
            console.log('⏰ Time is up for participant');
          }
          
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestion, session?.status, hasAnswered]);

  // Not joined yet
  if (!session || !participantId) {
    return (
      <JoinGame
        onJoin={handleJoin}
        isLoading={isJoining}
        error={joinError}
      />
    );
  }

  // Game states
  if (session.status === 'waiting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10">
        <div className="container mx-auto px-4 py-8">
          <GameLobby
            session={session}
            participants={participants}
            isHost={false}
          />
        </div>
      </div>
    );
  }

  if (session.status === 'playing' && currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10">
        <div className="container mx-auto px-4 py-8">
          <GamePlay
            question={currentQuestion}
            participants={participants}
            isParticipant={true}
            participantId={participantId}
            onAnswer={handleAnswer}
            timeRemaining={timeRemaining}
            hasAnswered={hasAnswered}
          />
        </div>
      </div>
    );
  }

  if (session.status === 'results' || session.status === 'finished') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10">
        <div className="container mx-auto px-4 py-8">
          <GameResults
            participants={participants}
            question={session.status === 'results' ? currentQuestion || undefined : undefined}
            isQuestionResult={session.status === 'results'}
            isFinalResults={session.status === 'finished'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Connecting to game...</h2>
        <p className="text-muted-foreground">Please wait while we connect you to the game session.</p>
      </div>
    </div>
  );
}
