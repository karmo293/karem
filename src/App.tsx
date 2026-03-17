import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import MatrixRain from './components/MatrixRain';
import RomanticView from './components/RomanticView';
import Generator from './components/Generator';

const SurprisePage = () => {
  const [searchParams] = useSearchParams();
  const [phase, setPhase] = useState<'matrix' | 'romantic'>('matrix');
  
  const name = searchParams.get('name') || 'شخص مميز';
  const message = searchParams.get('msg') || '';
  const videoUrl = searchParams.get('vid') || undefined;
  const musicUrl = searchParams.get('aud') || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
  const images = [
    searchParams.get('i1'),
    searchParams.get('i2'),
    searchParams.get('i3'),
    searchParams.get('i4'),
    searchParams.get('i5'),
  ].filter(Boolean) as string[];
  
  const matrixColor = searchParams.get('mc') || '#ff0000';
  const matrixSet = (searchParams.get('ms') as any) || 'classic';
  const matrixMode = (searchParams.get('mm') as any) || 'static';
  const matrixFade = parseFloat(searchParams.get('mf') || '0.05');

  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase('romantic');
    }, 5000); // 5 seconds of Matrix effect

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-black">
      <AnimatePresence mode="wait">
        {phase === 'matrix' ? (
          <motion.div
            key="matrix"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="fixed inset-0 z-50"
          >
            <MatrixRain 
              text={name} 
              color={matrixColor} 
              charSet={matrixSet} 
              colorMode={matrixMode}
              fadeSpeed={matrixFade}
            />
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 3 }}
              className="fixed bottom-12 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-4"
            >
              <div className="w-1 h-12 bg-gradient-to-b from-transparent via-white/20 to-transparent rounded-full" />
              <p className="text-white/40 text-[10px] font-black tracking-[0.4em] uppercase animate-pulse text-center" dir="rtl">
                جاري تحميل عالمك الخاص...
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="romantic"
            initial={{ opacity: 0, filter: 'blur(10px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 2, ease: "easeOut" }}
          >
            <RomanticView 
              name={name} 
              message={message} 
              images={images} 
              videoUrl={videoUrl}
              musicUrl={musicUrl}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Generator />} />
        <Route path="/view" element={<SurprisePage />} />
      </Routes>
    </Router>
  );
}
