export interface StudentResponse {
  no: number;
  username: string;
  nama: string;
  answers: number[]; // 0 or 1 for each question
  totalScore?: number;
}

export interface QuestionAnalysis {
  no: number;
  jumlahBenar: number;
  tingkatKesukaran: string;
  kategoriKesukaran: 'Mudah' | 'Sedang' | 'Sukar';
  dayaBeda: string;
  kategoriDayaBeda: 'Baik' | 'Cukup' | 'Jelek';
  efektivitas: string;
  keputusan: string;
}

export interface AnalysisStats {
  totalSoal: number;
  soalBaik: number;
  soalRevisi: number;
  soalBuang: number;
  soalMudah: number;
  soalSedang: number;
  soalSukar: number;
  dayaBedaBaik: number;
  dayaBedaCukup: number;
  dayaBedaJelek: number;
  persentaseBaik: number;
}

export function parseQuestionCSV(file: File): Promise<StudentResponse[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const content = e.target?.result as string;
        const lines = content.split('\n').filter(line => line.trim() !== '');
        
        if (lines.length === 0) {
          reject(new Error('File CSV kosong'));
          return;
        }

        const data: StudentResponse[] = [];
        let startIndex = 0;
        
        // Check if first line is header
        const firstLine = lines[0].split(',');
        if (firstLine[0]?.toLowerCase().includes('username') || 
            firstLine[0]?.toLowerCase().includes('nim') ||
            firstLine[1]?.toLowerCase().includes('nama')) {
          startIndex = 1;
        }

        let maxAnswers = 0;

        for (let i = startIndex; i < lines.length; i++) {
          const cells = lines[i].split(',').map(cell => cell.trim());
          
          if (cells.length < 3) continue;

          const student: StudentResponse = {
            no: data.length + 1,
            username: cells[0] || '',
            nama: cells[1] || '',
            answers: []
          };

          if (!student.username || !student.nama) continue;

          // Extract answers from column 2 onwards (0-indexed)
          for (let j = 2; j < cells.length; j++) {
            const cellValue = cells[j];
            if (cellValue === '1') {
              student.answers.push(1);
            } else {
              student.answers.push(0);
            }
          }

          if (student.answers.length > 0) {
            maxAnswers = Math.max(maxAnswers, student.answers.length);
            data.push(student);
          }
        }

        // Ensure all students have same number of answers
        data.forEach(student => {
          while (student.answers.length < maxAnswers) {
            student.answers.push(0);
          }
          student.totalScore = student.answers.reduce((sum, answer) => sum + answer, 0);
        });

        if (data.length === 0) {
          reject(new Error('Tidak ada data siswa valid yang ditemukan'));
          return;
        }

        if (maxAnswers === 0) {
          reject(new Error('Tidak ada data jawaban soal yang ditemukan'));
          return;
        }

        resolve(data);
      } catch (error) {
        reject(new Error('Error parsing CSV: ' + (error as Error).message));
      }
    };
    
    reader.onerror = () => reject(new Error('Error reading file'));
    reader.readAsText(file, 'UTF-8');
  });
}

export function performQuestionAnalysis(data: StudentResponse[]): QuestionAnalysis[] {
  if (!data || data.length === 0 || !data[0].answers) {
    return [];
  }

  const numQuestions = data[0].answers.length;
  const numStudents = data.length;
  const results: QuestionAnalysis[] = [];

  // Sort students by total score (highest to lowest)
  const sortedStudents = [...data].sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));

  for (let i = 0; i < numQuestions; i++) {
    // Count correct answers for this question
    const correctAnswers = data.filter(student => student.answers[i] === 1).length;
    const tingkatKesukaran = correctAnswers / numStudents;

    // Calculate discrimination index using 27% groups
    const groupSize = Math.max(1, Math.ceil(numStudents * 0.27));
    const topGroup = sortedStudents.slice(0, groupSize);
    const bottomGroup = sortedStudents.slice(-groupSize);

    const topCorrect = topGroup.filter(s => s.answers[i] === 1).length;
    const bottomCorrect = bottomGroup.filter(s => s.answers[i] === 1).length;

    const dayaBeda = (topCorrect - bottomCorrect) / groupSize;

    // Categorization
    let kategoriKesukaran: 'Mudah' | 'Sedang' | 'Sukar';
    let kategoriDayaBeda: 'Baik' | 'Cukup' | 'Jelek';
    let efektivitas: string;
    let keputusan: string;

    if (tingkatKesukaran >= 0.7) {
      kategoriKesukaran = 'Mudah';
    } else if (tingkatKesukaran >= 0.3) {
      kategoriKesukaran = 'Sedang';
    } else {
      kategoriKesukaran = 'Sukar';
    }

    if (dayaBeda >= 0.4) {
      kategoriDayaBeda = 'Baik';
    } else if (dayaBeda >= 0.2) {
      kategoriDayaBeda = 'Cukup';
    } else {
      kategoriDayaBeda = 'Jelek';
    }

    // Efektivitas pengecoh (simplified)
    if (dayaBeda >= 0.4) {
      efektivitas = 'Semua opsi berfungsi';
    } else if (dayaBeda >= 0.2) {
      efektivitas = '1 opsi tidak dipilih';
    } else {
      efektivitas = '2+ opsi tidak dipilih';
    }

    // Keputusan
    if (kategoriDayaBeda === 'Baik' && kategoriKesukaran === 'Sedang') {
      keputusan = 'Dipakai';
    } else if (kategoriDayaBeda === 'Jelek' || kategoriKesukaran === 'Sukar') {
      keputusan = 'Dibuang/revisi';
    } else {
      keputusan = 'Dipakai dengan revisi';
    }

    results.push({
      no: i + 1,
      jumlahBenar: correctAnswers,
      tingkatKesukaran: tingkatKesukaran.toFixed(2),
      kategoriKesukaran,
      dayaBeda: dayaBeda.toFixed(2),
      kategoriDayaBeda,
      efektivitas,
      keputusan
    });
  }

  return results;
}

