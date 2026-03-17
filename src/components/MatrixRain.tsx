import React, { useEffect, useRef } from 'react';

interface MatrixRainProps {
  color?: string;
  fontSize?: number;
  text?: string;
  charSet?: 'classic' | 'binary' | 'romantic' | 'numeric';
  colorMode?: 'static' | 'dynamic' | 'rainbow';
  speed?: number;
  fadeSpeed?: number;
}

const MatrixRain: React.FC<MatrixRainProps> = ({ 
  color = '#ff0000', 
  fontSize = 16,
  text = "",
  charSet = 'classic',
  colorMode = 'static',
  speed = 33,
  fadeSpeed = 0.05
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const columns = Math.floor(width / fontSize);
    const drops: number[] = new Array(columns).fill(1);

    const charSets = {
      classic: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&*',
      binary: '01',
      romantic: '❤♡♥💕💖💗💘💝💌',
      numeric: '0123456789'
    };

    const chars = charSets[charSet];
    let hue = 0;

    const draw = () => {
      ctx.fillStyle = `rgba(0, 0, 0, ${fadeSpeed})`;
      ctx.fillRect(0, 0, width, height);

      if (colorMode === 'rainbow') {
        ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
        hue = (hue + 1) % 360;
      } else if (colorMode === 'dynamic') {
        // Subtle variation of the base color
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.5 + Math.random() * 0.5;
      } else {
        ctx.fillStyle = color;
        ctx.globalAlpha = 1;
      }

      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
      ctx.globalAlpha = 1;
    };

    const interval = setInterval(draw, speed);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', handleResize);
    };
  }, [color, fontSize, charSet, colorMode, speed, fadeSpeed]);

  return (
    <div className="fixed inset-0 bg-black overflow-hidden z-0">
      <canvas ref={canvasRef} className="block" />
      <AnimatePresence>
        {text && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2, delay: 0.5 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none p-4"
          >
            <h1 
              className="text-5xl sm:text-7xl md:text-9xl font-black tracking-widest uppercase animate-pulse text-center break-words max-w-full"
              style={{ 
                color: colorMode === 'rainbow' ? 'white' : color,
                textShadow: colorMode === 'rainbow' ? '0 0 30px rgba(255,255,255,0.8)' : `0 0 30px ${color}`,
                fontFamily: 'Cairo, sans-serif'
              }}
            >
              {text}
            </h1>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

import { AnimatePresence, motion } from 'motion/react';

export default MatrixRain;
