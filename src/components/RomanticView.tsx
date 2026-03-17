import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Share2, Copy, Check, Sparkles, Video, Play, Volume2, Music, Pause } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RomanticViewProps {
  name: string;
  message: string;
  images: string[];
  videoUrl?: string;
  musicUrl?: string;
}

const RomanticView: React.FC<RomanticViewProps> = ({ name, message, images, videoUrl, musicUrl }) => {
  const [step, setStep] = useState<'book' | 'heart' | 'video' | 'final'>('book');
  const [currentPage, setCurrentPage] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  // Generate 30 images for the heart (user images + fallbacks)
  const heartImages = Array(30).fill(0).map((_, i) => {
    if (displayImages[i % displayImages.length]) return displayImages[i % displayImages.length];
    return `https://picsum.photos/seed/heart_love_${i}/400/400`;
  });

  // Default romantic images if user doesn't provide enough
  const defaultLoveImages = [
    'https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=500&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516589174184-c685266e430c?q=80&w=500&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1474552226712-ac0f0961a954?q=80&w=500&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=500&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=500&auto=format&fit=crop'
  ];

  const displayImages = images.length > 0 ? images : defaultLoveImages;

  // Romantic quotes and memories for the book
  const romanticContent = [
    { type: 'quote', content: "كل لحظة معك هي حكاية حب لا تنتهي...", bg: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=400&auto=format&fit=crop' },
    { type: 'quote', content: "في عينيك أرى وطني وأماني الذي بحثت عنه طويلاً.", bg: 'https://images.unsplash.com/photo-1516589174184-c685266e430c?q=80&w=400&auto=format&fit=crop' },
    { type: 'quote', content: "أنت الصدفة الأجمل التي غيرت مجرى حياتي للأبد.", bg: 'https://images.unsplash.com/photo-1474552226712-ac0f0961a954?q=80&w=400&auto=format&fit=crop' },
    { type: 'quote', content: "وجودك بجانبي يجعل العالم مكاناً أكثر دفئاً وجمالاً.", bg: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=400&auto=format&fit=crop' },
    { type: 'quote', content: "أحبك اليوم، غداً، وإلى الأبد.. بلا حدود ولا قيود.", bg: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=400&auto=format&fit=crop' },
    { type: 'quote', content: "أنت لست مجرد شخص في حياتي، أنت كل حياتي.", bg: 'https://images.unsplash.com/photo-1511275539165-cc46b1ee89bf?q=80&w=400&auto=format&fit=crop' },
    { type: 'quote', content: "كل نبضة في قلبي تنطق باسمك، وكل فكر في عقلي يتجه إليك.", bg: 'https://images.unsplash.com/photo-1516589174184-c685266e430c?q=80&w=400&auto=format&fit=crop' }
  ];

  // Combine images and quotes into pages
  const bookPages = [
    { type: 'cover', content: 'كتاب ذكرياتنا' },
    ...displayImages.map((img, i) => ({ type: 'image', content: img, index: i })),
    ...romanticContent.map((item, i) => ({ ...item, index: i })),
    { type: 'outro', content: 'والقادم أجمل بكثير بجانبك...' }
  ].sort((a, b) => {
    if (a.type === 'cover') return -1;
    if (b.type === 'cover') return 1;
    if (a.type === 'outro') return 1;
    if (b.type === 'outro') return -1;
    // Interleave images and quotes
    return 0.5 - Math.random();
  });

  useEffect(() => {
    if (step === 'heart') {
      const timer = setTimeout(() => {
        if (videoUrl) setStep('video');
        else {
          setStep('final');
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#ff0000', '#ff69b4', '#ffffff']
          });
        }
      }, 8000);
      return () => clearTimeout(timer);
    }
    if (step === 'video') {
      const timer = setTimeout(() => {
        setStep('final');
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ff0000', '#ff69b4', '#ffffff']
        });
      }, 12000);
      return () => clearTimeout(timer);
    }
  }, [step, videoUrl]);

  const handleSwipe = (direction: 'left' | 'right') => {
    if (!isMusicPlaying && musicUrl) {
      setIsMusicPlaying(true);
      const audio = document.getElementById('bg-music') as HTMLAudioElement;
      if (audio) audio.play();
    }

    if (direction === 'left') {
      if (currentPage < bookPages.length - 1) {
        setCurrentPage(prev => prev + 1);
      } else {
        setStep('heart');
      }
    } else if (direction === 'right') {
      if (currentPage > 0) {
        setCurrentPage(prev => prev - 1);
      }
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate 30 heart coordinates using parametric equation
  const generateHeartPoints = (count: number, scale: number = 18) => {
    const points = [];
    for (let i = 0; i < count; i++) {
      const t = (i / count) * 2 * Math.PI;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      points.push({ x: x * scale, y: y * scale });
    }
    return points;
  };

  const heartCoords = generateHeartPoints(30);

  return (
    <div className="min-h-screen bg-[#020617] relative flex flex-col items-center justify-center overflow-hidden font-sans selection:bg-red-900/30" dir="rtl">
      {/* Starry Sky Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Deep Space Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#1e1b4b_0%,#020617_100%)] opacity-70" />
        
        {/* Stars */}
        {[...Array(100)].map((_, i) => (
          <motion.div
            key={`star-${i}`}
            initial={{ opacity: Math.random(), scale: Math.random() }}
            animate={{ 
              opacity: [0.2, 1, 0.2],
              scale: [1, 1.2, 1]
            }}
            transition={{ 
              duration: 2 + Math.random() * 3, 
              repeat: Infinity,
              delay: Math.random() * 5
            }}
            className="absolute bg-white rounded-full"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 3}px`,
              height: `${Math.random() * 3}px`,
              boxShadow: '0 0 10px rgba(255,255,255,0.8)'
            }}
          />
        ))}

        {/* Nebula Effects */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -left-20 w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-40 -right-40 w-[1000px] h-[1000px] bg-purple-500/10 rounded-full blur-[150px]" 
        />
      </div>
      <AnimatePresence mode="wait">
        {/* Step 1: Integrated Book Experience (Swipeable) */}
        {step === 'book' && (
          <motion.div 
            key="book-step"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="flex flex-col items-center gap-12"
          >
            <div className="relative w-[340px] h-[480px] perspective-2000 group">
              {/* Book Back Cover Shadow */}
              <div className="absolute inset-0 bg-red-950 rounded-r-2xl translate-x-3 translate-y-3 -z-10 opacity-40 blur-md" />
              
              {/* Realistic Book Spine */}
              <div className="absolute left-0 top-0 bottom-0 w-8 bg-[#4A0000] z-50 rounded-l-md shadow-[inset_-5px_0_10px_rgba(0,0,0,0.5)] flex flex-col items-center py-8 gap-4">
                <div className="w-0.5 h-full bg-white/10 rounded-full" />
                <div className="w-4 h-4 rounded-full border-2 border-white/20" />
                <div className="w-0.5 h-full bg-white/10 rounded-full" />
              </div>

              {bookPages.map((page, idx) => (
                <motion.div
                  key={idx}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50) handleSwipe('left');
                    if (info.offset.x > 50) handleSwipe('right');
                  }}
                  initial={{ rotateY: 0, opacity: 0 }}
                  animate={{ 
                    rotateY: idx < currentPage ? -180 : 0,
                    opacity: idx === currentPage || idx === currentPage - 1 ? 1 : 0,
                    zIndex: bookPages.length - idx,
                    x: idx < currentPage ? -20 : 0
                  }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className={`absolute inset-0 shadow-2xl rounded-r-2xl overflow-hidden border-y-[6px] border-r-[6px] origin-left preserve-3d cursor-grab active:cursor-grabbing ${
                    page.type === 'cover' ? 'bg-[#8B0000] border-stone-900/20' : 'bg-[#fdfcf0] border-stone-200/50'
                  }`}
                >
                  <div className="w-full h-full flex flex-col items-center justify-center text-center relative">
                    {page.type === 'cover' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
                        <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/leather.png')] pointer-events-none" />
                        <div className="text-white space-y-8 z-10">
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 3 }}
                          >
                            <Heart className="w-24 h-24 fill-white mx-auto drop-shadow-glow" />
                          </motion.div>
                          <h2 className="text-4xl font-serif font-black tracking-widest">{page.content}</h2>
                          <div className="w-16 h-1 bg-white/40 mx-auto rounded-full" />
                          <p className="text-sm font-bold tracking-widest opacity-80 uppercase animate-pulse">اسحب لليسار للبدء</p>
                        </div>
                      </div>
                    )}

                    {page.type === 'image' && (
                      <div className="w-full h-full p-8 flex flex-col">
                        <div className="flex-1 rounded-xl overflow-hidden border-[10px] border-white shadow-lg relative">
                          <img src={page.content} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.1)] pointer-events-none" />
                        </div>
                        <div className="mt-6 flex items-center justify-center gap-3">
                          <Heart className="w-4 h-4 text-red-200 fill-red-200" />
                          <span className="text-stone-400 font-serif italic text-lg font-bold">ذكرى غالية</span>
                          <Heart className="w-4 h-4 text-red-200 fill-red-200" />
                        </div>
                      </div>
                    )}

                    {page.type === 'quote' && (
                      <div className="w-full h-full relative flex flex-col items-center justify-center text-center">
                        {/* Romantic Background Image for Quote - Increased visibility */}
                        <div className="absolute inset-0 opacity-40">
                          <img 
                            src={(page as any).bg} 
                            alt="" 
                            className="w-full h-full object-cover" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-white/30 to-white/60" />
                        </div>
                        
                        <div className="relative z-10 p-10 space-y-6">
                          <motion.div
                            animate={{ 
                              scale: [1, 1.2, 1],
                              rotate: [0, 10, -10, 0]
                            }}
                            transition={{ repeat: Infinity, duration: 4 }}
                          >
                            <Heart className="w-16 h-16 text-red-500 fill-red-500 mx-auto drop-shadow-lg" />
                          </motion.div>
                          
                          <div className="space-y-4">
                            <p className="text-2xl font-serif font-black text-stone-900 leading-relaxed italic drop-shadow-sm">
                              "{page.content}"
                            </p>
                            <div className="w-20 h-1 bg-gradient-to-r from-transparent via-red-400 to-transparent mx-auto rounded-full" />
                          </div>

                          <div className="flex justify-center gap-2">
                            <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                            <Sparkles className="w-5 h-5 text-red-400 animate-pulse delay-300" />
                            <Sparkles className="w-5 h-5 text-amber-500 animate-pulse delay-700" />
                          </div>
                        </div>

                        {/* Floating mini hearts on the page */}
                        <div className="absolute inset-0 pointer-events-none overflow-hidden">
                          {[...Array(6)].map((_, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, scale: 0 }}
                              animate={{ 
                                opacity: [0, 0.5, 0],
                                scale: [0.5, 1, 0.5],
                                y: [-20, -100],
                                x: (i - 3) * 30
                              }}
                              transition={{ 
                                duration: 3 + Math.random() * 2, 
                                repeat: Infinity,
                                delay: i * 0.5
                              }}
                              className="absolute bottom-10 left-1/2"
                            >
                              <Heart className="text-red-400/40 fill-red-400/40" size={16 + i * 4} />
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}

                    {page.type === 'outro' && (
                      <div className="p-10 space-y-8">
                        <div className="relative">
                          <Heart className="w-24 h-24 text-red-500 fill-red-500 mx-auto" />
                          <motion.div
                            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="absolute inset-0 bg-red-500 rounded-full blur-2xl -z-10"
                          />
                        </div>
                        <h3 className="text-3xl font-serif font-black text-stone-800">{page.content}</h3>
                        <p className="text-red-500 font-bold animate-bounce">اسحب لآخر مرة لرؤية المفاجأة...</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Back of the page */}
                  <div 
                    className="absolute inset-0 bg-[#e5e4d7] flex items-center justify-center"
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                  >
                    <div className="opacity-10">
                      <Heart size={100} className="text-stone-900" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <motion.div
                animate={{ x: [-5, 5, -5] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="flex items-center gap-3 text-red-500 font-black bg-white/80 backdrop-blur-sm px-8 py-3 rounded-full shadow-xl border border-red-50"
              >
                <Share2 className="w-5 h-5 text-red-500 rotate-180" />
                <span>اسحب لليسار لتقليب الصفحات</span>
              </motion.div>
              <div className="flex gap-1.5 max-w-[240px] flex-wrap justify-center">
                {bookPages.map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${i <= currentPage ? 'bg-red-500 w-4' : 'bg-stone-200'}`} 
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Step 3: Heart Formation (30 Images) */}
        {step === 'heart' && (
          <div className="relative w-full h-screen flex items-center justify-center">
            {heartImages.map((img, idx) => (
              <motion.div
                key={idx}
                initial={{ 
                  x: (Math.random() - 0.5) * 800, 
                  y: (Math.random() - 0.5) * 800,
                  scale: 0.1,
                  rotate: Math.random() * 1080,
                  opacity: 0
                }}
                animate={{ 
                  x: heartCoords[idx].x, 
                  y: heartCoords[idx].y,
                  scale: 1,
                  rotate: 0,
                  opacity: 1
                }}
                transition={{ 
                  duration: 3, 
                  ease: [0.34, 1.56, 0.64, 1], 
                  delay: idx * 0.08 
                }}
                className="absolute w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden shadow-2xl border-4 border-white z-20 hover:z-50 hover:scale-110 transition-transform"
              >
                <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-red-500/20 to-transparent opacity-0 hover:opacity-100 transition-opacity" />
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 2.5 }}
              transition={{ delay: 2.5, duration: 2, ease: "easeOut" }}
              className="absolute z-10"
            >
              <Heart className="w-64 h-64 text-red-500/20 fill-red-500/20 blur-md" />
            </motion.div>
          </div>
        )}

        {/* Step 3.5: Video Memory */}
        {step === 'video' && videoUrl && (
          <motion.div
            key="video-memory"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="relative w-full max-w-4xl aspect-video rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border-[12px] border-white"
          >
            <video 
              src={videoUrl} 
              autoPlay 
              muted={!isPlaying}
              loop
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            
            <div className="absolute bottom-8 left-8 right-8 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30">
                  <Video className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-white font-black text-xl tracking-wide">ذكرى سحرية</p>
                  <p className="text-white/60 text-sm font-bold">تم توليدها خصيصاً لك</p>
                </div>
              </div>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-4 bg-white rounded-2xl text-stone-900 hover:scale-110 transition-transform shadow-xl"
              >
                {isPlaying ? <Volume2 size={24} /> : <Play size={24} />}
              </button>
            </div>
            
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 12, ease: "linear" }}
              className="absolute bottom-0 left-0 h-1.5 bg-red-500"
            />
          </motion.div>
        )}

        {/* Step 4: Final Message */}
        {step === 'final' && (
          <motion.div
            key="final-message"
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="max-w-2xl w-full text-center px-8 space-y-12 relative z-10"
          >
            <motion.div
              animate={{ 
                scale: [1, 1.15, 1],
                filter: ["drop-shadow(0 0 0px rgba(239,68,68,0))", "drop-shadow(0 0 20px rgba(239,68,68,0.4))", "drop-shadow(0 0 0px rgba(239,68,68,0))"]
              }}
              transition={{ repeat: Infinity, duration: 2.5 }}
            >
              <Heart className="w-24 h-24 text-red-500 fill-red-500 mx-auto" />
            </motion.div>

            <div className="space-y-6">
              <h1 className="text-5xl md:text-7xl font-serif font-black text-white tracking-tight drop-shadow-lg">
                إلى {name} الغالي
              </h1>
              <div className="h-1.5 w-32 bg-gradient-to-r from-transparent via-red-500 to-transparent mx-auto rounded-full" />
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 1 }}
              className="bg-white/10 backdrop-blur-xl p-10 md:p-16 rounded-[3rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] border border-white/20 relative"
            >
              <Sparkles className="absolute -top-6 -right-6 w-14 h-14 text-amber-400 animate-pulse" />
              <Sparkles className="absolute -bottom-6 -left-6 w-10 h-10 text-red-300 animate-pulse delay-700" />
              
              <p className="text-2xl md:text-3xl text-white leading-[1.8] font-bold whitespace-pre-wrap font-serif">
                {message || "أنت أجمل ما حدث لي في هذا العالم. كل لحظة معك هي عيد، وكل نظرة منك هي حياة جديدة."}
              </p>
              
              <div className="mt-10 pt-10 border-t border-white/10">
                <p className="text-2xl text-red-400 font-serif italic font-black tracking-widest">
                  ~ أحبك دائماً وأبداً ~
                </p>
              </div>
            </motion.div>

            <div className="flex flex-col items-center gap-6 pt-8">
              <button
                onClick={handleShare}
                className="group relative flex items-center gap-3 px-12 py-5 bg-white text-stone-900 rounded-2xl font-black text-lg hover:bg-stone-100 transition-all shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] active:scale-95"
              >
                {copied ? <Check className="w-5 h-5 text-green-600" /> : <Share2 className="w-5 h-5" />}
                {copied ? "تم نسخ الرابط السحري!" : "شارك هذه اللحظة"}
                <div className="absolute inset-0 rounded-2xl bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <p className="text-stone-400 text-sm font-bold tracking-[0.2em] uppercase">صُنع بكل حب وشغف</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Music Player */}
      {musicUrl && (
        <>
          <audio
            id="bg-music"
            src={musicUrl}
            loop
            autoPlay
          />
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => {
              const audio = document.getElementById('bg-music') as HTMLAudioElement;
              if (isMusicPlaying) {
                audio.pause();
              } else {
                audio.play();
              }
              setIsMusicPlaying(!isMusicPlaying);
            }}
            className="fixed top-8 right-8 z-[60] p-4 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 text-stone-900 hover:scale-110 transition-transform flex items-center gap-3 group"
          >
            <div className={`p-2 rounded-lg ${isMusicPlaying ? 'bg-red-500 text-white' : 'bg-stone-100 text-stone-400'}`}>
              {isMusicPlaying ? <Music className="w-4 h-4 animate-bounce" /> : <Pause className="w-4 h-4" />}
            </div>
            <span className="text-xs font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
              {isMusicPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'}
            </span>
          </motion.button>
        </>
      )}

      {/* Enhanced Floating Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[-1]">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * 100 + "%", 
              y: "120%",
              opacity: 0,
              scale: 0.5 + Math.random()
            }}
            animate={{ 
              y: "-20%",
              opacity: [0, 0.6, 0],
              x: (Math.random() * 100) + (Math.random() - 0.5) * 15 + "%",
              rotate: [0, 180, 360]
            }}
            transition={{ 
              duration: 12 + Math.random() * 15, 
              repeat: Infinity,
              delay: Math.random() * 15,
              ease: "linear"
            }}
            className="absolute"
          >
            <Heart 
              className={i % 2 === 0 ? "text-red-100 fill-red-100" : "text-pink-50 fill-pink-50"} 
              size={10 + Math.random() * 40} 
            />
          </motion.div>
        ))}
        
        {/* Magic Dust Particles */}
        {[...Array(40)].map((_, i) => (
          <motion.div
            key={`dust-${i}`}
            initial={{ 
              x: Math.random() * 100 + "%", 
              y: Math.random() * 100 + "%",
              opacity: 0 
            }}
            animate={{ 
              opacity: [0, 0.8, 0],
              scale: [0, 1, 0]
            }}
            transition={{ 
              duration: 3 + Math.random() * 5, 
              repeat: Infinity,
              delay: Math.random() * 10
            }}
            className="absolute w-1 h-1 bg-amber-200 rounded-full blur-[1px]"
          />
        ))}
      </div>
    </div>
  );
};

export default RomanticView;
