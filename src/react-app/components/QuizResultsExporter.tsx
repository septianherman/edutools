import { useState } from 'react';
import { Download, FileSpreadsheet, FileText, BarChart3 } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { exportToCSV, exportToExcel } from '@/react-app/lib/csv-utils';

interface QuizSession {
  id: number;
  game_code: string;
  host_name: string;
  created_at: string;
  status: string;
}

interface QuizParticipant {
  id: number;
  participant_name: string;
  score: number;
  joined_at: string;
}

interface QuizResponse {
  id: number;
  participant_id: number;
  question_id: number;
  question_text: string;
  selected_answer: string;
  correct_answer: string;
  is_correct: boolean;
  response_time: number;
  points_earned: number;
}

interface QuizResultsExporterProps {
  session: QuizSession;
  participants: QuizParticipant[];
  responses: QuizResponse[];
  questions: any[];
}

export default function QuizResultsExporter({ 
  session, 
  participants, 
  responses, 
  questions 
}: QuizResultsExporterProps) {
  const [isExporting, setIsExporting] = useState(false);

  const exportParticipantScores = (format: 'csv' | 'excel') => {
    const data = participants.map(participant => ({
      'Nama Peserta': participant.participant_name,
      'Skor Total': participant.score,
      'Waktu Bergabung': new Date(participant.joined_at).toLocaleString('id-ID'),
      'Peringkat': participants
        .sort((a, b) => b.score - a.score)
        .findIndex(p => p.id === participant.id) + 1
    }));

    const filename = `hasil-quiz-${session.game_code}-${Date.now()}`;
    
    if (format === 'csv') {
      exportToCSV(data, `${filename}.csv`);
    } else {
      exportToExcel(data, `${filename}.xlsx`);
    }
  };

  const exportDetailedResponses = (format: 'csv' | 'excel') => {
    const data = responses.map(response => {
      const participant = participants.find(p => p.id === response.participant_id);
      const question = questions.find(q => q.id === response.question_id);
      
      return {
        'Nama Peserta': participant?.participant_name || 'Unknown',
        'Nomor Soal': question?.question_order || 0,
        'Pertanyaan': response.question_text,
        'Jawaban Peserta': response.selected_answer,
        'Jawaban Benar': response.correct_answer,
        'Status': response.is_correct ? 'Benar' : 'Salah',
        'Waktu Respon (detik)': response.response_time,
        'Poin Diperoleh': response.points_earned
      };
    });

    const filename = `detail-jawaban-${session.game_code}-${Date.now()}`;
    
    if (format === 'csv') {
      exportToCSV(data, `${filename}.csv`);
    } else {
      exportToExcel(data, `${filename}.xlsx`);
    }
  };

  const exportAnalysisMatrix = (format: 'csv' | 'excel') => {
    // Create matrix for question analysis in the exact format needed for analysis tool
    const matrix = participants.map(participant => {
      const row: any = {
        'Username': `P${participant.id}`, // Generate username from participant ID
        'Nama': participant.participant_name,
      };

      // Add each question as a column (0 for wrong, 1 for correct)
      questions.forEach(question => {
        const response = responses.find(r => 
          r.participant_id === participant.id && r.question_id === question.id
        );
        row[`Q${question.question_order}`] = response?.is_correct ? 1 : 0;
      });

      return row;
    });

    const filename = `analisis-soal-${session.game_code}-${Date.now()}`;
    
    if (format === 'csv') {
      exportToCSV(matrix, `${filename}.csv`);
    } else {
      exportToExcel(matrix, `${filename}.xlsx`);
    }
  };

  const exportQuestionStatistics = (format: 'csv' | 'excel') => {
    const questionStats = questions.map(question => {
      const questionResponses = responses.filter(r => r.question_id === question.id);
      const correctCount = questionResponses.filter(r => r.is_correct).length;
      const totalCount = questionResponses.length;
      const difficultyLevel = totalCount > 0 ? (correctCount / totalCount) : 0;
      
      let difficulty = 'Sukar';
      if (difficultyLevel >= 0.7) difficulty = 'Mudah';
      else if (difficultyLevel >= 0.3) difficulty = 'Sedang';

      const avgResponseTime = questionResponses.length > 0 
        ? questionResponses.reduce((sum, r) => sum + (r.response_time || 0), 0) / questionResponses.length
        : 0;

      return {
        'Nomor Soal': question.question_order,
        'Pertanyaan': question.question_text.replace(/<[^>]*>/g, ''), // Remove HTML tags
        'Jawaban Benar': question.correct_answer,
        'Jumlah Benar': correctCount,
        'Jumlah Salah': totalCount - correctCount,
        'Total Peserta': totalCount,
        'Persentase Benar': totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0,
        'Tingkat Kesukaran': difficultyLevel.toFixed(2),
        'Kategori Kesukaran': difficulty,
        'Rata-rata Waktu Respon': Math.round(avgResponseTime),
        'Batas Waktu': question.time_limit
      };
    });

    const filename = `statistik-soal-${session.game_code}-${Date.now()}`;
    
    if (format === 'csv') {
      exportToCSV(questionStats, `${filename}.csv`);
    } else {
      exportToExcel(questionStats, `${filename}.xlsx`);
    }
  };

  const handleExport = async (type: string, format: 'csv' | 'excel') => {
    setIsExporting(true);
    
    try {
      switch (type) {
        case 'scores':
          exportParticipantScores(format);
          break;
        case 'responses':
          exportDetailedResponses(format);
          break;
        case 'matrix':
          exportAnalysisMatrix(format);
          break;
        case 'statistics':
          exportQuestionStatistics(format);
          break;
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Gagal mengekspor data. Silakan coba lagi.');
    } finally {
      setIsExporting(false);
    }
  };

  const exportOptions = [
    {
      type: 'scores',
      title: 'Skor Peserta',
      description: 'Daftar peserta dengan skor dan peringkat',
      icon: <BarChart3 className="h-5 w-5" />,
      color: 'from-blue-500 to-purple-600'
    },
    {
      type: 'responses',
      title: 'Detail Jawaban',
      description: 'Jawaban setiap peserta untuk setiap soal',
      icon: <FileText className="h-5 w-5" />,
      color: 'from-green-500 to-teal-600'
    },
    {
      type: 'matrix',
      title: 'Matrix Analisis Soal',
      description: 'Format CSV siap import ke fitur Analisis Soal (Username, Nama, 0/1 per soal)',
      icon: <FileSpreadsheet className="h-5 w-5" />,
      color: 'from-orange-500 to-red-600'
    },
    {
      type: 'statistics',
      title: 'Statistik Soal',
      description: 'Analisis kesukaran dan statistik per soal',
      icon: <BarChart3 className="h-5 w-5" />,
      color: 'from-purple-500 to-pink-600'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5" />
          Export Hasil Quiz
        </CardTitle>
        <CardDescription>
          Ekspor hasil quiz dalam berbagai format untuk analisis lebih lanjut
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exportOptions.map((option) => (
            <Card key={option.type} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${option.color} flex items-center justify-center text-white`}>
                    {option.icon}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{option.title}</CardTitle>
                    <CardDescription className="text-sm">
                      {option.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleExport(option.type, 'csv')}
                    disabled={isExporting}
                    className="flex-1"
                  >
                    CSV
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleExport(option.type, 'excel')}
                    disabled={isExporting}
                    className={`flex-1 bg-gradient-to-r ${option.color} hover:opacity-90 text-white`}
                  >
                    Excel
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Session Info */}
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h4 className="font-medium mb-2">Info Sesi Quiz</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Kode Game:</span>
              <p className="font-medium">{session.game_code}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Host:</span>
              <p className="font-medium">{session.host_name}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Total Peserta:</span>
              <p className="font-medium">{participants.length}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Total Soal:</span>
              <p className="font-medium">{questions.length}</p>
            </div>
          </div>
        </div>

        {/* Analysis Info */}
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2">
            <FileSpreadsheet className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-blue-900 mb-2">💡 Untuk Analisis Soal:</h4>
              <p className="text-sm text-blue-800 mb-2">
                Gunakan export <strong>"Matrix Analisis Soal"</strong> untuk mendapatkan file CSV yang siap diimpor ke fitur Analisis Soal.
              </p>
              <p className="text-sm text-blue-700">
                File tersebut berformat: Username, Nama, jawaban per soal (0/1) yang sesuai dengan format yang dibutuhkan.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
