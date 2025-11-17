export interface Quiz {
  id: number;
  title: string;
  description?: string;
  creator_name?: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface QuizQuestion {
  id: number;
  quiz_id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c?: string;
  option_d?: string;
  correct_answer: string;
  time_limit: number;
  question_order: number;
  created_at: string;
  updated_at: string;
}

export interface GameSession {
  id: number;
  quiz_id: number;
  game_code: string;
  host_name: string;
  current_question: number;
  status: 'waiting' | 'playing' | 'question' | 'results' | 'finished';
  max_participants: number;
  created_at: string;
  updated_at: string;
}

export interface GameParticipant {
  id: number;
  session_id: number;
  participant_name: string;
  score: number;
  is_connected: boolean;
  joined_at: string;
  updated_at: string;
}

export interface GameResponse {
  id: number;
  session_id: number;
  participant_id: number;
  question_id: number;
  selected_answer?: string;
  is_correct: boolean;
  response_time?: number;
  points_earned: number;
  created_at: string;
}

export interface QuizFormData {
  title: string;
  description?: string;
  creator_name?: string;
  questions: {
    question_text: string;
    option_a: string;
    option_b: string;
    option_c?: string;
    option_d?: string;
    correct_answer: string;
    time_limit: number;
  }[];
}

export function generateGameCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function calculateScore(isCorrect: boolean, responseTime?: number, timeLimit?: number): number {
  if (!isCorrect) return 0;
  
  // Base points for correct answer
  let points = 1000;
  
  // Speed bonus calculation
  if (responseTime && timeLimit) {
    const timeRatio = responseTime / timeLimit;
    
    if (timeRatio <= 0.3) {
      // Very fast (within 30% of time limit) - bonus 500 points
      points += 500;
    } else if (timeRatio <= 0.5) {
      // Fast (within 50% of time limit) - bonus 300 points
      points += 300;
    } else if (timeRatio <= 0.7) {
      // Medium speed (within 70% of time limit) - bonus 150 points
      points += 150;
    } else if (timeRatio <= 0.85) {
      // Slow but still decent - bonus 50 points
      points += 50;
    }
    // No bonus for very slow answers (> 85% of time limit)
  }
  
  return points;
}

export function formatTime(seconds: number): string {
  return seconds.toString().padStart(2, '0');
}

export function getAnswerColor(option: string): string {
  switch (option.toUpperCase()) {
    case 'A': return 'bg-red-500 hover:bg-red-600';
    case 'B': return 'bg-blue-500 hover:bg-blue-600';
    case 'C': return 'bg-yellow-500 hover:bg-yellow-600';
    case 'D': return 'bg-green-500 hover:bg-green-600';
    default: return 'bg-gray-500 hover:bg-gray-600';
  }
}

export function getAnswerLabel(option: string): string {
  return option.toUpperCase();
}
