import { useState } from 'react';
import { Users, Play, Copy, Check, Wifi } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { GameSession, GameParticipant } from '@/react-app/lib/quiz-utils';

interface GameLobbyProps {
  session: GameSession;
  participants: GameParticipant[];
  isHost?: boolean;
  onStartGame?: () => void;
  onUpdateSession?: (updates: Partial<GameSession>) => void;
}

export default function GameLobby({ 
  session, 
  participants, 
  isHost = false, 
  onStartGame,
  onUpdateSession: _onUpdateSession 
}: GameLobbyProps) {
  const [copied, setCopied] = useState(false);

  const copyGameCode = async () => {
    try {
      await navigator.clipboard.writeText(session.game_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleStartGame = () => {
    if (participants.length === 0) {
      alert('At least one participant is required to start the game');
      return;
    }
    onStartGame?.();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Game Code Display */}
      <Card className="text-center bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-200">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-purple-700">
            Game Code
          </CardTitle>
          <CardDescription>
            Share this code with participants to join the game
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="text-6xl font-mono font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {session.game_code}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={copyGameCode}
              className="flex items-center gap-2"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Players can join at: <strong>edutools.pro/join</strong>
          </p>
        </CardContent>
      </Card>

      {/* Participants List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Participants ({participants.length})
          </CardTitle>
          <CardDescription>
            Waiting for players to join...
          </CardDescription>
        </CardHeader>
        <CardContent>
          {participants.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Wifi className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No participants yet</p>
              <p className="text-sm">Share the game code to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {participants.map((participant, index) => (
                <div
                  key={participant.id}
                  className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-3 text-center"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold mx-auto mb-2">
                    {index + 1}
                  </div>
                  <p className="font-medium text-sm truncate">
                    {participant.participant_name}
                  </p>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <div className={`w-2 h-2 rounded-full ${
                      participant.is_connected ? 'bg-green-500' : 'bg-gray-400'
                    }`} />
                    <span className="text-xs text-muted-foreground">
                      {participant.is_connected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Host Controls */}
      {isHost && (
        <Card>
          <CardHeader>
            <CardTitle>Game Controls</CardTitle>
            <CardDescription>
              Start the game when you're ready
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 justify-center">
              <Button
                onClick={handleStartGame}
                disabled={participants.length === 0}
                size="lg"
                className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-lg px-8"
              >
                <Play className="h-5 w-5 mr-2" />
                Start Game
              </Button>
            </div>
            {participants.length === 0 && (
              <p className="text-center text-sm text-muted-foreground mt-3">
                At least one participant is required to start
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Game Info */}
      <Card>
        <CardHeader>
          <CardTitle>Game Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Host:</span>
              <p className="text-muted-foreground">{session.host_name}</p>
            </div>
            <div>
              <span className="font-medium">Status:</span>
              <p className="text-muted-foreground capitalize">{session.status}</p>
            </div>
            <div>
              <span className="font-medium">Max Players:</span>
              <p className="text-muted-foreground">{session.max_participants}</p>
            </div>
            <div>
              <span className="font-medium">Created:</span>
              <p className="text-muted-foreground">
                {new Date(session.created_at).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
