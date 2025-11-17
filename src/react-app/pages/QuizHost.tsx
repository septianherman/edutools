import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Users, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { useNavigate, useParams } from 'react-router';
import { useGameSession } from '@/react-app/hooks/useGameSession';
import { generateGameCode } from '@/react-app/lib/quiz-utils';
import { getGameAudioManager } from '@/react-app/lib/audio-utils';
import GameLobby from '@/react-app/components/GameLobby';
import GamePlay from '@/react-app/components/GamePlay';
import GameResults from '@/react-app/components/GameResults';
import AudioTestButton from '@/react-app/components/AudioTestButton';

export default function QuizHost() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [gamePhase, setGamePhase] = useState<'setup' | 'lobby' | 'playing' | 'results' | 'finished'>('setup');
  const [isMuted, setIsMuted] = useState(false);
  
  const audioManagerRef = useRef(getGameAudioManager());

  const { 
    session, 
    participants, 
    quiz, 
    questions, 
    currentQuestion,
    isLoading, 
    error,
    updateSession 
  } = useGameSession(sessionId || undefined);

  // Initialize audio manager
  useEffect(() => {
    const audioManager = audioManagerRef.current;
    
    return () => {
      // Cleanup audio on unmount
      audioManager.cleanup();
    };
  }, []);

  // Control music based on game phase
  useEffect(() => {
    const audioManager = audioManagerRef.current;
    audioManager.setMuted(isMuted);

    const handleAudio = async () => {
      if (isMuted) {
        audioManager.stopAllMusic();
        return;
      }

      try {
        if (gamePhase === 'playing' && !showResults && timeRemaining > 0) {
          // Play tense music during questions
          await audioManager.playTenseMusic();
        } else if (gamePhase === 'finished') {
          // Play victory music for final results
          await audioManager.playVictoryMusic();
        } else if (showResults && gamePhase === 'playing') {
          // Stop music when showing question results (timeout music already handled in timer)
          setTimeout(() => {
            audioManager.stopAllMusic();
          }, 2000); // Let timeout music play for 2 seconds before stopping
        }
      } catch (error) {
        console.error('❌ Audio control error:', error);
      }
    };

    // Debounce audio control to prevent rapid changes
    const timeoutId = setTimeout(handleAudio, 300);
    return () => clearTimeout(timeoutId);
  }, [gamePhase, showResults, isMuted, timeRemaining]);

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const createGameSession = async () => {
    if (!quizId) return;

    try {
      const response = await fetch('/api/game-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quiz_id: parseInt(quizId),
          game_code: generateGameCode(),
          host_name: 'Quiz Host',
          max_participants: 100,
        }),
      });

      if (response.ok) {
        const newSession = await response.json();
        setSessionId(newSession.id);
        setGamePhase('lobby');
      } else {
        alert('Failed to create game session');
      }
    } catch (error) {
      console.error('Failed to create session:', error);
      alert('Failed to create game session');
    }
  };

  const startGame = async () => {
    if (!session) return;
    
    // Initialize audio context with user interaction
    try {
      const audioManager = audioManagerRef.current;
      console.log('🎵 Initializing audio context with user gesture...');
      
      // Enable audio context with user gesture
      await audioManager.enableAudioWithUserGesture();
      
      // Test audio functionality
      await audioManager.testAudio();
      
      console.log('✅ Audio context ready for quiz');
    } catch (error) {
      console.error('❌ Audio context setup failed:', error);
    }
    
    await updateSession({ 
      status: 'playing',
      current_question: 0 
    });
    setCurrentQuestionIndex(0);
    setGamePhase('playing');
    startQuestionTimer();
  };

  const startQuestionTimer = () => {
    if (!currentQuestion) return;
    
    setTimeRemaining(currentQuestion.time_limit);
    setShowResults(false);
    
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          
          // Play timeout music before showing results
          const playTimeoutAudio = async () => {
            try {
              if (!isMuted) {
                const audioManager = audioManagerRef.current;
                await audioManager.playTimeoutMusic();
              }
            } catch (error) {
              console.error('❌ Failed to play timeout music:', error);
            }
          };
          
          playTimeoutAudio();
          
          // Delay showing results to allow timeout music to play
          setTimeout(() => {
            setShowResults(true);
          }, 500);
          
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const nextQuestion = async () => {
    if (!session || !questions) return;
    
    const nextIndex = currentQuestionIndex + 1;
    
    if (nextIndex >= questions.length) {
      // Game finished
      await updateSession({ status: 'finished' });
      setGamePhase('finished');
    } else {
      // Next question
      await updateSession({ current_question: nextIndex });
      setCurrentQuestionIndex(nextIndex);
      setShowResults(false);
      setTimeout(startQuestionTimer, 2000); // 2 second delay before starting timer
    }
  };

  const handleBack = () => {
    navigate('/quiz');
  };

  const restartGame = async () => {
    if (!session) return;
    
    await updateSession({ 
      status: 'waiting',
      current_question: 0 
    });
    setCurrentQuestionIndex(0);
    setGamePhase('lobby');
    setShowResults(false);
  };

  if (isLoading && gamePhase === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Setting up quiz...</CardTitle>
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

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 flex items-center justify-center">
        <Card className="w-96 text-center">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
            <CardDescription>{error}</CardDescription>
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
            {quiz && (
              <div>
                <h1 className="text-2xl font-bold">{quiz.title}</h1>
                <p className="text-muted-foreground">Host Dashboard</p>
              </div>
            )}
          </div>
          
          {session && gamePhase !== 'setup' && (
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Session: {session.game_code}
              </div>
              <AudioTestButton />
              <Button
                onClick={toggleMute}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {isMuted ? 'Unmute' : 'Mute'}
              </Button>
              {gamePhase === 'finished' && (
                <Button
                  onClick={restartGame}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  New Game
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Game Content */}
        {gamePhase === 'setup' && (
          <Card className="max-w-2xl mx-auto text-center">
            <CardHeader>
              <CardTitle className="text-2xl">Ready to Host?</CardTitle>
              <CardDescription>
                {quiz?.title} • {questions?.length || 0} questions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Create a game session and invite participants to join with a game code.
                </p>
                <Button
                  onClick={createGameSession}
                  size="lg"
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  <Users className="h-5 w-5 mr-2" />
                  Create Game Session
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  🎵 Audio akan diaktifkan saat game dimulai. Pastikan browser mengizinkan audio.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {gamePhase === 'lobby' && session && (
          <GameLobby
            session={session}
            participants={participants}
            isHost={true}
            onStartGame={startGame}
            onUpdateSession={updateSession}
          />
        )}

        {gamePhase === 'playing' && currentQuestion && (
          <>
            {showResults ? (
              <GameResults
                participants={participants}
                question={currentQuestion}
                isQuestionResult={true}
              />
            ) : (
              <GamePlay
                question={currentQuestion}
                participants={participants}
                isHost={true}
                timeRemaining={timeRemaining}
                onNextQuestion={nextQuestion}
                onShowResults={() => setShowResults(true)}
              />
            )}

            {showResults && (
              <div className="text-center mt-8">
                <Button
                  onClick={nextQuestion}
                  size="lg"
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  {currentQuestionIndex + 1 >= questions.length ? 'Show Final Results' : 'Next Question'}
                </Button>
              </div>
            )}
          </>
        )}

        {gamePhase === 'finished' && (
          <GameResults
            participants={participants}
            isFinalResults={true}
          />
        )}
      </div>
    </div>
  );
}
