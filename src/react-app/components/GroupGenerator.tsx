import { useState } from 'react';
import * as React from 'react';
import { Users, Download, RotateCcw, Hash } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';
import { TabsProvider, useTabs } from '@/react-app/hooks/useTabs';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/react-app/components/ui/tabs';
import { Participant } from '@/react-app/lib/csv-utils';
import { createRandomGroups, createEqualGroups, GroupResult } from '@/react-app/lib/randomizer';
import { exportToCSV, exportToExcel } from '@/react-app/lib/csv-utils';
import ParticipantsTable from './ParticipantsTable';

interface GroupGeneratorProps {
  participants: Participant[];
}

interface GroupingTabsProps {
  groupingMode: 'size' | 'count';
  setGroupingMode: (mode: 'size' | 'count') => void;
  groupSize: number;
  setGroupSize: (size: number) => void;
  numberOfGroups: number;
  setNumberOfGroups: (count: number) => void;
  participants: Participant[];
}

function GroupingTabs({ 
  groupingMode, 
  setGroupingMode, 
  groupSize, 
  setGroupSize, 
  numberOfGroups, 
  setNumberOfGroups, 
  participants 
}: GroupingTabsProps) {
  const { activeTab, setActiveTab } = useTabs();

  React.useEffect(() => {
    if (activeTab !== groupingMode) {
      setGroupingMode(activeTab as 'size' | 'count');
    }
  }, [activeTab, groupingMode, setGroupingMode]);

  React.useEffect(() => {
    if (activeTab !== groupingMode) {
      setActiveTab(groupingMode);
    }
  }, [groupingMode, activeTab, setActiveTab]);

  return (
    <Tabs>
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger 
          value="size"
          onClick={() => {
            setActiveTab('size');
            setGroupingMode('size');
          }}
        >
          By Group Size
        </TabsTrigger>
        <TabsTrigger 
          value="count"
          onClick={() => {
            setActiveTab('count');
            setGroupingMode('count');
          }}
        >
          By Number of Groups
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="size" className="space-y-4">
        {activeTab === 'size' && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Hash className="h-4 w-4" />
              <label htmlFor="groupSize">Participants per group</label>
            </div>
            <Input
              id="groupSize"
              type="number"
              min={2}
              max={participants.length}
              value={groupSize}
              onChange={(e) => setGroupSize(parseInt(e.target.value) || 2)}
              className="w-24"
            />
            <span className="text-sm text-muted-foreground">
              Will create ~{Math.ceil(participants.length / groupSize)} groups
            </span>
          </div>
        )}
      </TabsContent>
      
      <TabsContent value="count" className="space-y-4">
        {activeTab === 'count' && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <label htmlFor="numberOfGroups">Number of groups</label>
            </div>
            <Input
              id="numberOfGroups"
              type="number"
              min={2}
              max={participants.length}
              value={numberOfGroups}
              onChange={(e) => setNumberOfGroups(parseInt(e.target.value) || 2)}
              className="w-24"
            />
            <span className="text-sm text-muted-foreground">
              ~{Math.ceil(participants.length / numberOfGroups)} participants per group
            </span>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}

export default function GroupGenerator({ participants }: GroupGeneratorProps) {
  const [groupSize, setGroupSize] = useState(3);
  const [numberOfGroups, setNumberOfGroups] = useState(2);
  const [result, setResult] = useState<GroupResult | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [groupingMode, setGroupingMode] = useState<'size' | 'count'>('size');

  const handleGenerateGroups = () => {
    setIsAnimating(true);
    
    setTimeout(() => {
      let groupResult: GroupResult;
      
      if (groupingMode === 'size') {
        groupResult = createRandomGroups(participants, groupSize);
      } else {
        groupResult = createEqualGroups(participants, numberOfGroups);
      }
      
      setResult(groupResult);
      setIsAnimating(false);
      
      // Log activity
      fetch('/api/activity/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activity_type: 'randomizer_groups',
          description: groupingMode === 'size' 
            ? `Created ${groupResult.groups.length} groups with size ${groupSize} from ${participants.length} participants`
            : `Created ${numberOfGroups} equal groups from ${participants.length} participants`
        })
      }).catch(console.error);
    }, 1500);
  };

  const handleReset = () => {
    setResult(null);
    setIsAnimating(false);
  };

  const handleExportAll = () => {
    if (!result) return;
    
    const allGroupsData = result.groups.flatMap((group, groupIndex) =>
      group.map(participant => ({
        group: result.groupNames[groupIndex],
        ...participant
      }))
    );
    
    exportToCSV(allGroupsData, 'random-groups.csv');
  };

  const handleExportExcel = () => {
    if (!result) return;
    
    const allGroupsData = result.groups.flatMap((group, groupIndex) =>
      group.map(participant => ({
        group: result.groupNames[groupIndex],
        ...participant
      }))
    );
    
    exportToExcel(allGroupsData, 'random-groups.xlsx');
  };

  if (participants.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Group Generator</CardTitle>
          <CardDescription>
            Upload participant data first to generate random groups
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
            <Users className="h-5 w-5" />
            Group Generator
          </CardTitle>
          <CardDescription>
            Generate random groups from {participants.length} participants
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TabsProvider defaultValue={groupingMode}>
            <GroupingTabs 
              groupingMode={groupingMode} 
              setGroupingMode={setGroupingMode}
              groupSize={groupSize}
              setGroupSize={setGroupSize}
              numberOfGroups={numberOfGroups}
              setNumberOfGroups={setNumberOfGroups}
              participants={participants}
            />
          </TabsProvider>
            
            
          
          <div className="flex gap-4 flex-wrap mt-6">
            <Button 
              onClick={handleGenerateGroups}
              disabled={isAnimating}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Users className="h-4 w-4 mr-2" />
              {isAnimating ? 'Generating...' : 'Generate Groups'}
            </Button>
            
            {result && (
              <>
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                <Button variant="outline" onClick={handleExportAll}>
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
        <Card className="border-dashed border-purple-500">
          <CardHeader>
            <CardTitle className="text-center">👥 Generating Groups...</CardTitle>
            <CardDescription className="text-center">
              Creating random groups for optimal collaboration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
          </CardContent>
        </Card>
      )}

      {result && !isAnimating && (
        <div className="grid gap-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">
              Generated {result.groups.length} Groups
            </h3>
            <p className="text-sm text-muted-foreground">
              Total participants: {result.groups.reduce((sum, group) => sum + group.length, 0)}
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {result.groups.map((group, index) => (
              <ParticipantsTable
                key={index}
                participants={group}
                title={result.groupNames[index]}
                description={`${group.length} members`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
