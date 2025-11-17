import { useState } from 'react';
import { FileText, Shuffle, Dices, Users } from 'lucide-react';
import { Tabs, TabsList } from '@/react-app/components/ui/tabs';
import { TabsProvider, useTabs } from '@/react-app/hooks/useTabs';
import CSVUploader from '@/react-app/components/CSVUploader';
import ParticipantsTable from '@/react-app/components/ParticipantsTable';
import OrderRandomizer from '@/react-app/components/OrderRandomizer';
import RandomSelector from '@/react-app/components/RandomSelector';
import GroupGenerator from '@/react-app/components/GroupGenerator';
import { Participant } from '@/react-app/lib/csv-utils';

function TabsContent_({ value, children }: { value: string; children: React.ReactNode }) {
  const { activeTab } = useTabs();
  if (activeTab !== value) return null;
  return <div className="mt-6">{children}</div>;
}

function TabsTrigger_({ value, children, icon }: { value: string; children: React.ReactNode; icon: React.ReactNode }) {
  const { activeTab, setActiveTab } = useTabs();
  return (
    <button
      onClick={() => setActiveTab(value)}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${
        activeTab === value
          ? 'bg-background text-foreground shadow'
          : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function HomeContent() {
  const [participants, setParticipants] = useState<Participant[]>([]);

  const handleDataLoaded = (loadedParticipants: Participant[]) => {
    setParticipants(loadedParticipants);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">ET</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-2">
            RandomizerPro
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Professional participant randomization tool with CSV support. Upload your participant list and use our powerful randomization features.
          </p>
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

        {/* Randomization Tools */}
        {participants.length > 0 && (
          <Tabs className="w-full">
            <TabsList className="grid w-full grid-cols-3 lg:w-fit lg:grid-cols-3">
              <TabsTrigger_ value="order" icon={<Shuffle className="h-4 w-4" />}>
                Randomize Order
              </TabsTrigger_>
              <TabsTrigger_ value="select" icon={<Dices className="h-4 w-4" />}>
                Random Selection
              </TabsTrigger_>
              <TabsTrigger_ value="groups" icon={<Users className="h-4 w-4" />}>
                Random Groups
              </TabsTrigger_>
            </TabsList>

            <TabsContent_ value="order">
              <OrderRandomizer participants={participants} />
            </TabsContent_>

            <TabsContent_ value="select">
              <RandomSelector participants={participants} />
            </TabsContent_>

            <TabsContent_ value="groups">
              <GroupGenerator participants={participants} />
            </TabsContent_>
          </Tabs>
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

export default function Home() {
  return (
    <TabsProvider defaultValue="order">
      <HomeContent />
    </TabsProvider>
  );
}
