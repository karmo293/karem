import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Send, Image as ImageIcon, Sparkles, Settings2, Wand2, Loader2, Check, Copy, Video, PenTool, Stars, Music, Volume2, Upload } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const Generator: React.FC = () => {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [images, setImages] = useState(['', '', '', '', '']);
  const [videoUrl, setVideoUrl] = useState('');
  const [musicUrl, setMusicUrl] = useState('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
  const [matrixColor, setMatrixColor] = useState('#ff0000');
  const [matrixSet, setMatrixSet] = useState('classic');
  const [matrixMode, setMatrixMode] = useState('static');
  const [matrixFade, setMatrixFade] = useState(0.05);
  const [generatedUrl, setGeneratedUrl] = useState('');
  
  const [isGeneratingImage, setIsGeneratingImage] = useState<number | null>(null);
  const [imagePrompt, setImagePrompt] = useState('');
  const [showImageGen, setShowImageGen] = useState(false);

  const [isGeneratingMessage, setIsGeneratingMessage] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [videoPrompt, setVideoPrompt] = useState('');
  const [showVideoGen, setShowVideoGen] = useState(false);

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...images];
    newImages[index] = value;
    setImages(newImages);
  };

  const generateMessage = async () => {
    if (!name) {
      alert('يرجى إدخال اسم الشخص أولاً ليتمكن الذكاء الاصطناعي من كتابة رسالة مخصصة.');
      return;
    }
    setIsGeneratingMessage(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Write a very romantic, poetic, and touching message in Arabic for someone named ${name}. The message should be about 3-4 sentences long and feel deeply personal and sincere.`,
      });
      setMessage(response.text || '');
    } catch (error) {
      console.error('Error generating message:', error);
    } finally {
      setIsGeneratingMessage(false);
    }
  };

  const generateImage = async (index: number) => {
    if (!imagePrompt) return;
    setIsGeneratingImage(index);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [{ text: `A high-quality, romantic, artistic image of ${imagePrompt}. Dreamy lighting, cinematic composition.` }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: "1K"
          },
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          handleImageChange(index, `data:image/png;base64,${base64Data}`);
          break;
        }
      }
    } catch (error) {
      console.error('Error generating image:', error);
      alert('حدث خطأ أثناء توليد الصورة. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsGeneratingImage(null);
      setImagePrompt('');
      setShowImageGen(false);
    }
  };

  const generateVideo = async () => {
    if (!videoPrompt) return;
    setIsGeneratingVideo(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `A cinematic, romantic video of ${videoPrompt}. Dreamy atmosphere, soft lighting, high quality.`,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY! },
        });
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
      }
    } catch (error) {
      console.error('Error generating video:', error);
      alert('حدث خطأ أثناء توليد الفيديو. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsGeneratingVideo(false);
      setVideoPrompt('');
      setShowVideoGen(false);
    }
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (name) params.set('name', name);
    if (message) params.set('msg', message);
    if (videoUrl) params.set('vid', videoUrl);
    if (musicUrl) params.set('aud', musicUrl);
    
    images.forEach((img, idx) => {
      if (img) params.set(`i${idx + 1}`, img);
    });

    if (matrixColor !== '#ff0000') params.set('mc', matrixColor);
    if (matrixSet !== 'classic') params.set('ms', matrixSet);
    if (matrixMode !== 'static') params.set('mm', matrixMode);
    if (matrixFade !== 0.05) params.set('mf', matrixFade.toString());
    
    const url = `${window.location.origin}/view?${params.toString()}`;
    setGeneratedUrl(url);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedUrl);
    alert('تم نسخ الرابط بنجاح!');
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 font-sans selection:bg-red-900/30 relative overflow-hidden" dir="rtl">
      {/* Starry Sky Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Deep Space Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#1e1b4b_0%,#020617_100%)] opacity-70" />
        
        {/* Stars */}
        {[...Array(80)].map((_, i) => (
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
              width: `${Math.random() * 2}px`,
              height: `${Math.random() * 2}px`,
              boxShadow: '0 0 8px rgba(255,255,255,0.8)'
            }}
          />
        ))}

        {/* Nebula Effects */}
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.05, 0.1, 0.05],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -right-20 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[100px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.1, 1, 1.1],
            opacity: [0.05, 0.08, 0.05],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-40 -left-40 w-[800px] h-[800px] bg-purple-500/10 rounded-full blur-[120px]" 
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full bg-white/5 backdrop-blur-2xl rounded-[3rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] p-8 md:p-16 border border-white/10 relative overflow-hidden z-10"
      >
        {/* Inner Decorative Elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <header className="flex flex-col items-center text-center mb-16">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="p-5 bg-red-50 rounded-[2rem] mb-8 shadow-inner"
            >
              <Heart className="w-12 h-12 text-red-500 fill-red-500" />
            </motion.div>
            <h1 className="text-5xl md:text-6xl font-serif font-black text-white mb-4 tracking-tight">استوديو اللحظات السحرية</h1>
            <p className="text-stone-400 text-xl max-w-lg leading-relaxed">استخدم قوة الذكاء الاصطناعي لصنع تجربة عاطفية لا تُنسى لمن تحب</p>
          </header>

          <form onSubmit={handleGenerate} className="space-y-12">
            {/* Basic Info Section */}
            <section className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-xs font-black text-stone-500 uppercase tracking-[0.3em] flex items-center gap-2">
                    <Stars className="w-4 h-4 text-amber-400" />
                    اسم الشخص المميز
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="من هو بطل هذه القصة؟"
                    className="w-full px-8 py-5 rounded-2xl bg-white/5 border border-white/10 focus:ring-4 focus:ring-red-500/20 focus:bg-white/10 outline-none transition-all text-right text-xl font-bold placeholder:text-stone-600 text-white"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-black text-stone-500 uppercase tracking-[0.3em]">رسالتك القلبية</label>
                    <button
                      type="button"
                      onClick={generateMessage}
                      disabled={isGeneratingMessage}
                      className="text-[10px] font-black text-red-400 flex items-center gap-1 hover:text-red-300 transition-colors bg-red-500/10 px-3 py-1.5 rounded-full"
                    >
                      {isGeneratingMessage ? <Loader2 className="w-3 h-3 animate-spin" /> : <PenTool className="w-3 h-3" />}
                      ساعدني في الكتابة
                    </button>
                  </div>
                  <textarea
                    placeholder="كلمات تلمس الروح..."
                    className="w-full px-8 py-5 rounded-2xl bg-white/5 border border-white/10 focus:ring-4 focus:ring-red-500/20 focus:bg-white/10 outline-none transition-all text-right text-lg font-medium h-32 resize-none placeholder:text-stone-600 text-white"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
              </div>
            </section>

            {/* Multimedia Section */}
            <section className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <label className="text-xs font-black text-stone-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  ألبوم الذكريات والفيديو
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const loveImages = [
                      'https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=500&auto=format&fit=crop',
                      'https://images.unsplash.com/photo-1516589174184-c685266e430c?q=80&w=500&auto=format&fit=crop',
                      'https://images.unsplash.com/photo-1474552226712-ac0f0961a954?q=80&w=500&auto=format&fit=crop',
                      'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=500&auto=format&fit=crop',
                      'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=500&auto=format&fit=crop'
                    ];
                    setImages(loveImages);
                  }}
                  className="text-[10px] font-black text-pink-400 flex items-center gap-1 hover:text-pink-300 transition-colors bg-pink-500/10 px-3 py-1.5 rounded-full"
                >
                  <Heart className="w-3 h-3" />
                  اقترح صور حب
                </button>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                {images.map((img, idx) => (
                  <div key={idx} className="relative group aspect-square">
                    <div className="w-full h-full rounded-3xl bg-white/5 border-2 border-dashed border-white/10 overflow-hidden flex flex-col items-center justify-center transition-all group-hover:border-red-500/50 group-hover:bg-red-500/5">
                      {img ? (
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <ImageIcon className="w-6 h-6 text-stone-600" />
                          <span className="text-[10px] text-stone-500 font-bold">صورة {idx + 1}</span>
                        </div>
                      )}
                      
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-3 backdrop-blur-[2px]">
                        <button
                          type="button"
                          onClick={() => {
                            const url = prompt('أدخل رابط الصورة:');
                            if (url) handleImageChange(idx, url);
                          }}
                          className="p-3 bg-white rounded-2xl text-stone-900 hover:scale-110 transition-transform shadow-xl"
                        >
                          <ImageIcon size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsGeneratingImage(idx);
                            setShowImageGen(true);
                          }}
                          className="p-3 bg-red-500 rounded-2xl text-white hover:scale-110 transition-transform shadow-xl"
                        >
                          <Wand2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Video Generation Slot */}
                <div className="relative group aspect-square">
                  <div className={`w-full h-full rounded-3xl border-2 border-dashed overflow-hidden flex flex-col items-center justify-center transition-all ${videoUrl ? 'bg-stone-900 border-stone-800' : 'bg-white/5 border-white/10 group-hover:border-amber-500/50 group-hover:bg-amber-500/5'}`}>
                    {videoUrl ? (
                      <video src={videoUrl} className="w-full h-full object-cover opacity-60" />
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Video className="w-6 h-6 text-stone-600" />
                        <span className="text-[10px] text-stone-500 font-bold">فيديو سحري</span>
                      </div>
                    )}
                    
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-3 backdrop-blur-[2px]">
                      <button
                        type="button"
                        onClick={() => setShowVideoGen(true)}
                        className="p-4 bg-amber-500 rounded-2xl text-white hover:scale-110 transition-transform shadow-xl flex items-center gap-2 font-black text-xs"
                      >
                        <Video size={18} />
                        {videoUrl ? 'تغيير الفيديو' : 'توليد فيديو'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Music Selection Section */}
            <section className="space-y-6">
              <div className="flex justify-between items-end mb-4">
                <label className="text-xs font-black text-stone-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Music className="w-4 h-4" />
                  الموسيقى التصويرية
                </label>
                <span className="text-[10px] text-stone-500 font-bold">اختر لحناً يلامس المشاعر</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-8 bg-white/5 rounded-[2rem] border border-white/10 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-white/10 rounded-xl shadow-sm">
                        <Upload className="w-5 h-5 text-stone-400" />
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-white">رفع ملف موسيقى</p>
                        <p className="text-[10px] text-stone-500 font-bold">MP3, WAV (بحد أقصى 5MB)</p>
                      </div>
                    </div>
                    <input
                      type="file"
                      id="music-upload"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (file.size > 5 * 1024 * 1024) {
                            alert('حجم الملف كبير جداً. يرجى اختيار ملف أقل من 5 ميجابايت.');
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            setMusicUrl(event.target?.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <label
                      htmlFor="music-upload"
                      className="px-6 py-3 bg-white/10 border border-white/10 rounded-xl text-xs font-black text-white hover:bg-white/20 transition-colors cursor-pointer shadow-sm"
                    >
                      اختر ملفاً
                    </label>
                  </div>
                  {musicUrl && (
                    <div className="flex items-center justify-between p-4 bg-red-500/10 rounded-2xl border border-red-500/20 animate-pulse">
                      <div className="flex items-center gap-3">
                        <Volume2 className="w-4 h-4 text-red-400" />
                        <span className="text-[10px] font-black text-red-400 uppercase tracking-wider">تم اختيار الموسيقى بنجاح</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => setMusicUrl('')}
                        className="text-[10px] font-black text-stone-500 hover:text-red-400 transition-colors"
                      >
                        إلغاء
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-8 bg-white/5 rounded-[2rem] border border-white/10 flex flex-col gap-4">
                  <p className="text-[10px] font-black text-stone-500 uppercase tracking-widest">ألحان مقترحة</p>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { name: 'بيانو رومانسي حالم', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
                      { name: 'كمان العشاق الدافئ', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
                      { name: 'جيتار كلاسيكي ناعم', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
                      { name: 'سيمفونية الحب الهادئة', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
                    ].map((track, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setMusicUrl(track.url)}
                        className={`px-5 py-3 rounded-xl text-[10px] font-black transition-all border ${musicUrl === track.url ? 'bg-red-500 text-white border-red-500 shadow-lg' : 'bg-white/10 text-stone-400 border-white/10 hover:border-red-500/50'}`}
                      >
                        {track.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Matrix Settings Section */}
            <section className="p-10 bg-white/5 rounded-[3rem] border border-white/10 space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-stone-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Settings2 className="w-4 h-4" />
                  تخصيص مقدمة الهكر (Matrix)
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-stone-500 uppercase">اللون الرئيسي</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="color" 
                      className="w-14 h-14 rounded-2xl cursor-pointer border-4 border-white/10 shadow-md bg-transparent"
                      value={matrixColor}
                      onChange={(e) => setMatrixColor(e.target.value)}
                    />
                    <span className="text-sm font-mono text-stone-400 font-bold uppercase">{matrixColor}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-stone-500 uppercase">نمط الرموز</label>
                  <select 
                    className="w-full h-14 px-6 rounded-2xl bg-white/10 border border-white/10 shadow-sm text-sm font-bold outline-none focus:ring-4 focus:ring-red-500/20 text-white"
                    value={matrixSet}
                    onChange={(e) => setMatrixSet(e.target.value)}
                  >
                    <option value="classic" className="bg-stone-900">كلاسيكي</option>
                    <option value="binary" className="bg-stone-900">ثنائي (01)</option>
                    <option value="romantic" className="bg-stone-900">رومانسي (قلوب)</option>
                    <option value="numeric" className="bg-stone-900">أرقام</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-stone-500 uppercase">وضع الألوان</label>
                  <select 
                    className="w-full h-14 px-6 rounded-2xl bg-white/10 border border-white/10 shadow-sm text-sm font-bold outline-none focus:ring-4 focus:ring-red-500/20 text-white"
                    value={matrixMode}
                    onChange={(e) => setMatrixMode(e.target.value)}
                  >
                    <option value="static" className="bg-stone-900">ثابت</option>
                    <option value="dynamic" className="bg-stone-900">ديناميكي</option>
                    <option value="rainbow" className="bg-stone-900">قوس قزح</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-stone-500 uppercase">طول ذيل الرموز (تلاشي)</label>
                  <span className="text-sm font-mono text-red-400 font-black">{matrixFade}</span>
                </div>
                <input 
                  type="range" 
                  min="0.01" 
                  max="0.3" 
                  step="0.01"
                  className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-red-500"
                  value={matrixFade}
                  onChange={(e) => setMatrixFade(parseFloat(e.target.value))}
                />
              </div>
            </section>

            <button
              type="submit"
              className="w-full py-8 bg-white text-stone-900 rounded-[2rem] font-black text-xl hover:bg-stone-100 transition-all shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] flex items-center justify-center gap-4 group active:scale-[0.98]"
            >
              إنشاء المفاجأة السحرية
              <Send className="w-6 h-6 group-hover:-translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
          </form>

          <AnimatePresence>
            {generatedUrl && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-16 p-10 bg-red-500/10 rounded-[3rem] border border-red-500/20 space-y-8 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-2 bg-red-500/50" />
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-black text-white">تم إنشاء رابط السحر الخاص بك!</p>
                  <Heart className="w-8 h-8 text-red-500 fill-red-500 animate-bounce" />
                </div>
                
                <div className="flex gap-4">
                  <div className="flex-1 px-8 py-5 bg-white/10 border border-white/10 rounded-2xl text-sm text-white overflow-hidden text-ellipsis text-left font-mono" dir="ltr">
                    {generatedUrl}
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className="px-8 py-5 bg-white text-stone-900 rounded-2xl font-black hover:bg-stone-100 transition-colors flex items-center gap-3 shadow-sm"
                  >
                    <Copy size={20} />
                    نسخ
                  </button>
                </div>
                
                <a 
                  href={generatedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center py-6 bg-red-500 text-white rounded-2xl font-black text-lg hover:bg-red-600 transition-all shadow-xl"
                >
                  معاينة المفاجأة الآن
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Image Generation Modal */}
      <AnimatePresence>
        {showImageGen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl space-y-8"
            >
              <div className="flex items-center gap-4">
                <div className="p-4 bg-red-50 rounded-2xl">
                  <Wand2 className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-2xl font-black text-stone-900">توليد صورة فنية</h3>
              </div>
              
              <p className="text-stone-500 text-lg leading-relaxed">صف الصورة التي تريدها (مثلاً: غروب شمس رومانسي، قلب من الزهور، منظر طبيعي حالم...)</p>
              
              <textarea
                autoFocus
                placeholder="اكتب وصفاً للصورة هنا..."
                className="w-full px-6 py-5 rounded-2xl bg-stone-50 border-none focus:ring-4 focus:ring-red-500/10 outline-none h-40 resize-none text-right text-lg font-medium"
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
              />
              
              <div className="flex gap-4">
                <button
                  onClick={() => setShowImageGen(false)}
                  className="flex-1 py-5 bg-stone-100 text-stone-600 rounded-2xl font-bold hover:bg-stone-200 transition-all"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => generateImage(isGeneratingImage!)}
                  disabled={!imagePrompt || isGeneratingImage === null}
                  className="flex-1 py-5 bg-red-500 text-white rounded-2xl font-black hover:bg-red-600 transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isGeneratingImage !== null ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      جاري التوليد...
                    </>
                  ) : (
                    'توليد الآن'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video Generation Modal */}
      <AnimatePresence>
        {showVideoGen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl space-y-8"
            >
              <div className="flex items-center gap-4">
                <div className="p-4 bg-amber-50 rounded-2xl">
                  <Video className="w-8 h-8 text-amber-500" />
                </div>
                <h3 className="text-2xl font-black text-stone-900">توليد فيديو سحري (Veo)</h3>
              </div>
              
              <p className="text-stone-500 text-lg leading-relaxed">صف المشهد المتحرك الذي تريده (مثلاً: قلوب تطير في السماء، أمواج بحر هادئة عند الغروب، شموع تتمايل...)</p>
              
              <textarea
                autoFocus
                placeholder="اكتب وصفاً للفيديو هنا..."
                className="w-full px-6 py-5 rounded-2xl bg-stone-50 border-none focus:ring-4 focus:ring-amber-500/10 outline-none h-40 resize-none text-right text-lg font-medium"
                value={videoPrompt}
                onChange={(e) => setVideoPrompt(e.target.value)}
              />
              
              <div className="flex gap-4">
                <button
                  onClick={() => setShowVideoGen(false)}
                  className="flex-1 py-5 bg-stone-100 text-stone-600 rounded-2xl font-bold hover:bg-stone-200 transition-all"
                >
                  إلغاء
                </button>
                <button
                  onClick={generateVideo}
                  disabled={!videoPrompt || isGeneratingVideo}
                  className="flex-1 py-5 bg-amber-500 text-white rounded-2xl font-black hover:bg-amber-600 transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isGeneratingVideo ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      جاري التوليد...
                    </>
                  ) : (
                    'توليد الفيديو'
                  )}
                </button>
              </div>
              <p className="text-[10px] text-stone-400 text-center">قد يستغرق توليد الفيديو بضع دقائق. يرجى الانتظار.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Generator;
