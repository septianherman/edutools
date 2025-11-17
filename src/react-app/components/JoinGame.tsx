import { useState } from 'react';
import { Users, Play, ArrowRight } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';

interface JoinGameProps {
  onJoin: (gameCode: string, playerName: string) => Promise<boolean>;
  isLoading?: boolean;
  error?: string | null;
}

export default function JoinGame({ onJoin, isLoading = false, error }: JoinGameProps) {
  const [gameCode, setGameCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [step, setStep] = useState<'code' | 'name'>('code');

  const handleSubmitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gameCode.trim().length === 6) {
      setStep('name');
    }
  };

  const handleJoinGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim()) {
      const success = await onJoin(gameCode, playerName);
      if (!success) {
        setStep('code'); // Go back to code entry if join fails
      }
    }
  };

  const handleBack = () => {
    setStep('code');
    setPlayerName('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {step === 'code' ? (
          <Card className="text-center">
            <CardHeader>
              <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Join Game</CardTitle>
              <CardDescription>
                Enter the 6-digit game code to join
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitCode} className="space-y-4">
                <div>
                  <Input
                    type="text"
                    value={gameCode}
                    onChange={(e) => setGameCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Game Code (6 digits)"
                    className="text-center text-2xl font-mono tracking-widest"
                    maxLength={6}
                    autoFocus
                  />
                </div>
                
                {error && (
                  <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={gameCode.length !== 6 || isLoading}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  size="lg"
                >
                  {isLoading ? 'Checking...' : 'Continue'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </form>
              
              <div className="mt-6 text-center text-sm text-muted-foreground">
                <p>Don't have a game code?</p>
                <p>Ask your teacher or game host to share it with you.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="text-center">
            <CardHeader>
              <div className="w-16 h-16 bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Play className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Almost Ready!</CardTitle>
              <CardDescription>
                Game Code: <span className="font-mono font-bold">{gameCode}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleJoinGame} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Your Name</label>
                  <Input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value.slice(0, 20))}
                    placeholder="Enter your name"
                    className="text-center text-lg"
                    maxLength={20}
                    autoFocus
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {playerName.length}/20 characters
                  </p>
                </div>
                
                {error && (
                  <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
                    {error}
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    disabled={isLoading}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={!playerName.trim() || isLoading}
                    className="flex-1 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                  >
                    {isLoading ? 'Joining...' : 'Join Game'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
