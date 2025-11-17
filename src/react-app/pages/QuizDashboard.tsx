import { useState, useEffect } from 'react';
import { Plus, Play, Edit, Trash2, Users, Home, Brain, BarChart3, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { useNavigate } from 'react-router';
import { Quiz } from '@/react-app/lib/quiz-utils';
import { exportToExcel } from '@/react-app/lib/csv-utils';

export default function QuizDashboard() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [quizzesResponse, sessionsResponse] = await Promise.all([
        fetch('/api/quizzes'),
        fetch('/api/game-sessions/history')
      ]);
      
      if (quizzesResponse.ok) {
        const quizzesData = await quizzesResponse.json();
        setQuizzes(quizzesData);
      }
      
      if (sessionsResponse.ok) {
        const sessionsData = await sessionsResponse.json();
        setSessions(sessionsData);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateQuiz = () => {
    navigate('/quiz/create');
  };

  const handleEditQuiz = (id: number) => {
    navigate(`/quiz/edit/${id}`);
  };

  const handlePlayQuiz = (id: number) => {
    navigate(`/quiz/host/${id}`);
  };

  const handleDeleteQuiz = async (id: number) => {
    if (!confirm('Are you sure you want to delete this quiz?')) return;
    
    try {
      const response = await fetch(`/api/quizzes/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setQuizzes(prev => prev.filter(q => q.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete quiz:', error);
    }
  };

  const handleViewResults = (sessionId: number) => {
    navigate(`/quiz/results/${sessionId}`);
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleDownloadQuizAnalysis = async (quizId: number, quizTitle: string) => {
    try {
      // Get quiz sessions for this quiz
      const sessionsResponse = await fetch(`/api/quizzes/${quizId}/sessions`);
      if (!sessionsResponse.ok) {
        alert('Tidak ada data sesi quiz untuk dianalisis');
        return;
      }
      
      const sessionsData = await sessionsResponse.json();
      if (!sessionsData || sessionsData.length === 0) {
        alert('Belum ada sesi quiz yang selesai untuk dianalisis');
        return;
      }

      // Get the latest finished session
      const finishedSession = sessionsData.find((s: any) => s.status === 'finished');
      if (!finishedSession) {
        alert('Belum ada sesi quiz yang selesai untuk dianalisis');
        return;
      }

      // Get session details with responses
      const sessionResponse = await fetch(`/api/game-sessions/${finishedSession.id}`);
      const responsesResponse = await fetch(`/api/game-sessions/${finishedSession.id}/responses`);
      
      if (!sessionResponse.ok || !responsesResponse.ok) {
        alert('Gagal mengambil data analisis');
        return;
      }

      const sessionData = await sessionResponse.json();
      const responses = await responsesResponse.json();

      // Create analysis matrix
      const participants = sessionData.participants || [];
      const questions = sessionData.questions || [];
      
      const analysisMatrix = participants.map((participant: any) => {
        const row: any = {
          'Username': `P${participant.id}`,
          'Nama': participant.participant_name,
        };

        // Add each question as a column (0 for wrong, 1 for correct)
        questions.forEach((question: any) => {
          const response = responses.find((r: any) => 
            r.participant_id === participant.id && r.question_id === question.id
          );
          row[`Q${question.question_order}`] = response?.is_correct ? 1 : 0;
        });

        return row;
      });

      const filename = `analisis-soal-${quizTitle.replace(/[^a-zA-Z0-9]/g, '-')}-${Date.now()}`;
      exportToExcel(analysisMatrix, `${filename}.xlsx`);
      
    } catch (error) {
      console.error('Error downloading analysis:', error);
      alert('Gagal mendownload analisis. Silakan coba lagi.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 animate-pulse" />
              Loading Quizzes...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
              </div>
              <p className="text-sm text-muted-foreground">Please wait...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            QuizMaster Pro
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Create engaging interactive quizzes and host live game sessions with real-time participation.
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
          
          <Button
            onClick={handleCreateQuiz}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Plus className="h-4 w-4" />
            Create New Quiz
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/50 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quizzes.length}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/50 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Public Quizzes</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {quizzes.filter(q => q.is_public).length}
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/50 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quiz Sessions</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {sessions.length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quizzes Grid */}
        {quizzes.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Brain className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
              <CardTitle className="mb-2">No quizzes yet</CardTitle>
              <CardDescription className="mb-6">
                Create your first interactive quiz to get started
              </CardDescription>
              <Button
                onClick={handleCreateQuiz}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Quiz
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Quizzes Grid */}
            <div>
              <h3 className="text-xl font-semibold mb-4">My Quizzes</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {quizzes.map((quiz) => (
                  <Card key={quiz.id} className="group hover:shadow-lg transition-all duration-200 hover:scale-[1.02]">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-1 line-clamp-2">
                            {quiz.title}
                          </CardTitle>
                          <CardDescription className="line-clamp-2">
                            {quiz.description || 'No description provided'}
                          </CardDescription>
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                          quiz.is_public 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {quiz.is_public ? 'Public' : 'Private'}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="text-sm text-muted-foreground">
                          {quiz.creator_name && (
                            <p>By: {quiz.creator_name}</p>
                          )}
                          <p>Created: {new Date(quiz.created_at).toLocaleDateString()}</p>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handlePlayQuiz(quiz.id)}
                              className="flex-1 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                            >
                              <Play className="h-4 w-4 mr-1" />
                              Host
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditQuiz(quiz.id)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeleteQuiz(quiz.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadQuizAnalysis(quiz.id, quiz.title)}
                            className="w-full flex items-center gap-2 text-blue-600 hover:text-blue-700 border-blue-200 hover:border-blue-300"
                          >
                            <FileSpreadsheet className="h-4 w-4" />
                            Download Format Analisis
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Recent Sessions */}
            {sessions.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Recent Quiz Sessions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sessions.slice(0, 6).map((session) => (
                    <Card key={session.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-base">{session.quiz_title}</CardTitle>
                            <CardDescription>Code: {session.game_code}</CardDescription>
                          </div>
                          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                            session.status === 'finished' 
                              ? 'bg-blue-100 text-blue-800' 
                              : session.status === 'playing'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {session.status}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-2 text-sm text-muted-foreground mb-3">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span>{session.participant_count || 0} participants</span>
                          </div>
                          <p>Host: {session.host_name}</p>
                          <p>{new Date(session.created_at).toLocaleDateString()}</p>
                        </div>
                        {session.status === 'finished' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewResults(session.id)}
                            className="w-full flex items-center gap-2"
                          >
                            <BarChart3 className="h-4 w-4" />
                            View Results
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
