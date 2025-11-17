import { Trophy, Medal, Award, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { GameParticipant, QuizQuestion } from '@/react-app/lib/quiz-utils';
import FireworksAnimation from '@/react-app/components/FireworksAnimation';

interface GameResultsProps {
  participants: GameParticipant[];
  question?: QuizQuestion;
  isQuestionResult?: boolean;
  isFinalResults?: boolean;
}

export default function GameResults({ 
  participants, 
  question, 
  isQuestionResult = false,
  isFinalResults = false
}: GameResultsProps) {
  const sortedParticipants = [...participants].sort((a, b) => b.score - a.score);
  const topThree = sortedParticipants.slice(0, 3);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2: return <Medal className="h-6 w-6 text-gray-400" />;
      case 3: return <Award className="h-6 w-6 text-amber-600" />;
      default: return null;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'from-yellow-400 to-yellow-600';
      case 2: return 'from-gray-300 to-gray-500';
      case 3: return 'from-amber-400 to-amber-600';
      default: return 'from-blue-400 to-blue-600';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 relative">
      {/* Fireworks Animation for Final Results */}
      {isFinalResults && <FireworksAnimation />}
      {/* Header */}
      <Card className={`text-center border-purple-200 ${isFinalResults ? 'bg-gradient-to-r from-yellow-400/20 via-orange-400/20 to-red-400/20 shadow-2xl shadow-yellow-500/20' : 'bg-gradient-to-r from-purple-500/10 to-pink-500/10'}`}>
        <CardHeader>
          <CardTitle className={`text-3xl font-bold ${isFinalResults ? 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 animate-pulse' : ''}`}>
            {isFinalResults ? '🎉 Final Results 🎉' : 
             isQuestionResult ? '📊 Question Results' : '🏆 Leaderboard'}
          </CardTitle>
          {isQuestionResult && question && (
            <CardDescription className="text-lg">
              Question {question.question_order}: {question.question_text}
            </CardDescription>
          )}
          {isFinalResults && (
            <CardDescription className="text-lg font-medium text-orange-700">
              🏆 Congratulations to all participants! 🏆
            </CardDescription>
          )}
        </CardHeader>
      </Card>

      {/* Podium for Top 3 */}
      {isFinalResults && topThree.length > 0 && (
        <Card className="bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-center text-amber-800">🏆 Top Performers 🏆</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center items-end gap-4 mb-6">
              {/* 2nd Place */}
              {topThree[1] && (
                <div className="text-center">
                  <div className="w-20 h-16 bg-gradient-to-t from-gray-300 to-gray-500 rounded-t-lg flex items-end justify-center text-white font-bold text-2xl mb-2 animate-bounce">
                    2
                  </div>
                  <div className="w-24 bg-white border-2 border-gray-300 rounded-lg p-3 transform hover:scale-105 transition-transform">
                    <Medal className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                    <p className="font-bold text-sm truncate">{topThree[1].participant_name}</p>
                    <p className="text-sm text-muted-foreground">{topThree[1].score} pts</p>
                  </div>
                </div>
              )}

              {/* 1st Place */}
              {topThree[0] && (
                <div className="text-center">
                  <div className="w-24 h-20 bg-gradient-to-t from-yellow-400 to-yellow-600 rounded-t-lg flex items-end justify-center text-white font-bold text-3xl mb-2 animate-bounce shadow-lg shadow-yellow-500/50">
                    1
                  </div>
                  <div className="w-28 bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-400 rounded-lg p-4 transform hover:scale-105 transition-transform shadow-lg">
                    <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-2 animate-pulse" />
                    <p className="font-bold text-sm truncate text-yellow-800">{topThree[0].participant_name}</p>
                    <p className="text-sm text-yellow-600 font-semibold">{topThree[0].score} pts</p>
                  </div>
                </div>
              )}

              {/* 3rd Place */}
              {topThree[2] && (
                <div className="text-center">
                  <div className="w-20 h-12 bg-gradient-to-t from-amber-400 to-amber-600 rounded-t-lg flex items-end justify-center text-white font-bold text-xl mb-2 animate-bounce">
                    3
                  </div>
                  <div className="w-24 bg-white border-2 border-amber-400 rounded-lg p-3 transform hover:scale-105 transition-transform">
                    <Award className="h-6 w-6 text-amber-600 mx-auto mb-2" />
                    <p className="font-bold text-sm truncate">{topThree[2].participant_name}</p>
                    <p className="text-sm text-muted-foreground">{topThree[2].score} pts</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Full Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {isFinalResults ? 'Final Rankings' : 'Current Standings'}
          </CardTitle>
          <CardDescription>
            {participants.length} participants
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sortedParticipants.map((participant, index) => {
              const rank = index + 1;
              return (
                <div
                  key={participant.id}
                  className={`flex items-center gap-4 p-4 rounded-lg border transition-all duration-200 ${
                    rank <= 3 
                      ? `bg-gradient-to-r ${getRankColor(rank)}/10 border-${rank === 1 ? 'yellow' : rank === 2 ? 'gray' : 'amber'}-300` 
                      : 'bg-muted/50 border-muted'
                  }`}
                >
                  {/* Rank */}
                  <div className="flex items-center gap-2 min-w-[60px]">
                    <span className="text-2xl font-bold text-muted-foreground">
                      #{rank}
                    </span>
                    {getRankIcon(rank)}
                  </div>

                  {/* Participant Info */}
                  <div className="flex-1">
                    <p className="font-semibold text-lg">
                      {participant.participant_name}
                    </p>
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${
                        participant.is_connected ? 'bg-green-500' : 'bg-gray-400'
                      }`} />
                      <span className="text-sm text-muted-foreground">
                        {participant.is_connected ? 'Connected' : 'Disconnected'}
                      </span>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <p className="text-2xl font-bold">
                      {participant.score}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      points
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Question Answer (for question results) */}
      {isQuestionResult && question && (
        <Card>
          <CardHeader>
            <CardTitle>Correct Answer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-green-100 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold">
                  {question.correct_answer}
                </div>
                <span className="text-lg font-semibold">
                  {question.correct_answer === 'A' ? question.option_a :
                   question.correct_answer === 'B' ? question.option_b :
                   question.correct_answer === 'C' ? question.option_c :
                   question.option_d}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
