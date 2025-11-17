import { useState } from 'react';
import { Volume2, Pause } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { getGameAudioManager } from '@/react-app/lib/audio-utils';

export default function AudioTestButton() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioManager] = useState(() => getGameAudioManager());

  const testAudio = async () => {
    try {
      if (isPlaying) {
        audioManager.stopAllMusic();
        setIsPlaying(false);
      } else {
        // Initialize audio with user gesture
        await audioManager.enableAudioWithUserGesture();
        
        // Test game music for 3 seconds
        await audioManager.playTenseMusic();
        setIsPlaying(true);
        
        // Auto stop after 3 seconds
        setTimeout(() => {
          if (isPlaying) {
            audioManager.stopAllMusic();
            setIsPlaying(false);
          }
        }, 3000);
      }
    } catch (error) {
      console.error('Audio test failed:', error);
      alert('Audio test failed. Please check browser permissions and try again.');
      setIsPlaying(false);
    }
  };

  return (
    <Button
      onClick={testAudio}
      variant="outline"
      size="sm"
      className="flex items-center gap-2"
    >
      {isPlaying ? (
        <>
          <Pause className="h-4 w-4" />
          Stop Test
        </>
      ) : (
        <>
          <Volume2 className="h-4 w-4" />
          Test Audio
        </>
      )}
    </Button>
  );
}
