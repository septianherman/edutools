import { BarChart3, CheckCircle, AlertTriangle, XCircle, Target, Zap, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { AnalysisStats } from '@/react-app/lib/question-analysis';

interface AnalysisStatsGridProps {
  stats: AnalysisStats;
}

export default function AnalysisStatsGrid({ stats }: AnalysisStatsGridProps) {
  const qualityColor = stats.persentaseBaik >= 70 ? 'green' : stats.persentaseBaik >= 50 ? 'yellow' : 'red';
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Overall Quality */}
      <Card className={`border-2 ${
        qualityColor === 'green' ? 'border-green-200 bg-green-50' :
        qualityColor === 'yellow' ? 'border-yellow-200 bg-yellow-50' :
        'border-red-200 bg-red-50'
      }`}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Overall Quality</CardTitle>
          <TrendingUp className={`h-4 w-4 ${
            qualityColor === 'green' ? 'text-green-600' :
            qualityColor === 'yellow' ? 'text-yellow-600' :
            'text-red-600'
          }`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${
            qualityColor === 'green' ? 'text-green-700' :
            qualityColor === 'yellow' ? 'text-yellow-700' :
            'text-red-700'
          }`}>
            {stats.persentaseBaik.toFixed(1)}%
          </div>
          <p className="text-xs text-muted-foreground">
            Good quality questions
          </p>
        </CardContent>
      </Card>

      {/* Total Questions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalSoal}</div>
          <p className="text-xs text-muted-foreground">
            Questions analyzed
          </p>
        </CardContent>
      </Card>

      {/* Question Quality Distribution */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Quality Distribution</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-600" />
                <span className="text-sm">Good</span>
              </div>
              <span className="text-sm font-medium">{stats.soalBaik}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-3 w-3 text-yellow-600" />
                <span className="text-sm">Needs Revision</span>
              </div>
              <span className="text-sm font-medium">{stats.soalRevisi}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <XCircle className="h-3 w-3 text-red-600" />
                <span className="text-sm">Discard</span>
              </div>
              <span className="text-sm font-medium">{stats.soalBuang}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Difficulty Distribution */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Difficulty Levels</CardTitle>
          <Zap className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm">Easy</span>
              </div>
              <span className="text-sm font-medium">{stats.soalMudah}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm">Medium</span>
              </div>
              <span className="text-sm font-medium">{stats.soalSedang}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm">Hard</span>
              </div>
              <span className="text-sm font-medium">{stats.soalSukar}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Discrimination Index Distribution */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Discrimination Index Distribution</CardTitle>
          <CardDescription>
            Quality of questions in distinguishing between high and low performers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">{stats.dayaBedaBaik}</div>
              <div className="text-sm text-green-700 font-medium">Good</div>
              <div className="text-xs text-muted-foreground">&ge; 0.40</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600 mb-1">{stats.dayaBedaCukup}</div>
              <div className="text-sm text-yellow-700 font-medium">Fair</div>
              <div className="text-xs text-muted-foreground">0.20 - 0.39</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600 mb-1">{stats.dayaBedaJelek}</div>
              <div className="text-sm text-red-700 font-medium">Poor</div>
              <div className="text-xs text-muted-foreground">&lt; 0.20</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Analysis Summary</CardTitle>
          <CardDescription>
            Quick overview of test quality
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
              <span className="font-medium">Questions Analyzed</span>
              <span className="text-lg font-bold">{stats.totalSoal}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="font-medium text-green-800">Ready to Use</span>
              <span className="text-lg font-bold text-green-600">{stats.soalBaik}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="font-medium text-yellow-800">Need Improvement</span>
              <span className="text-lg font-bold text-yellow-600">{stats.soalRevisi + stats.soalBuang}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
