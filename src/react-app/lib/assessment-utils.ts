export interface Assessment {
  id: number;
  title: string;
  description?: string;
  creator_name?: string;
  access_token: string;
  is_active: boolean;
  assessment_type: 'participant' | 'group';
  max_evaluators: number;
  created_at: string;
  updated_at: string;
}

export interface AssessmentParticipant {
  id: number;
  assessment_id: number;
  participant_name: string;
  participant_order?: number;
  group_name?: string;
  is_active_for_evaluation?: boolean;
  created_at: string;
}

export interface AssessmentCriteria {
  id: number;
  assessment_id: number;
  criteria_name: string;
  criteria_description?: string;
  criteria_order: number;
  weight: number;
  created_at: string;
}

export interface Evaluation {
  id: number;
  assessment_id: number;
  participant_id: number;
  criteria_id: number;
  evaluator_name: string;
  rating: 'kurang' | 'cukup' | 'baik' | 'sangat_baik';
  rating_value: number;
  notes?: string;
  created_at: string;
}

export interface AssessmentFormData {
  title: string;
  description?: string;
  creator_name?: string;
  assessment_type: 'participant' | 'group';
  max_evaluators: number;
  participants: {
    participant_name: string;
    participant_order?: number;
    group_name?: string;
  }[];
  criteria: {
    criteria_name: string;
    criteria_description?: string;
    weight: number;
  }[];
}

export interface AssessmentResult {
  id: number;
  participant_name: string;
  group_name?: string;
  participant_order?: number;
  average_score: number;
  evaluator_count: number;
  total_evaluations: number;
}

export interface DetailedResult {
  participant_id: number;
  participant_name: string;
  criteria_name: string;
  weight: number;
  criteria_average: number;
  evaluation_count: number;
}

export function generateAccessToken(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function getRatingText(rating: string): string {
  switch (rating) {
    case 'kurang': return 'Kurang';
    case 'cukup': return 'Cukup';
    case 'baik': return 'Baik';
    case 'sangat_baik': return 'Sangat Baik';
    default: return 'Unknown';
  }
}

export function getRatingValue(rating: string): number {
  switch (rating) {
    case 'kurang': return 1;
    case 'cukup': return 2;
    case 'baik': return 3;
    case 'sangat_baik': return 4;
    default: return 1;
  }
}

export function getRatingColor(rating: string): string {
  switch (rating) {
    case 'kurang': return 'bg-red-500 hover:bg-red-600';
    case 'cukup': return 'bg-yellow-500 hover:bg-yellow-600';
    case 'baik': return 'bg-blue-500 hover:bg-blue-600';
    case 'sangat_baik': return 'bg-green-500 hover:bg-green-600';
    default: return 'bg-gray-500 hover:bg-gray-600';
  }
}

export function getScoreColor(score: number): string {
  if (score >= 3.5) return 'text-green-600 bg-green-50';
  if (score >= 2.5) return 'text-blue-600 bg-blue-50';
  if (score >= 1.5) return 'text-yellow-600 bg-yellow-50';
  return 'text-red-600 bg-red-50';
}

export function formatScore(score: number): string {
  return score ? score.toFixed(2) : '0.00';
}

export function parseRandomizerExport(csvText: string): { participants: any[], type: 'participant' | 'group' } {
  const lines = csvText.split('\n').filter(line => line.trim() !== '');
  if (lines.length === 0) throw new Error('Empty CSV file');

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const participants = [];
  let type: 'participant' | 'group' = 'participant';

  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split(',').map(cell => cell.trim());
    if (cells.length === 0) continue;

    const participant: any = {};

    // Check for order/ranking column
    if (headers.includes('order') || headers.includes('urutan') || headers.includes('#')) {
      const orderIndex = headers.findIndex(h => h === 'order' || h === 'urutan' || h === '#');
      participant.participant_order = parseInt(cells[orderIndex]) || i;
    } else {
      participant.participant_order = i;
    }

    // Check for name column
    const nameIndex = headers.findIndex(h => h === 'name' || h === 'nama' || h === 'participant');
    if (nameIndex >= 0) {
      participant.participant_name = cells[nameIndex] || `Participant ${i}`;
    } else {
      participant.participant_name = cells[0] || `Participant ${i}`;
    }

    // Check for group column
    const groupIndex = headers.findIndex(h => h === 'group' || h === 'kelompok' || h === 'tim');
    if (groupIndex >= 0 && cells[groupIndex]) {
      participant.group_name = cells[groupIndex];
      type = 'group';
    }

    participants.push(participant);
  }

  return { participants, type };
}

