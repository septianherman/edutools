import { useEffect, useState } from 'react';

interface Firework {
  id: number;
  x: number;
  y: number;
  color: string;
  delay: number;
}

export default function FireworksAnimation() {
  const [fireworks, setFireworks] = useState<Firework[]>([]);

  useEffect(() => {
    // Generate multiple fireworks with different positions and delays
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
    const newFireworks: Firework[] = [];

    for (let i = 0; i < 8; i++) {
      newFireworks.push({
        id: i,
        x: Math.random() * 80 + 10, // 10% to 90% of screen width
        y: Math.random() * 60 + 20, // 20% to 80% of screen height
        color: colors[i % colors.length],
        delay: Math.random() * 3000, // 0 to 3 seconds delay
      });
    }

    setFireworks(newFireworks);

    // Create continuous fireworks every 2 seconds
    const interval = setInterval(() => {
      const additionalFireworks: Firework[] = [];
      for (let i = 0; i < 3; i++) {
        additionalFireworks.push({
          id: Date.now() + i,
          x: Math.random() * 80 + 10,
          y: Math.random() * 60 + 20,
          color: colors[Math.floor(Math.random() * colors.length)],
          delay: Math.random() * 1000,
        });
      }
      setFireworks(prev => [...prev, ...additionalFireworks]);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {fireworks.map((firework) => (
        <div
          key={firework.id}
          className="absolute firework"
          style={{
            left: `${firework.x}%`,
            top: `${firework.y}%`,
            animationDelay: `${firework.delay}ms`,
          }}
        >
          {/* Central burst */}
          <div
            className="firework-center"
            style={{ backgroundColor: firework.color }}
          />
          
          {/* Particles radiating outward */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="firework-particle"
              style={{
                backgroundColor: firework.color,
                transform: `rotate(${i * 30}deg)`,
                animationDelay: `${firework.delay}ms`,
              }}
            />
          ))}
          
          {/* Sparkles */}
          {[...Array(8)].map((_, i) => (
            <div
              key={`sparkle-${i}`}
              className="firework-sparkle"
              style={{
                backgroundColor: firework.color,
                transform: `rotate(${i * 45 + 22.5}deg)`,
                animationDelay: `${firework.delay + 200}ms`,
              }}
            />
          ))}
        </div>
      ))}
      
      {/* Confetti falling */}
      {[...Array(50)].map((_, i) => (
        <div
          key={`confetti-${i}`}
          className="confetti"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3000}ms`,
            backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'][Math.floor(Math.random() * 5)],
          }}
        />
      ))}
      
      <style>{`
        .firework {
          position: relative;
          width: 4px;
          height: 4px;
        }
        
        .firework-center {
          position: absolute;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          animation: firework-center 2s ease-out infinite;
        }
        
        .firework-particle {
          position: absolute;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          transform-origin: 0 0;
          animation: firework-particle 2s ease-out infinite;
        }
        
        .firework-sparkle {
          position: absolute;
          width: 2px;
          height: 2px;
          border-radius: 50%;
          transform-origin: 0 0;
          animation: firework-sparkle 2s ease-out infinite;
        }
        
        .confetti {
          position: absolute;
          width: 8px;
          height: 8px;
          animation: confetti-fall 3s linear infinite;
        }
        
        @keyframes firework-center {
          0% {
            transform: scale(0);
            opacity: 1;
          }
          10% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(0);
            opacity: 0;
          }
        }
        
        @keyframes firework-particle {
          0% {
            transform: translateX(0) scale(0);
            opacity: 1;
          }
          10% {
            transform: translateX(0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateX(50px) scale(0);
            opacity: 0;
          }
        }
        
        @keyframes firework-sparkle {
          0% {
            transform: translateX(0) scale(0);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          50% {
            transform: translateX(30px) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateX(60px) scale(0);
            opacity: 0;
          }
        }
        
        @keyframes confetti-fall {
          0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
