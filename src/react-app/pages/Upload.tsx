import { useState } from 'react';
import { FileText, ArrowRight, Home } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { useNavigate } from 'react-router';
import CSVUploader from '@/react-app/components/CSVUploader';
import ParticipantsTable from '@/react-app/components/ParticipantsTable';
import { Participant } from '@/react-app/lib/csv-utils';

export default function Upload() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const navigate = useNavigate();

  const handleDataLoaded = (loadedParticipants: Participant[]) => {
    setParticipants(loadedParticipants);
    // Store participants in localStorage for access from randomizer page
    localStorage.setItem('participants', JSON.stringify(loadedParticipants));
  };

  const handleProceedToRandomizer = () => {
    navigate('/randomizer/tools');
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-2">
            RandomizerPro
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Professional participant randomization tool with CSV support. Upload your participant list to get started.
          </p>
        </div>

        {/* Navigation */}
        <div className="flex justify-start mb-8">
          <Button
            variant="outline"
            onClick={handleBackToDashboard}
            className="flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        {/* CSV Uploader */}
        <div className="mb-8">
          <CSVUploader onDataLoaded={handleDataLoaded} />
        </div>

        {/* Participants Table */}
        {participants.length > 0 && (
          <div className="mb-8">
            <ParticipantsTable
              participants={participants}
              title="Uploaded Participants"
              description={`${participants.length} participants loaded successfully`}
            />
          </div>
        )}

        {/* Proceed to Randomizer */}
        {participants.length > 0 && (
          <div className="text-center">
            <Button
              onClick={handleProceedToRandomizer}
              size="lg"
              className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-lg px-8 py-3 h-auto"
            >
              Proceed to Randomization Tools
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Empty State */}
        {participants.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No participants loaded</h3>
            <p className="text-muted-foreground">
              Upload a CSV file to get started with randomization features
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
