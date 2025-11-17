import { useState, useRef } from 'react';
import { Upload, FileText, Download, AlertCircle } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

interface ImportedQuestion {
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  time_limit: number;
}

interface QuizImporterProps {
  onImport: (questions: ImportedQuestion[]) => void;
}

export default function QuizImporter({ onImport }: QuizImporterProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<ImportedQuestion[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const templateData = [
      {
        'Pertanyaan': 'Apa ibu kota Indonesia?',
        'Opsi A': 'Jakarta',
        'Opsi B': 'Bandung', 
        'Opsi C': 'Surabaya',
        'Opsi D': 'Medan',
        'Jawaban Benar': 'A'
      },
      {
        'Pertanyaan': 'Berapa hasil 2 + 2?',
        'Opsi A': '3',
        'Opsi B': '4',
        'Opsi C': '5', 
        'Opsi D': '6',
        'Jawaban Benar': 'B'
      }
    ];

    const csv = Papa.unparse(templateData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'template-soal-quiz.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parseCSV = (file: File): Promise<ImportedQuestion[]> => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          try {
            if (results.errors.length > 0) {
              reject(new Error(results.errors[0].message));
              return;
            }

            const data = results.data as Record<string, string>[];
            const questions: ImportedQuestion[] = [];

            for (const row of data) {
              // Support multiple column name formats
              const questionText = row['Pertanyaan'] || row['pertanyaan'] || row['Question'] || row['question'];
              const optionA = row['Opsi A'] || row['opsi a'] || row['Option A'] || row['option_a'];
              const optionB = row['Opsi B'] || row['opsi b'] || row['Option B'] || row['option_b'];
              const optionC = row['Opsi C'] || row['opsi c'] || row['Option C'] || row['option_c'] || '';
              const optionD = row['Opsi D'] || row['opsi d'] || row['Option D'] || row['option_d'] || '';
              const correctAnswer = row['Jawaban Benar'] || row['jawaban benar'] || row['Correct Answer'] || row['correct_answer'];

              if (!questionText || !optionA || !optionB || !correctAnswer) {
                continue; // Skip incomplete rows
              }

              // Validate correct answer
              const normalizedAnswer = correctAnswer.trim().toUpperCase();
              if (!['A', 'B', 'C', 'D'].includes(normalizedAnswer)) {
                continue; // Skip invalid answers
              }

              questions.push({
                question_text: questionText.trim(),
                option_a: optionA.trim(),
                option_b: optionB.trim(),
                option_c: optionC.trim(),
                option_d: optionD.trim(),
                correct_answer: normalizedAnswer,
                time_limit: 30 // Default time limit
              });
            }

            if (questions.length === 0) {
              reject(new Error('No valid questions found in file'));
              return;
            }

            resolve(questions);
          } catch (error) {
            reject(error);
          }
        },
        error: (error) => {
          reject(error);
        }
      });
    });
  };

  const parseExcel = (file: File): Promise<ImportedQuestion[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

          if (jsonData.length < 2) {
            reject(new Error('File must contain at least a header row and one data row'));
            return;
          }

          const headers = jsonData[0] as string[];
          const questions: ImportedQuestion[] = [];

          // Find column indices
          const getColumnIndex = (possibleNames: string[]) => {
            return headers.findIndex(header => 
              possibleNames.some(name => 
                header.toLowerCase().includes(name.toLowerCase())
              )
            );
          };

          const questionIdx = getColumnIndex(['pertanyaan', 'question']);
          const optionAIdx = getColumnIndex(['opsi a', 'option a']);
          const optionBIdx = getColumnIndex(['opsi b', 'option b']);
          const optionCIdx = getColumnIndex(['opsi c', 'option c']);
          const optionDIdx = getColumnIndex(['opsi d', 'option d']);
          const correctIdx = getColumnIndex(['jawaban benar', 'correct answer', 'jawaban']);

          if (questionIdx === -1 || optionAIdx === -1 || optionBIdx === -1 || correctIdx === -1) {
            reject(new Error('Required columns not found: Question, Option A, Option B, Correct Answer'));
            return;
          }

          for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i] as string[];
            
            const questionText = row[questionIdx]?.toString().trim();
            const optionA = row[optionAIdx]?.toString().trim();
            const optionB = row[optionBIdx]?.toString().trim();
            const optionC = optionCIdx !== -1 ? (row[optionCIdx]?.toString().trim() || '') : '';
            const optionD = optionDIdx !== -1 ? (row[optionDIdx]?.toString().trim() || '') : '';
            const correctAnswer = row[correctIdx]?.toString().trim().toUpperCase();

            if (!questionText || !optionA || !optionB || !correctAnswer) {
              continue;
            }

            if (!['A', 'B', 'C', 'D'].includes(correctAnswer)) {
              continue;
            }

            questions.push({
              question_text: questionText,
              option_a: optionA,
              option_b: optionB,
              option_c: optionC,
              option_d: optionD,
              correct_answer: correctAnswer,
              time_limit: 30
            });
          }

          if (questions.length === 0) {
            reject(new Error('No valid questions found in file'));
            return;
          }

          resolve(questions);
        } catch (error) {
          reject(new Error('Error parsing Excel file: ' + (error as Error).message));
        }
      };

      reader.onerror = () => reject(new Error('Error reading file'));
      reader.readAsArrayBuffer(file);
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setPreviewData([]);

    try {
      let questions: ImportedQuestion[];
      
      if (file.name.toLowerCase().endsWith('.csv')) {
        questions = await parseCSV(file);
      } else if (file.name.toLowerCase().match(/\.(xlsx?|xls)$/)) {
        questions = await parseExcel(file);
      } else {
        throw new Error('Unsupported file format. Please use CSV or Excel files.');
      }

      setPreviewData(questions);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImport = () => {
    if (previewData.length > 0) {
      onImport(previewData);
      setPreviewData([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCancel = () => {
    setPreviewData([]);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Import Soal dari File
        </CardTitle>
        <CardDescription>
          Upload file CSV atau Excel berisi soal quiz untuk diimpor
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Template Download */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div>
            <p className="font-medium">Belum punya template?</p>
            <p className="text-sm text-muted-foreground">
              Download template CSV untuk format yang benar
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={downloadTemplate}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Download Template
          </Button>
        </div>

        {/* File Upload */}
        {previewData.length === 0 && (
          <div>
            <label className="block text-sm font-medium mb-2">
              Upload File (CSV atau Excel)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              disabled={isLoading}
              className="block w-full px-3 py-2 border border-input rounded-md bg-background file:mr-4 file:py-2 file:px-4 file:rounded-l-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Format: Pertanyaan, Opsi A, Opsi B, Opsi C, Opsi D, Jawaban Benar
            </p>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Memproses file...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">Error</p>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Preview */}
        {previewData.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Preview Import ({previewData.length} soal)</h4>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleImport}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  <FileText className="h-4 w-4 mr-1" />
                  Import {previewData.length} Soal
                </Button>
              </div>
            </div>
            
            <div className="max-h-96 overflow-y-auto space-y-3">
              {previewData.slice(0, 5).map((question, index) => (
                <Card key={index} className="bg-muted/20">
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <p className="font-medium">
                        {index + 1}. {question.question_text}
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className={`p-2 rounded ${
                          question.correct_answer === 'A' ? 'bg-green-100 text-green-800' : 'bg-gray-100'
                        }`}>
                          A) {question.option_a}
                        </div>
                        <div className={`p-2 rounded ${
                          question.correct_answer === 'B' ? 'bg-green-100 text-green-800' : 'bg-gray-100'
                        }`}>
                          B) {question.option_b}
                        </div>
                        {question.option_c && (
                          <div className={`p-2 rounded ${
                            question.correct_answer === 'C' ? 'bg-green-100 text-green-800' : 'bg-gray-100'
                          }`}>
                            C) {question.option_c}
                          </div>
                        )}
                        {question.option_d && (
                          <div className={`p-2 rounded ${
                            question.correct_answer === 'D' ? 'bg-green-100 text-green-800' : 'bg-gray-100'
                          }`}>
                            D) {question.option_d}
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Jawaban benar: {question.correct_answer}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {previewData.length > 5 && (
                <p className="text-center text-sm text-muted-foreground">
                  ... dan {previewData.length - 5} soal lainnya
                </p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
