import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Participant } from '@/react-app/lib/csv-utils';
import { shuffleArray } from '@/react-app/lib/randomizer';

interface AnimatedOrderDisplayProps {
  participants: Participant[];
}

export default function AnimatedOrderDisplay({ participants }: AnimatedOrderDisplayProps) {
  const [currentOrder, setCurrentOrder] = useState(participants);
  const [animationStep, setAnimationStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentOrder(shuffleArray(participants));
      setAnimationStep(prev => prev + 1);
    }, 200);

    return () => clearInterval(interval);
  }, [participants]);

  return (
    <Card className="border-dashed border-primary">
      <CardHeader>
        <CardTitle className="text-center">🎲 Randomizing...</CardTitle>
        <CardDescription className="text-center">
          Shuffling participants for random order
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-hidden">
          {currentOrder.slice(0, 12).map((participant, index) => (
            <div
              key={`${participant.name}-${animationStep}-${index}`}
              className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200 animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                  {index + 1}
                </div>
                <div className="truncate">
                  <p className="font-medium">{participant.name}</p>
                </div>
              </div>
            </div>
          ))}
          {currentOrder.length > 12 && (
            <div className="p-3 bg-muted rounded-lg border border-muted-foreground/20 flex items-center justify-center">
              <p className="text-sm text-muted-foreground">
                +{currentOrder.length - 12} more
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
