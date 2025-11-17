import { useState } from 'react';
import { Clock, Trophy, Users } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { QuizQuestion, GameParticipant, getAnswerColor, getAnswerLabel, formatTime } from '@/react-app/lib/quiz-utils';

interface GamePlayProps {
  question: QuizQuestion;
  participants: GameParticipant[];
  isHost?: boolean;
  isParticipant?: boolean;
  participantId?: number;
  onAnswer?: (answer: string, responseTime: number) => void;
  onNextQuestion?: () => void;
  onShowResults?: () => void;
  timeRemaining: number;
  hasAnswered?: boolean;
}

export default function GamePlay({ 
  question, 
  participants, 
  isHost = false,
  isParticipant = false,
  participantId: _,
  onAnswer,
  onNextQuestion,
  onShowResults,
  timeRemaining,
  hasAnswered = false
}: GamePlayProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [startTime] = useState(Date.now());

  const options = [
    { key: 'A', text: question.option_a },
    { key: 'B', text: question.option_b },
    ...(question.option_c ? [{ key: 'C', text: question.option_c }] : []),
    ...(question.option_d ? [{ key: 'D', text: question.option_d }] : []),
  ];

  const handleAnswerSelect = (answer: string) => {
    if (hasAnswered || !isParticipant) return;
    
    setSelectedAnswer(answer);
    const responseTime = Math.floor((Date.now() - startTime) / 1000);
    onAnswer?.(answer, responseTime);
  };

  const connectedParticipants = participants.filter(p => p.is_connected);
  const progressPercentage = ((question.time_limit - timeRemaining) / question.time_limit) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Question Header */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-200">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            Question {question.question_order}
          </CardTitle>
          <CardDescription className="text-lg">
            {question.question_text}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Timer - Only visible to host */}
          {isHost && (
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 bg-white/50 backdrop-blur-sm rounded-full px-6 py-3 border border-white/20">
                <Clock className="h-5 w-5" />
                <span className="text-2xl font-mono font-bold">
                  {formatTime(timeRemaining)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
                <div 
                  className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          )}

          {/* Answer Options */}
          {isParticipant && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {options.map((option) => (
                <Button
                  key={option.key}
                  onClick={() => handleAnswerSelect(option.key)}
                  disabled={hasAnswered || timeRemaining <= 0}
                  className={`${getAnswerColor(option.key)} text-white font-semibold text-lg p-6 h-auto transition-all duration-200 ${
                    selectedAnswer === option.key ? 'ring-4 ring-white' : ''
                  } ${hasAnswered ? 'opacity-50' : 'hover:scale-105'} text-left justify-start`}
                >
                  <div className="flex items-start gap-3 w-full">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                      {getAnswerLabel(option.key)}
                    </div>
                    <span className="text-left flex-1 break-words whitespace-normal leading-relaxed">{option.text}</span>
                  </div>
                </Button>
              ))}
            </div>
          )}

          {/* Host View */}
          {isHost && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {options.map((option) => (
                <div
                  key={option.key}
                  className={`${getAnswerColor(option.key)} text-white font-semibold text-lg p-6 rounded-lg`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                      {getAnswerLabel(option.key)}
                    </div>
                    <span className="text-left flex-1 break-words whitespace-normal leading-relaxed">{option.text}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Status Messages */}
          {isParticipant && hasAnswered && (
            <div className="text-center mt-6">
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full">
                <Trophy className="h-4 w-4" />
                Answer submitted! Waiting for others...
              </div>
            </div>
          )}

          {isParticipant && timeRemaining <= 0 && !hasAnswered && (
            <div className="text-center mt-6">
              <div className="inline-flex items-center gap-2 bg-red-100 text-red-800 px-4 py-2 rounded-full">
                <Clock className="h-4 w-4" />
                Time's up!
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Participants Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Participant Status ({connectedParticipants.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {connectedParticipants.map((participant) => (
              <div
                key={participant.id}
                className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-3 text-center"
              >
                <p className="font-medium text-sm truncate">
                  {participant.participant_name}
                </p>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-xs text-muted-foreground">
                    {participant.score} pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Host Controls */}
      {isHost && timeRemaining <= 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4 justify-center">
              <Button
                onClick={onShowResults}
                variant="outline"
                size="lg"
              >
                Show Results
              </Button>
              <Button
                onClick={onNextQuestion}
                size="lg"
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                Next Question
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
