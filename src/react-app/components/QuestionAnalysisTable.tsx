import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/react-app/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { QuestionAnalysis } from '@/react-app/lib/question-analysis';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

interface QuestionAnalysisTableProps {
  analysis: QuestionAnalysis[];
  title?: string;
  description?: string;
}

export default function QuestionAnalysisTable({ 
  analysis, 
  title = "Question Analysis Results", 
  description 
}: QuestionAnalysisTableProps) {
  if (analysis.length === 0) return null;

  const getDecisionIcon = (keputusan: string) => {
    if (keputusan === 'Dipakai') {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    } else if (keputusan.includes('revisi')) {
      return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    } else {
      return <XCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getDecisionColor = (keputusan: string) => {
    if (keputusan === 'Dipakai') {
      return 'bg-green-100 text-green-800';
    } else if (keputusan.includes('revisi')) {
      return 'bg-yellow-100 text-yellow-800';
    } else {
      return 'bg-red-100 text-red-800';
    }
  };

  const getDifficultyColor = (kategori: string) => {
    switch (kategori) {
      case 'Mudah': return 'bg-green-100 text-green-800';
      case 'Sedang': return 'bg-yellow-100 text-yellow-800';
      case 'Sukar': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDiscriminationColor = (kategori: string) => {
    switch (kategori) {
      case 'Baik': return 'bg-green-100 text-green-800';
      case 'Cukup': return 'bg-yellow-100 text-yellow-800';
      case 'Jelek': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 text-center">No.</TableHead>
                <TableHead className="w-20 text-center">Correct</TableHead>
                <TableHead className="w-24 text-center">Difficulty</TableHead>
                <TableHead className="w-24 text-center">Category</TableHead>
                <TableHead className="w-24 text-center">Discrimination</TableHead>
                <TableHead className="w-24 text-center">Quality</TableHead>
                <TableHead className="w-32 text-center">Effectiveness</TableHead>
                <TableHead className="w-32 text-center">Decision</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {analysis.map((item) => (
                <TableRow key={item.no}>
                  <TableCell className="text-center font-medium">
                    {item.no}
                  </TableCell>
                  <TableCell className="text-center">
                    {item.jumlahBenar}
                  </TableCell>
                  <TableCell className="text-center font-mono">
                    {item.tingkatKesukaran}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(item.kategoriKesukaran)}`}>
                      {item.kategoriKesukaran}
                    </span>
                  </TableCell>
                  <TableCell className="text-center font-mono">
                    {item.dayaBeda}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getDiscriminationColor(item.kategoriDayaBeda)}`}>
                      {item.kategoriDayaBeda}
                    </span>
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    {item.efektivitas}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      {getDecisionIcon(item.keputusan)}
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getDecisionColor(item.keputusan)}`}>
                        {item.keputusan}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Difficulty Levels</h4>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Easy (&ge; 0.70):</span>
                <span>{analysis.filter(a => a.kategoriKesukaran === 'Mudah').length}</span>
              </div>
              <div className="flex justify-between">
                <span>Medium (0.30-0.69):</span>
                <span>{analysis.filter(a => a.kategoriKesukaran === 'Sedang').length}</span>
              </div>
              <div className="flex justify-between">
                <span>Hard (&lt; 0.30):</span>
                <span>{analysis.filter(a => a.kategoriKesukaran === 'Sukar').length}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Discrimination Index</h4>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Good (&ge; 0.40):</span>
                <span>{analysis.filter(a => a.kategoriDayaBeda === 'Baik').length}</span>
              </div>
              <div className="flex justify-between">
                <span>Fair (0.20-0.39):</span>
                <span>{analysis.filter(a => a.kategoriDayaBeda === 'Cukup').length}</span>
              </div>
              <div className="flex justify-between">
                <span>Poor (&lt; 0.20):</span>
                <span>{analysis.filter(a => a.kategoriDayaBeda === 'Jelek').length}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Recommendations</h4>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Use as-is:</span>
                <span>{analysis.filter(a => a.keputusan === 'Dipakai').length}</span>
              </div>
              <div className="flex justify-between">
                <span>Revise:</span>
                <span>{analysis.filter(a => a.keputusan.includes('revisi')).length}</span>
              </div>
              <div className="flex justify-between">
                <span>Discard:</span>
                <span>{analysis.filter(a => a.keputusan === 'Dibuang/revisi').length}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
