import { useState, useEffect } from 'react';
import { Home, Download, BarChart3 } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { useNavigate } from 'react-router';
import { 
  StudentResponse, 
  QuestionAnalysis, 
  AnalysisStats,
  performQuestionAnalysis, 
  calculateAnalysisStats,
  generateAnalysisReport
} from '@/react-app/lib/question-analysis';
import QuestionAnalysisTable from '@/react-app/components/QuestionAnalysisTable';
import AnalysisStatsGrid from '@/react-app/components/AnalysisStatsGrid';
import AnalysisConclusion from '@/react-app/components/AnalysisConclusion';

export default function AnalysisResults() {
  const [students, setStudents] = useState<StudentResponse[]>([]);
  const [analysis, setAnalysis] = useState<QuestionAnalysis[]>([]);
  const [stats, setStats] = useState<AnalysisStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Load data from localStorage
    const stored = localStorage.getItem('questionAnalysisData');
    if (stored) {
      try {
        const studentsData = JSON.parse(stored) as StudentResponse[];
        setStudents(studentsData);
        
        // Perform analysis
        const analysisResults = performQuestionAnalysis(studentsData);
        const statsResults = calculateAnalysisStats(analysisResults);
        
        setAnalysis(analysisResults);
        setStats(statsResults);
        setIsLoading(false);
      } catch (error) {
        console.error('Error parsing stored data:', error);
        navigate('/analysis/upload');
      }
    } else {
      navigate('/analysis/upload');
    }
  }, [navigate]);

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleBackToUpload = () => {
    navigate('/analysis/upload');
  };

  const handleDownloadReport = () => {
    if (!analysis.length || !students.length || !stats) return;

    const reportContent = generateAnalysisReport(analysis, students, stats);
    
    const blob = new Blob([reportContent], { 
      type: 'application/msword;charset=utf-8' 
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Laporan_Analisis_Butir_Soal_${new Date().toISOString().split('T')[0]}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-green-500/5 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 animate-pulse" />
              Analyzing Questions...
            </CardTitle>
            <CardDescription>
              Processing your data and calculating statistics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
              </div>
              <p className="text-sm text-muted-foreground">Please wait...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!analysis.length || !stats) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-green-500/5 flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-xl font-semibold mb-2">Analysis not available</h3>
          <p className="text-muted-foreground mb-4">
            Unable to perform analysis. Please upload data again.
          </p>
          <Button onClick={handleBackToUpload}>
            Back to Upload
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-green-500/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent mb-2">
            Analysis Results
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive test item analysis with detailed statistics and recommendations.
          </p>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mb-8">
          <Button
            variant="outline"
            onClick={handleBackToDashboard}
            className="flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Back to Dashboard
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleBackToUpload}
            >
              Upload New Data
            </Button>
            <Button
              onClick={handleDownloadReport}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
            >
              <Download className="h-4 w-4" />
              Download Report
            </Button>
          </div>
        </div>

        {/* Analysis Stats */}
        <div className="mb-8">
          <AnalysisStatsGrid stats={stats} />
        </div>

        {/* Analysis Table */}
        <div className="mb-8">
          <QuestionAnalysisTable analysis={analysis} />
        </div>

        {/* Conclusion */}
        <div className="mb-8">
          <AnalysisConclusion analysis={analysis} stats={stats} />
        </div>
      </div>
    </div>
  );
}
