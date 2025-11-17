import { useState } from 'react';
import { Target, Download, RotateCcw, User } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';
import { Participant } from '@/react-app/lib/csv-utils';
import { randomSelectParticipants, SelectionResult } from '@/react-app/lib/randomizer';
import { exportToCSV } from '@/react-app/lib/csv-utils';


interface RandomSelectorProps {
  participants: Participant[];
}

export default function RandomSelector({ participants }: RandomSelectorProps) {
  const [selectionCount, setSelectionCount] = useState(1);
  const [result, setResult] = useState<SelectionResult | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleSelect = () => {
    if (selectionCount > participants.length) {
      alert('Selection count cannot exceed total participants');
      return;
    }

    setIsAnimating(true);
    
    setTimeout(() => {
      const selection = randomSelectParticipants(participants, selectionCount);
      setResult(selection);
      setIsAnimating(false);
      
      // Log activity
      fetch('/api/activity/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activity_type: 'randomizer_select',
          description: `Random selected ${selectionCount} participants from ${participants.length} total`
        })
      }).catch(console.error);
    }, 1500);
  };

  const handleReset = () => {
    setResult(null);
    setIsAnimating(false);
  };

  const handleExportSelected = () => {
    if (!result) return;
    exportToCSV(result.selected, 'selected-participants.csv');
  };

  const handleExportRemaining = () => {
    if (!result) return;
    exportToCSV(result.remaining, 'remaining-participants.csv');
  };

  if (participants.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Random Selector</CardTitle>
          <CardDescription>
            Upload participant data first to make random selections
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
            <Target className="h-5 w-5" />
            Random Selector
          </CardTitle>
          <CardDescription>
            Randomly select participants from {participants.length} total participants
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <label htmlFor="count">Select</label>
            </div>
            <Input
              id="count"
              type="number"
              min={1}
              max={participants.length}
              value={selectionCount}
              onChange={(e) => setSelectionCount(parseInt(e.target.value) || 1)}
              className="w-24"
            />
            <span>participants</span>
          </div>
          
          <div className="flex gap-4 flex-wrap">
            <Button 
              onClick={handleSelect}
              disabled={isAnimating}
              className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
            >
              <Target className="h-4 w-4 mr-2" />
              {isAnimating ? 'Selecting...' : 'Random Select'}
            </Button>
            
            {result && (
              <>
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                <Button variant="outline" onClick={handleExportSelected}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Selected
                </Button>
                <Button variant="outline" onClick={handleExportRemaining}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Remaining
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {isAnimating && (
        <Card className="border-dashed border-green-500">
          <CardHeader>
            <CardTitle className="text-center">🎯 Selecting...</CardTitle>
            <CardDescription className="text-center">
              Randomly choosing {selectionCount} participants
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
          </CardContent>
        </Card>
      )}

      {result && !isAnimating && (
        <Card className="border-2 border-green-500 bg-gradient-to-br from-green-50 to-emerald-50">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold text-green-700 mb-4">
              🎯 Selected Participants
            </CardTitle>
            <CardDescription className="text-lg text-green-600">
              {result.selected.length} participants randomly selected
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.selected.map((participant, index) => (
                <div
                  key={`selected-${participant.name}-${index}`}
                  className="p-6 bg-white rounded-xl border-2 border-green-200 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 animate-pulse"
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3 shadow-lg">
                      {index + 1}
                    </div>
                    <h3 className="text-xl font-bold text-green-700 mb-2">{participant.name}</h3>
                    {Object.entries(participant)
                      .filter(([key]) => key !== 'name')
                      .map(([key, value]) => (
                        <div key={key} className="text-sm text-gray-600">
                          <span className="font-medium capitalize">{key}:</span> {value}
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 pt-6 border-t border-green-200">
              <div className="text-center">
                <h4 className="text-lg font-semibold text-green-700 mb-2">
                  Remaining Participants: {result.remaining.length}
                </h4>
                <p className="text-sm text-gray-600">
                  {result.remaining.map(p => p.name).join(', ')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
