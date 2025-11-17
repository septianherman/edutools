// Audio utility functions for quiz game sounds

export class GameAudioManager {
  private gameAudio: HTMLAudioElement | null = null;
  private victoryAudio: HTMLAudioElement | null = null;
  private timeoutAudio: HTMLAudioElement | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.5;
  private isInitialized: boolean = false;
  private audioContext: AudioContext | null = null;
  private currentlyPlaying: string | null = null;
  private isPlaying: boolean = false;
  private initializationPromise: Promise<void> | null = null;

  constructor() {
    // Don't auto-initialize, wait for user gesture
  }

  private async ensureInitialized(): Promise<void> {
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    if (this.isInitialized) {
      return Promise.resolve();
    }

    this.initializationPromise = this.initialize();
    return this.initializationPromise;
  }

  private async initialize(): Promise<void> {
    try {
      console.log('🎵 Initializing GameAudioManager...');
      await this.initializeAudioContext();
      this.initializeAudioElements();
      this.isInitialized = true;
      console.log('✅ GameAudioManager initialized successfully');
    } catch (error) {
      console.error('❌ GameAudioManager initialization failed:', error);
      throw error;
    }
  }

  private async initializeAudioContext() {
    try {
      // Create audio context for better browser compatibility
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioContext = new AudioContextClass();
        
        if (this.audioContext.state === 'suspended') {
          await this.audioContext.resume();
        }
        
        console.log('🎵 Audio context initialized:', this.audioContext.state);
      }
    } catch (error) {
      console.warn('⚠️ Failed to initialize audio context:', error);
    }
  }

  private initializeAudioElements() {
    try {
      console.log('🎵 Initializing audio elements with asset files...');
      
      // Initialize game music (background during quiz) - Using actual audio file
      this.gameAudio = new Audio();
      this.gameAudio.src = 'https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/game-music.mp3';
      this.gameAudio.loop = true;
      this.gameAudio.volume = this.volume;
      this.gameAudio.preload = 'auto';
      this.gameAudio.crossOrigin = 'anonymous';
      
      // Initialize victory music (for results) - Using actual audio file
      this.victoryAudio = new Audio();
      this.victoryAudio.src = 'https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/win-music.mp3';
      this.victoryAudio.loop = false;
      this.victoryAudio.volume = this.volume;
      this.victoryAudio.preload = 'auto';
      this.victoryAudio.crossOrigin = 'anonymous';
      
      // Initialize timeout music (when time runs out) - Using actual audio file
      this.timeoutAudio = new Audio();
      this.timeoutAudio.src = 'https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/waktu-habis.mp3';
      this.timeoutAudio.loop = false;
      this.timeoutAudio.volume = this.volume;
      this.timeoutAudio.preload = 'auto';
      this.timeoutAudio.crossOrigin = 'anonymous';
      
      // Add event listeners for better debugging
      this.setupAudioEventListeners(this.gameAudio, 'Game');
      this.setupAudioEventListeners(this.victoryAudio, 'Victory');
      this.setupAudioEventListeners(this.timeoutAudio, 'Timeout');
      
      console.log('✅ Audio elements initialized successfully with asset files');
    } catch (error) {
      console.error('❌ Audio elements initialization failed, falling back to programmatic audio:', error);
      // Fallback to programmatic audio if asset loading fails
      this.initializeFallbackAudio();
    }
  }

  private initializeFallbackAudio() {
    try {
      console.log('🎵 Initializing fallback programmatic audio...');
      
      // Initialize game music (background during quiz) - Using programmatic approach as fallback
      this.gameAudio = new Audio();
      this.gameAudio.src = this.createTenseAudioDataURL();
      this.gameAudio.loop = true;
      this.gameAudio.volume = this.volume;
      this.gameAudio.preload = 'auto';
      
      // Initialize victory music (for results)
      this.victoryAudio = new Audio();
      this.victoryAudio.src = this.createVictoryAudioDataURL();
      this.victoryAudio.loop = false;
      this.victoryAudio.volume = this.volume;
      this.victoryAudio.preload = 'auto';
      
      // Initialize timeout music (when time runs out)
      this.timeoutAudio = new Audio();
      this.timeoutAudio.src = this.createTimeoutAudioDataURL();
      this.timeoutAudio.loop = false;
      this.timeoutAudio.volume = this.volume;
      this.timeoutAudio.preload = 'auto';
      
      // Add event listeners for better debugging
      this.setupAudioEventListeners(this.gameAudio, 'Game');
      this.setupAudioEventListeners(this.victoryAudio, 'Victory');
      this.setupAudioEventListeners(this.timeoutAudio, 'Timeout');
      
      console.log('✅ Fallback audio elements initialized successfully');
    } catch (error) {
      console.error('❌ Fallback audio elements initialization failed:', error);
    }
  }

  // Create programmatic audio to avoid CORS issues
  private createTenseAudioDataURL(): string {
    try {
      // Create a simple tense beep sequence using Web Audio API data
      const sampleRate = 44100;
      const duration = 2; // 2 seconds loop
      const samples = sampleRate * duration;
      const arrayBuffer = new ArrayBuffer(samples * 2);
      const view = new DataView(arrayBuffer);
      
      for (let i = 0; i < samples; i++) {
        const t = i / sampleRate;
        // Create tense low frequency tone with variations
        const frequency1 = 220 + Math.sin(t * 0.5) * 50; // Base tone with slow variation
        const frequency2 = 440 + Math.sin(t * 0.7) * 30; // Higher harmony
        const wave1 = Math.sin(2 * Math.PI * frequency1 * t) * 0.3;
        const wave2 = Math.sin(2 * Math.PI * frequency2 * t) * 0.1;
        const sample = (wave1 + wave2) * 0.5 * 32767; // Combine and scale
        view.setInt16(i * 2, sample, true);
      }
      
      // Convert to WAV format
      return this.createWAVDataURL(arrayBuffer, sampleRate);
    } catch (error) {
      console.error('❌ Failed to create tense audio:', error);
      return 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='; // Silent fallback
    }
  }

  private createVictoryAudioDataURL(): string {
    try {
      // Create victory fanfare
      const sampleRate = 44100;
      const duration = 3;
      const samples = sampleRate * duration;
      const arrayBuffer = new ArrayBuffer(samples * 2);
      const view = new DataView(arrayBuffer);
      
      for (let i = 0; i < samples; i++) {
        const t = i / sampleRate;
        // Victory chord progression
        const note1 = Math.sin(2 * Math.PI * 523 * t); // C5
        const note2 = Math.sin(2 * Math.PI * 659 * t); // E5
        const note3 = Math.sin(2 * Math.PI * 784 * t); // G5
        const envelope = Math.exp(-t * 1.5); // Decay envelope
        const sample = (note1 + note2 + note3) * envelope * 0.3 * 32767;
        view.setInt16(i * 2, sample, true);
      }
      
      return this.createWAVDataURL(arrayBuffer, sampleRate);
    } catch (error) {
      console.error('❌ Failed to create victory audio:', error);
      return 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    }
  }

  private createTimeoutAudioDataURL(): string {
    try {
      // Create timeout alert sound
      const sampleRate = 44100;
      const duration = 2;
      const samples = sampleRate * duration;
      const arrayBuffer = new ArrayBuffer(samples * 2);
      const view = new DataView(arrayBuffer);
      
      for (let i = 0; i < samples; i++) {
        const t = i / sampleRate;
        // Urgent beeping pattern
        const beepFreq = 800; // High pitch for urgency
        const beepPattern = Math.floor(t * 4) % 2; // 4 beeps per second
        const wave = Math.sin(2 * Math.PI * beepFreq * t) * beepPattern;
        const envelope = Math.max(0, 1 - t / duration); // Linear fade
        const sample = wave * envelope * 0.4 * 32767;
        view.setInt16(i * 2, sample, true);
      }
      
      return this.createWAVDataURL(arrayBuffer, sampleRate);
    } catch (error) {
      console.error('❌ Failed to create timeout audio:', error);
      return 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    }
  }

  private createWAVDataURL(arrayBuffer: ArrayBuffer, sampleRate: number): string {
    try {
      const length = arrayBuffer.byteLength;
      const buffer = new ArrayBuffer(44 + length);
      const view = new DataView(buffer);
      
      // WAV header
      const writeString = (offset: number, string: string) => {
        for (let i = 0; i < string.length; i++) {
          view.setUint8(offset + i, string.charCodeAt(i));
        }
      };
      
      writeString(0, 'RIFF');
      view.setUint32(4, 36 + length, true);
      writeString(8, 'WAVE');
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeString(36, 'data');
      view.setUint32(40, length, true);
      
      // Copy audio data
      const audioData = new Uint8Array(arrayBuffer);
      const wavData = new Uint8Array(buffer);
      wavData.set(audioData, 44);
      
      // Convert to base64
      const base64 = btoa(String.fromCharCode(...wavData));
      return `data:audio/wav;base64,${base64}`;
    } catch (error) {
      console.error('❌ Failed to create WAV data URL:', error);
      return 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    }
  }

  private setupAudioEventListeners(audio: HTMLAudioElement, name: string) {
    let hasLogged = false;
    
    audio.addEventListener('loadstart', () => {
      if (!hasLogged) console.log(`🎵 ${name} music loading started`);
    });
    audio.addEventListener('loadeddata', () => {
      if (!hasLogged) console.log(`✅ ${name} music data loaded`);
    });
    audio.addEventListener('canplay', () => {
      if (!hasLogged) {
        console.log(`✅ ${name} music ready to play`);
        hasLogged = true;
      }
    });
    audio.addEventListener('play', () => {
      console.log(`▶️ ${name} music started playing`);
      this.isPlaying = true;
      this.currentlyPlaying = name.toLowerCase();
    });
    audio.addEventListener('pause', () => {
      console.log(`⏸️ ${name} music paused`);
      this.isPlaying = false;
      this.currentlyPlaying = null;
    });
    audio.addEventListener('ended', () => {
      console.log(`⏹️ ${name} music ended`);
      this.isPlaying = false;
      this.currentlyPlaying = null;
    });
    audio.addEventListener('error', (e) => {
      console.error(`❌ ${name} music error:`, e);
      const target = e.target as HTMLAudioElement;
      if (target.error) {
        console.error(`❌ ${name} audio error code:`, target.error.code);
        console.error(`❌ ${name} audio error message:`, target.error.message);
        
        // If asset audio fails, try to reinitialize with fallback
        if (name === 'Game' && target.src.includes('mocha-cdn.com')) {
          console.log('🔄 Asset audio failed, trying fallback for game audio...');
          this.initializeFallbackGameAudio();
        } else if (name === 'Victory' && target.src.includes('mocha-cdn.com')) {
          console.log('🔄 Asset audio failed, trying fallback for victory audio...');
          this.initializeFallbackVictoryAudio();
        } else if (name === 'Timeout' && target.src.includes('mocha-cdn.com')) {
          console.log('🔄 Asset audio failed, trying fallback for timeout audio...');
          this.initializeFallbackTimeoutAudio();
        }
      }
    });
  }

  private initializeFallbackGameAudio() {
    try {
      if (this.gameAudio) {
        this.gameAudio.src = this.createTenseAudioDataURL();
        this.gameAudio.load();
        console.log('✅ Game audio fallback initialized');
      }
    } catch (error) {
      console.error('❌ Game audio fallback failed:', error);
    }
  }

  private initializeFallbackVictoryAudio() {
    try {
      if (this.victoryAudio) {
        this.victoryAudio.src = this.createVictoryAudioDataURL();
        this.victoryAudio.load();
        console.log('✅ Victory audio fallback initialized');
      }
    } catch (error) {
      console.error('❌ Victory audio fallback failed:', error);
    }
  }

  private initializeFallbackTimeoutAudio() {
    try {
      if (this.timeoutAudio) {
        this.timeoutAudio.src = this.createTimeoutAudioDataURL();
        this.timeoutAudio.load();
        console.log('✅ Timeout audio fallback initialized');
      }
    } catch (error) {
      console.error('❌ Timeout audio fallback failed:', error);
    }
  }

  async playTenseMusic() {
    if (this.isMuted) {
      console.log('🔇 Audio is muted, skipping game music');
      return;
    }

    if (this.currentlyPlaying === 'game') {
      console.log('🎵 Game music already playing, skipping');
      return;
    }

    try {
      await this.ensureInitialized();
      
      // Stop any existing music first
      this.stopAllMusic();
      
      if (!this.gameAudio) {
        console.warn('❌ Game audio not available');
        return;
      }

      // Reset and configure audio
      this.gameAudio.currentTime = 0;
      this.gameAudio.volume = this.volume;
      this.gameAudio.muted = false;
      
      // Try to play with proper error handling
      const playPromise = this.gameAudio.play();
      
      if (playPromise !== undefined) {
        await playPromise;
        console.log('✅ Game music started successfully');
      }
    } catch (error) {
      console.error('❌ Failed to play game music:', error);
      
      // Create and play fallback beep if original fails
      try {
        await this.playFallbackBeep('tense');
      } catch (fallbackError) {
        console.error('❌ Fallback beep also failed:', fallbackError);
      }
    }
  }

  async playVictoryMusic() {
    if (this.isMuted) {
      console.log('🔇 Audio is muted, skipping victory music');
      return;
    }

    if (this.currentlyPlaying === 'victory') {
      console.log('🏆 Victory music already playing, skipping');
      return;
    }

    try {
      await this.ensureInitialized();
      
      // Stop any existing music first
      this.stopAllMusic();
      
      if (!this.victoryAudio) {
        console.warn('❌ Victory audio not available');
        return;
      }

      // Reset and configure audio
      this.victoryAudio.currentTime = 0;
      this.victoryAudio.volume = this.volume;
      this.victoryAudio.muted = false;
      
      const playPromise = this.victoryAudio.play();
      
      if (playPromise !== undefined) {
        await playPromise;
        console.log('✅ Victory music started successfully');
      }
    } catch (error) {
      console.error('❌ Failed to play victory music:', error);
      
      // Create and play fallback victory sound
      try {
        await this.playFallbackBeep('victory');
      } catch (fallbackError) {
        console.error('❌ Fallback victory sound also failed:', fallbackError);
      }
    }
  }

  async playTimeoutMusic() {
    if (this.isMuted) {
      console.log('🔇 Audio is muted, skipping timeout music');
      return;
    }

    if (this.currentlyPlaying === 'timeout') {
      console.log('⏰ Timeout music already playing, skipping');
      return;
    }

    try {
      await this.ensureInitialized();
      
      // Stop any existing music first
      this.stopAllMusic();
      
      if (!this.timeoutAudio) {
        console.warn('❌ Timeout audio not available');
        // Try fallback immediately if no timeout audio
        await this.playFallbackBeep('timeout');
        return;
      }

      // Reset and configure audio
      this.timeoutAudio.currentTime = 0;
      this.timeoutAudio.volume = this.volume * 1.2; // Slightly louder for urgency
      this.timeoutAudio.muted = false;
      
      console.log('⏰ Playing timeout music...', this.timeoutAudio.src);
      
      const playPromise = this.timeoutAudio.play();
      
      if (playPromise !== undefined) {
        await playPromise;
        console.log('✅ Timeout music started successfully');
      }
    } catch (error) {
      console.error('❌ Failed to play timeout music:', error);
      
      // Create and play fallback timeout sound
      try {
        console.log('🔄 Playing fallback timeout sound...');
        await this.playFallbackBeep('timeout');
      } catch (fallbackError) {
        console.error('❌ Fallback timeout sound also failed:', fallbackError);
      }
    }
  }

  stopTenseMusic() {
    if (this.gameAudio) {
      try {
        this.gameAudio.pause();
        this.gameAudio.currentTime = 0;
        console.log('⏹️ Game music stopped');
      } catch (error) {
        console.log('⚠️ Error stopping game music:', error);
      }
    }
  }

  stopVictoryMusic() {
    if (this.victoryAudio) {
      try {
        this.victoryAudio.pause();
        this.victoryAudio.currentTime = 0;
        console.log('⏹️ Victory music stopped');
      } catch (error) {
        console.log('⚠️ Error stopping victory music:', error);
      }
    }
  }

  stopTimeoutMusic() {
    if (this.timeoutAudio) {
      try {
        this.timeoutAudio.pause();
        this.timeoutAudio.currentTime = 0;
        console.log('⏹️ Timeout music stopped');
      } catch (error) {
        console.log('⚠️ Error stopping timeout music:', error);
      }
    }
  }

  stopAllMusic() {
    if (!this.isPlaying) {
      return;
    }
    
    console.log('🛑 Stopping all music...');
    this.stopTenseMusic();
    this.stopVictoryMusic();
    this.stopTimeoutMusic();
    this.isPlaying = false;
    this.currentlyPlaying = null;
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
    console.log(`🔇 Audio ${muted ? 'muted' : 'unmuted'}`);
    
    if (muted) {
      this.stopAllMusic();
    }
    
    // Update mute state for all audio elements
    if (this.gameAudio) {
      this.gameAudio.muted = muted;
    }
    if (this.victoryAudio) {
      this.victoryAudio.muted = muted;
    }
    if (this.timeoutAudio) {
      this.timeoutAudio.muted = muted;
    }
  }

  // Enhanced method to enable audio with user gesture
  async enableAudioWithUserGesture() {
    try {
      console.log('👆 Enabling audio with user gesture...');
      
      await this.ensureInitialized();

      // Test each audio element to unlock them
      const testAudios = [this.gameAudio, this.victoryAudio, this.timeoutAudio];
      
      for (const audio of testAudios) {
        if (audio) {
          try {
            // Temporarily mute and play to unlock
            const originalVolume = audio.volume;
            audio.volume = 0;
            audio.muted = true;
            
            const playPromise = audio.play();
            if (playPromise) {
              await playPromise;
              audio.pause();
              audio.currentTime = 0;
            }
            
            // Restore original settings
            audio.volume = originalVolume;
            audio.muted = this.isMuted;
            
          } catch (error) {
            console.warn('⚠️ Could not unlock audio element:', error);
          }
        }
      }
      
      console.log('✅ Audio context enabled with user gesture');
    } catch (error) {
      console.error('❌ Failed to enable audio with user gesture:', error);
    }
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    console.log(`🔊 Volume set to: ${Math.round(this.volume * 100)}%`);
    
    if (this.gameAudio) {
      this.gameAudio.volume = this.volume;
    }
    if (this.victoryAudio) {
      this.victoryAudio.volume = this.volume;
    }
    if (this.timeoutAudio) {
      this.timeoutAudio.volume = this.volume;
    }
  }

  // Test audio functionality
  async testAudio() {
    console.log('🧪 Testing audio functionality...');
    
    try {
      await this.enableAudioWithUserGesture();
      
      // Test a short play of each audio
      console.log('🧪 Testing game audio...');
      if (this.gameAudio) {
        this.gameAudio.volume = 0.1;
        await this.gameAudio.play();
        setTimeout(() => {
          this.gameAudio!.pause();
          this.gameAudio!.currentTime = 0;
          this.gameAudio!.volume = this.volume;
        }, 500);
      }
      
      console.log('✅ Audio test completed');
    } catch (error) {
      console.error('❌ Audio test failed:', error);
    }
  }

  // Web Audio API fallback for when HTML5 audio fails
  private async playFallbackBeep(type: 'tense' | 'victory' | 'timeout') {
    try {
      if (!this.audioContext) {
        await this.initializeAudioContext();
      }
      
      if (!this.audioContext) {
        console.log('⚠️ No audio context available for fallback');
        return;
      }
      
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      // Configure different sounds for each type
      switch (type) {
        case 'tense':
          oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(440, this.audioContext.currentTime + 1);
          gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);
          oscillator.start(this.audioContext.currentTime);
          oscillator.stop(this.audioContext.currentTime + 1);
          break;
          
        case 'victory':
          // Victory chord sequence
          const frequencies = [523, 659, 784]; // C-E-G major chord
          for (let i = 0; i < frequencies.length; i++) {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            
            osc.frequency.setValueAtTime(frequencies[i], this.audioContext.currentTime);
            gain.gain.setValueAtTime(0.05, this.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1.5);
            
            osc.start(this.audioContext.currentTime);
            osc.stop(this.audioContext.currentTime + 1.5);
          }
          break;
          
        case 'timeout':
          // Urgent beeping
          for (let i = 0; i < 3; i++) {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            
            osc.frequency.setValueAtTime(800, this.audioContext.currentTime + i * 0.3);
            gain.gain.setValueAtTime(0, this.audioContext.currentTime + i * 0.3);
            gain.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + i * 0.3 + 0.05);
            gain.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + i * 0.3 + 0.2);
            
            osc.start(this.audioContext.currentTime + i * 0.3);
            osc.stop(this.audioContext.currentTime + i * 0.3 + 0.2);
          }
          break;
      }
      
      console.log(`✅ Fallback ${type} sound played successfully`);
    } catch (error) {
      console.error(`❌ Fallback ${type} sound failed:`, error);
    }
  }

  cleanup() {
    console.log('🧹 Cleaning up audio manager...');
    this.stopAllMusic();
    
    if (this.gameAudio) {
      this.gameAudio.src = '';
      this.gameAudio = null;
    }
    
    if (this.victoryAudio) {
      this.victoryAudio.src = '';
      this.victoryAudio = null;
    }
    
    if (this.timeoutAudio) {
      this.timeoutAudio.src = '';
      this.timeoutAudio = null;
    }
    
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// Singleton instance
let gameAudioManager: GameAudioManager | null = null;

export function getGameAudioManager(): GameAudioManager {
  if (!gameAudioManager) {
    gameAudioManager = new GameAudioManager();
  }
  return gameAudioManager;
}

// Utility function to initialize audio for the whole app
export async function initializeAppAudio() {
  try {
    const manager = getGameAudioManager();
    await manager.enableAudioWithUserGesture();
    console.log('🎵 App audio initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize app audio:', error);
  }
}
