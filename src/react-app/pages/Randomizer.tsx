import { useState, useEffect } from 'react';
import { ArrowLeft, Shuffle, Target, Users, Upload } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/react-app/components/ui/tabs';
import { useNavigate } from 'react-router';
import { Participant } from '@/react-app/lib/csv-utils';
import CSVUploader from '@/react-app/components/CSVUploader';
import ParticipantsTable from '@/react-app/components/ParticipantsTable';
import OrderRandomizer from '@/react-app/components/OrderRandomizer';
import RandomSelector from '@/react-app/components/RandomSelector';
import GroupGenerator from '@/react-app/components/GroupGenerator';

export default function Randomizer() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Try to load participants from localStorage
    const stored = localStorage.getItem('participants');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setParticipants(parsed);
      } catch (error) {
        console.error('Error parsing stored participants:', error);
      }
    }
  }, []);

  const handleDataLoaded = (loadedParticipants: Participant[]) => {
    setParticipants(loadedParticipants);
    localStorage.setItem('participants', JSON.stringify(loadedParticipants));
    
    // Log activity
    fetch('/api/activity/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        activity_type: 'randomizer_upload',
        description: `Uploaded ${loadedParticipants.length} participants for randomization`
      })
    }).catch(console.error);
  };

  const handleBackToUpload = () => {
    navigate('/randomizer/upload');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-2">
              RandomizerPro Tools
            </h1>
            <p className="text-lg text-muted-foreground">
              Professional randomization suite for educational purposes
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleBackToUpload}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Upload
          </Button>
        </div>

        {/* Upload Section (if no participants) */}
        {participants.length === 0 && (
          <div className="mb-8">
            <CSVUploader onDataLoaded={handleDataLoaded} />
          </div>
        )}

        {/* Current Data Summary */}
        {participants.length > 0 && (
          <div className="mb-8">
            <ParticipantsTable
              participants={participants.slice(0, 5)}
              title={`Loaded Participants (${participants.length} total)`}
              description={participants.length > 5 ? `Showing first 5 of ${participants.length} participants` : undefined}
            />
            {participants.length > 5 && (
              <div className="text-center mt-4">
                <Button
                  variant="outline"
                  onClick={handleBackToUpload}
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  View All / Upload New Data
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Randomization Tools */}
        {participants.length > 0 && (
          <Tabs defaultValue="order" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="order" className="flex items-center gap-2">
                <Shuffle className="h-4 w-4" />
                Order
              </TabsTrigger>
              <TabsTrigger value="select" className="flex items-center gap-2">
                <Target className="h-4 w-4" />
                Selection
              </TabsTrigger>
              <TabsTrigger value="groups" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Groups
              </TabsTrigger>
            </TabsList>

            <TabsContent value="order">
              <OrderRandomizer participants={participants} />
            </TabsContent>

            <TabsContent value="select">
              <RandomSelector participants={participants} />
            </TabsContent>

            <TabsContent value="groups">
              <GroupGenerator participants={participants} />
            </TabsContent>
          </Tabs>
        )}

        {/* Empty State */}
        {participants.length === 0 && (
          <div className="text-center py-12">
            <Shuffle className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Ready to Randomize</h3>
            <p className="text-muted-foreground mb-6">
              Upload your participant data to access professional randomization tools
            </p>
            <Button onClick={handleBackToUpload} size="lg">
              Upload Participant Data
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