export function calculateAnalysisStats(analysis: QuestionAnalysis[]): AnalysisStats {
  const totalSoal = analysis.length;
  const soalBaik = analysis.filter(item => item.keputusan === 'Dipakai').length;
  const soalRevisi = analysis.filter(item => item.keputusan.includes('revisi')).length;
  const soalBuang = analysis.filter(item => item.keputusan === 'Dibuang/revisi').length;
  
  const soalMudah = analysis.filter(item => item.kategoriKesukaran === 'Mudah').length;
  const soalSedang = analysis.filter(item => item.kategoriKesukaran === 'Sedang').length;
  const soalSukar = analysis.filter(item => item.kategoriKesukaran === 'Sukar').length;
  
  const dayaBedaBaik = analysis.filter(item => item.kategoriDayaBeda === 'Baik').length;
  const dayaBedaCukup = analysis.filter(item => item.kategoriDayaBeda === 'Cukup').length;
  const dayaBedaJelek = analysis.filter(item => item.kategoriDayaBeda === 'Jelek').length;
  
  const persentaseBaik = totalSoal > 0 ? (soalBaik / totalSoal) * 100 : 0;

  return {
    totalSoal,
    soalBaik,
    soalRevisi,
    soalBuang,
    soalMudah,
    soalSedang,
    soalSukar,
    dayaBedaBaik,
    dayaBedaCukup,
    dayaBedaJelek,
    persentaseBaik
  };
}

export function generateAnalysisReport(
  analysis: QuestionAnalysis[], 
  students: StudentResponse[], 
  stats: AnalysisStats
): string {
  const currentDate = new Date().toLocaleDateString('id-ID');
  
  let content = `LAPORAN ANALISIS BUTIR SOAL
==================================================

INFORMASI UMUM:
Grup Peserta    : Data Import
Nama Tes        : Analisis Butir Soal
Tanggal Analisis: ${currentDate}
Jumlah Peserta  : ${students.length} siswa
Jumlah Soal     : ${analysis.length} butir

==================================================
RINGKASAN HASIL ANALISIS
==================================================

Total Soal Dianalisis        : ${stats.totalSoal}
Soal Berkualitas Baik        : ${stats.soalBaik}
Soal Perlu Revisi            : ${stats.soalRevisi}
Soal Perlu Dibuang           : ${stats.soalBuang}

Distribusi Tingkat Kesukaran:
- Mudah    : ${stats.soalMudah} soal
- Sedang   : ${stats.soalSedang} soal  
- Sukar    : ${stats.soalSukar} soal

Distribusi Daya Beda:
- Baik     : ${stats.dayaBedaBaik} soal
- Cukup    : ${stats.dayaBedaCukup} soal
- Jelek    : ${stats.dayaBedaJelek} soal

==================================================
DETAIL ANALISIS BUTIR SOAL
==================================================

No. | Jml  | Tingkat  | Kategori    | Daya | Kategori    | Efektivitas         | Keputusan
    | Benar| Kesukaran| Kesukaran   | Beda | Daya Beda   | Pengecoh           |
----|------|----------|-------------|------|-------------|--------------------|-----------------`;

  analysis.forEach(item => {
    content += `\n${String(item.no).padStart(3)} | ${String(item.jumlahBenar).padStart(4)} | ${String(item.tingkatKesukaran).padStart(8)} | ${item.kategoriKesukaran.padEnd(11)} | ${String(item.dayaBeda).padStart(4)} | ${item.kategoriDayaBeda.padEnd(11)} | ${item.efektivitas.padEnd(18)} | ${item.keputusan}`;
  });

  content += `\n\n==================================================
KESIMPULAN DAN REKOMENDASI
==================================================

Berdasarkan hasil analisis terhadap ${stats.totalSoal} butir soal dari ${students.length} peserta:

KESIMPULAN:
1. Sebanyak ${stats.soalBaik} soal (${stats.persentaseBaik.toFixed(1)}%) memiliki kualitas baik dan dapat digunakan langsung
2. Sebanyak ${stats.soalRevisi} soal memerlukan perbaikan/revisi  
3. Sebanyak ${stats.soalBuang} soal sebaiknya dibuang atau direvisi total

REKOMENDASI:`;

  if (stats.persentaseBaik >= 70) {
    content += `\n1. Kualitas soal secara keseluruhan sudah baik
2. Lakukan revisi minor pada soal yang memerlukan perbaikan
3. Pertahankan soal-soal yang sudah berkualitas baik
4. Monitor terus kualitas soal pada penggunaan selanjutnya`;
  } else if (stats.persentaseBaik >= 50) {
    content += `\n1. Kualitas soal cukup baik namun masih perlu peningkatan
2. Prioritaskan revisi pada soal dengan daya beda jelek
3. Seimbangkan distribusi tingkat kesukaran soal
4. Pertimbangkan penggantian soal yang berkualitas sangat rendah`;
  } else {
    content += `\n1. Kualitas soal perlu diperbaiki secara menyeluruh
2. Lakukan revisi total atau ganti soal dengan kualitas rendah
3. Susun ulang distribusi tingkat kesukaran dan daya beda
4. Pertimbangkan workshop penyusunan soal untuk peningkatan kualitas`;
  }

  content += `\n\nLaporan ini dibuat secara otomatis oleh EduTools Pro
Tanggal: ${new Date().toLocaleString('id-ID')}

==================================================`;

  return content;
}
