import { Participant } from './csv-utils';

export interface RandomizedOrder {
  original: Participant[];
  randomized: Participant[];
}

export interface GroupResult {
  groups: Participant[][];
  groupNames: string[];
}

export interface SelectionResult {
  selected: Participant[];
  remaining: Participant[];
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function randomizeOrder(participants: Participant[]): RandomizedOrder {
  return {
    original: [...participants],
    randomized: shuffleArray(participants)
  };
}

export function randomSelectParticipants(
  participants: Participant[], 
  count: number
): SelectionResult {
  const shuffled = shuffleArray(participants);
  return {
    selected: shuffled.slice(0, count),
    remaining: shuffled.slice(count)
  };
}

export function createRandomGroups(
  participants: Participant[], 
  groupSize: number
): GroupResult {
  const shuffled = shuffleArray(participants);
  const groups: Participant[][] = [];
  const groupNames: string[] = [];
  
  for (let i = 0; i < shuffled.length; i += groupSize) {
    const group = shuffled.slice(i, i + groupSize);
    if (group.length > 0) {
      groups.push(group);
      groupNames.push(`Group ${groups.length}`);
    }
  }
  
  return { groups, groupNames };
}

export function createEqualGroups(
  participants: Participant[], 
  numberOfGroups: number
): GroupResult {
  const shuffled = shuffleArray(participants);
  const groups: Participant[][] = Array(numberOfGroups).fill(null).map(() => []);
  const groupNames: string[] = Array(numberOfGroups).fill(null).map((_, i) => `Group ${i + 1}`);
  
  shuffled.forEach((participant, index) => {
    groups[index % numberOfGroups].push(participant);
  });
  
  return { groups, groupNames };
}
