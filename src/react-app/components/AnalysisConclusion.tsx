import { CheckCircle, AlertTriangle, XCircle, Lightbulb, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { QuestionAnalysis, AnalysisStats } from '@/react-app/lib/question-analysis';

interface AnalysisConclusionProps {
  analysis: QuestionAnalysis[];
  stats: AnalysisStats;
}

export default function AnalysisConclusion({ analysis: _, stats }: AnalysisConclusionProps) {
  const getOverallQuality = (percentage: number) => {
    if (percentage >= 70) return { level: 'Excellent', color: 'green', icon: CheckCircle };
    if (percentage >= 50) return { level: 'Good', color: 'yellow', icon: AlertTriangle };
    return { level: 'Needs Improvement', color: 'red', icon: XCircle };
  };

  const quality = getOverallQuality(stats.persentaseBaik);
  const QualityIcon = quality.icon;

  const getRecommendations = () => {
    const recommendations = [];
    
    if (stats.persentaseBaik >= 70) {
      recommendations.push("Your test has excellent overall quality! Most questions are performing well.");
      recommendations.push("Continue monitoring question performance in future administrations.");
      recommendations.push("Consider this test as a template for creating similar assessments.");
    } else if (stats.persentaseBaik >= 50) {
      recommendations.push("Your test has good quality but there's room for improvement.");
      recommendations.push("Focus on revising questions with poor discrimination indices.");
      recommendations.push("Balance the difficulty distribution if needed.");
    } else {
      recommendations.push("Your test needs significant improvement in question quality.");
      recommendations.push("Consider rewriting or replacing poorly performing questions.");
      recommendations.push("Review the content and structure of questions with low discrimination.");
      recommendations.push("Ensure questions are clearly worded and have reasonable difficulty levels.");
    }

    // Specific recommendations based on distribution
    if (stats.soalMudah > stats.totalSoal * 0.6) {
      recommendations.push("Consider adding more challenging questions to better assess high achievers.");
    }
    
    if (stats.soalSukar > stats.totalSoal * 0.4) {
      recommendations.push("Some questions may be too difficult. Consider reviewing content coverage.");
    }
    
    if (stats.dayaBedaJelek > stats.totalSoal * 0.3) {
      recommendations.push("Many questions have poor discrimination. Review answer choices and clarity.");
    }

    return recommendations;
  };

  const recommendations = getRecommendations();

  return (
    <div className="space-y-6">
      {/* Overall Assessment */}
      <Card className={`border-2 ${
        quality.color === 'green' ? 'border-green-200 bg-green-50' :
        quality.color === 'yellow' ? 'border-yellow-200 bg-yellow-50' :
        'border-red-200 bg-red-50'
      }`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QualityIcon className={`h-6 w-6 ${
              quality.color === 'green' ? 'text-green-600' :
              quality.color === 'yellow' ? 'text-yellow-600' :
              'text-red-600'
            }`} />
            Overall Test Quality: {quality.level}
          </CardTitle>
          <CardDescription>
            Based on analysis of {stats.totalSoal} questions with comprehensive statistical evaluation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className={`text-4xl font-bold mb-2 ${
            quality.color === 'green' ? 'text-green-700' :
            quality.color === 'yellow' ? 'text-yellow-700' :
            'text-red-700'
          }`}>
            {stats.persentaseBaik.toFixed(1)}%
          </div>
          <p className="text-lg text-muted-foreground">
            of questions meet quality standards
          </p>
        </CardContent>
      </Card>

      {/* Detailed Findings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Key Findings
          </CardTitle>
          <CardDescription>
            Statistical analysis reveals the following insights about your test
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div>
              <h4 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Strengths
              </h4>
              <ul className="space-y-2 text-sm">
                {stats.soalBaik > 0 && (
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{stats.soalBaik} questions ({((stats.soalBaik / stats.totalSoal) * 100).toFixed(1)}%) are of good quality and ready for use</span>
                  </li>
                )}
                {stats.dayaBedaBaik > 0 && (
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{stats.dayaBedaBaik} questions have excellent discrimination power</span>
                  </li>
                )}
                {stats.soalSedang > 0 && (
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{stats.soalSedang} questions have appropriate difficulty level</span>
                  </li>
                )}
              </ul>
            </div>

            {/* Areas for Improvement */}
            <div>
              <h4 className="font-semibold text-orange-700 mb-3 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Areas for Improvement
              </h4>
              <ul className="space-y-2 text-sm">
                {stats.soalBuang > 0 && (
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{stats.soalBuang} questions should be discarded or completely revised</span>
                  </li>
                )}
                {stats.dayaBedaJelek > 0 && (
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{stats.dayaBedaJelek} questions have poor discrimination power</span>
                  </li>
                )}
                {stats.soalRevisi > 0 && (
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{stats.soalRevisi} questions need minor revisions</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Recommendations & Next Steps
          </CardTitle>
          <CardDescription>
            Actionable suggestions to improve your test quality
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                  {index + 1}
                </div>
                <p className="text-sm text-blue-800">{recommendation}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Items */}
      <Card>
        <CardHeader>
          <CardTitle>Immediate Action Items</CardTitle>
          <CardDescription>
            Priority tasks based on your analysis results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h5 className="font-semibold text-red-700 mb-2">High Priority</h5>
              <p className="text-sm text-red-600">
                {stats.soalBuang > 0 
                  ? `Review and replace ${stats.soalBuang} poor quality questions`
                  : "No immediate critical issues found"
                }
              </p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h5 className="font-semibold text-yellow-700 mb-2">Medium Priority</h5>
              <p className="text-sm text-yellow-600">
                {stats.soalRevisi > 0 
                  ? `Revise ${stats.soalRevisi} questions for better performance`
                  : "Monitor question performance in future use"
                }
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h5 className="font-semibold text-green-700 mb-2">Maintain</h5>
              <p className="text-sm text-green-600">
                Keep using {stats.soalBaik} high-quality questions as they are
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
