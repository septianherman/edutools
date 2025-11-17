import { useState } from 'react';
import { Shuffle, Download, RotateCcw } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Participant } from '@/react-app/lib/csv-utils';
import { randomizeOrder, RandomizedOrder } from '@/react-app/lib/randomizer';
import { exportToCSV, exportToExcel } from '@/react-app/lib/csv-utils';
import ParticipantsTable from './ParticipantsTable';
import AnimatedOrderDisplay from './AnimatedOrderDisplay';

interface OrderRandomizerProps {
  participants: Participant[];
}

export default function OrderRandomizer({ participants }: OrderRandomizerProps) {
  const [result, setResult] = useState<RandomizedOrder | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleRandomize = () => {
    setIsAnimating(true);
    
    // Simulate randomization animation
    setTimeout(() => {
      const randomized = randomizeOrder(participants);
      setResult(randomized);
      setIsAnimating(false);
      
      // Log activity
      fetch('/api/activity/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activity_type: 'randomizer_order',
          description: `Randomized order for ${participants.length} participants`
        })
      }).catch(console.error);
    }, 2000);
  };

  const handleReset = () => {
    setResult(null);
    setIsAnimating(false);
  };

  const handleExportCSV = () => {
    if (!result) return;
    
    const dataToExport = result.randomized.map((participant, index) => ({
      order: index + 1,
      ...participant
    }));
    
    exportToCSV(dataToExport, 'randomized-order.csv');
  };

  const handleExportExcel = () => {
    if (!result) return;
    
    const dataToExport = result.randomized.map((participant, index) => ({
      order: index + 1,
      ...participant
    }));
    
    exportToExcel(dataToExport, 'randomized-order.xlsx');
  };

  if (participants.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Order Randomizer</CardTitle>
          <CardDescription>
            Upload participant data first to randomize their order
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shuffle className="h-5 w-5" />
            Order Randomizer
          </CardTitle>
          <CardDescription>
            Generate a random order for {participants.length} participants
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <Button 
              onClick={handleRandomize}
              disabled={isAnimating}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              <Shuffle className="h-4 w-4 mr-2" />
              {isAnimating ? 'Randomizing...' : 'Randomize Order'}
            </Button>
            
            {result && (
              <>
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                <Button variant="outline" onClick={handleExportCSV}>
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                <Button variant="outline" onClick={handleExportExcel}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Excel
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {isAnimating && (
        <AnimatedOrderDisplay participants={participants} />
      )}

      {result && !isAnimating && (
        <ParticipantsTable
          participants={result.randomized}
          title="Randomized Order"
          description={`${result.randomized.length} participants in random order`}
          showOrder={true}
        />
      )}
    </div>
  );
}