export function generateAssessmentReport(
  assessment: Assessment,
  results: AssessmentResult[],
  detailedResults: DetailedResult[]
): string {
  const currentDate = new Date().toLocaleDateString('id-ID');
  
  let content = `LAPORAN HASIL PENILAIAN
==================================================

INFORMASI PENILAIAN:
Judul Penilaian     : ${assessment.title}
Deskripsi          : ${assessment.description || '-'}
Pembuat            : ${assessment.creator_name || '-'}
Tanggal Laporan    : ${currentDate}
Jenis Penilaian    : ${assessment.assessment_type === 'group' ? 'Kelompok' : 'Peserta'}
Total ${assessment.assessment_type === 'group' ? 'Kelompok' : 'Peserta'} : ${results.length}

==================================================
PERINGKAT HASIL PENILAIAN
==================================================

Rank | ${assessment.assessment_type === 'group' ? 'Kelompok' : 'Nama Peserta'} | Rata-rata | Penilai | Total Penilaian
-----|${'-'.repeat(assessment.assessment_type === 'group' ? 10 : 15)}|-----------|---------|----------------`;

  results.forEach((result, index) => {
    const displayName = assessment.assessment_type === 'group' 
      ? (result.group_name || result.participant_name)
      : result.participant_name;
    
    content += `\n${String(index + 1).padStart(4)} | ${displayName.padEnd(assessment.assessment_type === 'group' ? 10 : 15)} | ${formatScore(result.average_score).padStart(9)} | ${String(result.evaluator_count).padStart(7)} | ${String(result.total_evaluations).padStart(14)}`;
  });

  content += `\n\n==================================================
DETAIL PENILAIAN PER KRITERIA
==================================================`;

  // Group detailed results by participant
  const groupedResults = detailedResults.reduce((acc, result) => {
    if (!acc[result.participant_id]) {
      acc[result.participant_id] = {
        participant_name: result.participant_name,
        criteria: []
      };
    }
    acc[result.participant_id].criteria.push(result);
    return acc;
  }, {} as any);

  Object.values(groupedResults).forEach((participant: any) => {
    content += `\n\n${assessment.assessment_type === 'group' ? 'KELOMPOK' : 'PESERTA'}: ${participant.participant_name}`;
    content += `\n${'='.repeat(participant.participant_name.length + 10)}`;
    
    participant.criteria.forEach((criteria: DetailedResult) => {
      content += `\n${criteria.criteria_name.padEnd(25)}: ${formatScore(criteria.criteria_average)} (${criteria.evaluation_count} penilaian)`;
    });
  });

  content += `\n\n==================================================
KESIMPULAN
==================================================

Berdasarkan hasil penilaian terhadap ${results.length} ${assessment.assessment_type === 'group' ? 'kelompok' : 'peserta'}:

1. ${assessment.assessment_type === 'group' ? 'Kelompok' : 'Peserta'} terbaik: ${results[0]?.participant_name || results[0]?.group_name || '-'} (${formatScore(results[0]?.average_score || 0)})
2. Rata-rata keseluruhan: ${formatScore(results.reduce((sum, r) => sum + r.average_score, 0) / results.length)}
3. Total penilai yang berpartisipasi: ${Math.max(...results.map(r => r.evaluator_count))}

Laporan ini dibuat secara otomatis oleh EduTools Pro
Tanggal: ${new Date().toLocaleString('id-ID')}

==================================================`;

  return content;
}
