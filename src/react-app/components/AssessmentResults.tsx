import { Trophy, Medal, Award, Download, BarChart3, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { Assessment, AssessmentResult, DetailedResult, formatScore, getScoreColor, generateAssessmentReport } from '@/react-app/lib/assessment-utils';

interface AssessmentResultsProps {
  assessment: Assessment;
  results: AssessmentResult[];
  detailedResults: DetailedResult[];
  onDownloadReport?: () => void;
}

export default function AssessmentResults({ 
  assessment, 
  results, 
  detailedResults,
  onDownloadReport: _ 
}: AssessmentResultsProps) {
  const topThree = results.slice(0, 3);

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

  const handleDownloadReport = () => {
    const reportContent = generateAssessmentReport(assessment, results, detailedResults);
    
    const blob = new Blob([reportContent], { 
      type: 'application/msword;charset=utf-8' 
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Laporan_Penilaian_${assessment.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Group detailed results by participant
  const groupedDetailedResults = detailedResults.reduce((acc, result) => {
    if (!acc[result.participant_id]) {
      acc[result.participant_id] = {
        participant_name: result.participant_name,
        criteria: []
      };
    }
    acc[result.participant_id].criteria.push(result);
    return acc;
  }, {} as any);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="text-center bg-gradient-to-r from-green-500/10 to-teal-500/10 border-green-200">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-green-700">
            🏆 Assessment Results
          </CardTitle>
          <CardDescription className="text-lg">
            {assessment.title}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center gap-8 text-sm text-muted-foreground">
            <div>
              <span className="font-medium">Type:</span> {assessment.assessment_type === 'group' ? 'Group' : 'Individual'}
            </div>
            <div>
              <span className="font-medium">Participants:</span> {results.length}
            </div>
            <div>
              <span className="font-medium">Max Evaluators:</span> {assessment.max_evaluators}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total {assessment.assessment_type === 'group' ? 'Groups' : 'Participants'}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{results.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatScore(results.reduce((sum, r) => sum + r.average_score, 0) / results.length)}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Highest Score</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatScore(results[0]?.average_score || 0)}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Evaluations</CardTitle>
            <Medal className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {results.reduce((sum, r) => sum + r.total_evaluations, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Download Button */}
      <div className="flex justify-center">
        <Button
          onClick={handleDownloadReport}
          className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
        >
          <Download className="h-4 w-4 mr-2" />
          Download Report
        </Button>
      </div>

      {/* Podium for Top 3 */}
      {topThree.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-center">🏆 Top Performers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center items-end gap-4 mb-6">
              {/* 2nd Place */}
              {topThree[1] && (
                <div className="text-center">
                  <div className="w-20 h-16 bg-gradient-to-t from-gray-300 to-gray-500 rounded-t-lg flex items-end justify-center text-white font-bold text-2xl mb-2">
                    2
                  </div>
                  <div className="w-24 bg-white border-2 border-gray-300 rounded-lg p-3">
                    <Medal className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                    <p className="font-bold text-sm truncate">
                      {assessment.assessment_type === 'group' 
                        ? (topThree[1].group_name || topThree[1].participant_name)
                        : topThree[1].participant_name}
                    </p>
                    <p className="text-sm text-muted-foreground">{formatScore(topThree[1].average_score)}</p>
                  </div>
                </div>
              )}

              {/* 1st Place */}
              {topThree[0] && (
                <div className="text-center">
                  <div className="w-24 h-20 bg-gradient-to-t from-yellow-400 to-yellow-600 rounded-t-lg flex items-end justify-center text-white font-bold text-3xl mb-2">
                    1
                  </div>
                  <div className="w-28 bg-white border-2 border-yellow-400 rounded-lg p-4">
                    <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                    <p className="font-bold text-sm truncate">
                      {assessment.assessment_type === 'group' 
                        ? (topThree[0].group_name || topThree[0].participant_name)
                        : topThree[0].participant_name}
                    </p>
                    <p className="text-sm text-muted-foreground">{formatScore(topThree[0].average_score)}</p>
                  </div>
                </div>
              )}

              {/* 3rd Place */}
              {topThree[2] && (
                <div className="text-center">
                  <div className="w-20 h-12 bg-gradient-to-t from-amber-400 to-amber-600 rounded-t-lg flex items-end justify-center text-white font-bold text-xl mb-2">
                    3
                  </div>
                  <div className="w-24 bg-white border-2 border-amber-400 rounded-lg p-3">
                    <Award className="h-6 w-6 text-amber-600 mx-auto mb-2" />
                    <p className="font-bold text-sm truncate">
                      {assessment.assessment_type === 'group' 
                        ? (topThree[2].group_name || topThree[2].participant_name)
                        : topThree[2].participant_name}
                    </p>
                    <p className="text-sm text-muted-foreground">{formatScore(topThree[2].average_score)}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Full Rankings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Complete Rankings
          </CardTitle>
          <CardDescription>
            Detailed results for all {assessment.assessment_type === 'group' ? 'groups' : 'participants'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {results.map((result, index) => {
              const rank = index + 1;
              const displayName = assessment.assessment_type === 'group' 
                ? (result.group_name || result.participant_name)
                : result.participant_name;
              
              return (
                <div
                  key={result.id}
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
                      {displayName}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{result.evaluator_count} evaluators</span>
                      <span>{result.total_evaluations} total evaluations</span>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(result.average_score)}`}>
                      {formatScore(result.average_score)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      average score
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Criteria Breakdown</CardTitle>
          <CardDescription>
            Performance by criteria for each {assessment.assessment_type === 'group' ? 'group' : 'participant'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Object.values(groupedDetailedResults).map((participantData: any, index) => (
              <div key={index} className="border border-muted rounded-lg p-4">
                <h4 className="font-semibold text-lg mb-4">
                  {assessment.assessment_type === 'group' ? 'Group' : 'Participant'}: {participantData.participant_name}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {participantData.criteria.map((criteria: DetailedResult, idx: number) => (
                    <div key={idx} className="bg-muted/30 rounded-lg p-3">
                      <div className="flex justify-between items-start mb-2">
                        <h5 className="font-medium text-sm">{criteria.criteria_name}</h5>
                        <span className="text-xs bg-primary/10 px-2 py-1 rounded">
                          Weight: {criteria.weight}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-1 rounded text-sm font-medium ${getScoreColor(criteria.criteria_average)}`}>
                          {formatScore(criteria.criteria_average)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {criteria.evaluation_count} eval(s)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
