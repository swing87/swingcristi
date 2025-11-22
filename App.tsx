import React, { useState, useEffect, useRef } from 'react';
import { StepCard } from './components/StepCard';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { Gallery } from './components/Gallery';
import { AspectRatio, FusionConfig, ImageAsset, ImageStyle } from './types';
import { DEFAULT_ASPECT_RATIO, DEFAULT_STYLE, CREATIVITY_MARKS, IMAGE_COUNT_OPTIONS, DEFAULT_IMAGE_COUNT } from './constants';
import { generateBaseScene, fuseImages } from './services/geminiService';
import { Wand2, Layers, Sparkles, History, RefreshCw, Download } from 'lucide-react';

const App: React.FC = () => {
  // -- State --
  const [currentStep, setCurrentStep] = useState<number>(1);
  
  // Step 1: Base Image
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [basePrompt, setBasePrompt] = useState<string>('');
  const [isGeneratingBase, setIsGeneratingBase] = useState<boolean>(false);
  const [baseMode, setBaseMode] = useState<'upload' | 'generate'>('upload');

  // Step 2: Product Image
  const [productImage, setProductImage] = useState<string | null>(null);
  const [isProcessingProduct, setIsProcessingProduct] = useState<boolean>(false); // Simulated

  // Step 3: Fusion
  const [resultImages, setResultImages] = useState<string[]>([]);
  const [isFusing, setIsFusing] = useState<boolean>(false);
  const [fusionConfig, setFusionConfig] = useState<FusionConfig>({
    aspectRatio: DEFAULT_ASPECT_RATIO,
    creativity: 50,
    style: DEFAULT_STYLE,
    imageCount: DEFAULT_IMAGE_COUNT,
    prompt: ''
  });

  // History
  const [history, setHistory] = useState<ImageAsset[]>([]);
  const [error, setError] = useState<string | null>(null);

  // -- Handlers --

  // Step 1 Logic
  const handleGenerateBase = async () => {
    if (!basePrompt.trim()) {
      setError("请输入场景描述。");
      return;
    }
    setIsGeneratingBase(true);
    setError(null);
    try {
      const base64 = await generateBaseScene(basePrompt);
      setBaseImage(base64);
    } catch (e) {
      setError("背景生成失败，请重试。");
    } finally {
      setIsGeneratingBase(false);
    }
  };

  // Step 2 Logic
  const handleProductUpload = (base64: string) => {
    setIsProcessingProduct(true);
    setProductImage(base64);
    // Simulate "preprocessing/beautification/background removal" delay
    setTimeout(() => {
      setIsProcessingProduct(false);
    }, 1500);
  };

  // Step 3 Logic
  const handleFusion = async () => {
    if (!baseImage || !productImage) return;
    
    setIsFusing(true);
    setError(null);
    setResultImages([]); 

    try {
      // Execute multiple requests in parallel based on imageCount
      const promises = Array.from({ length: fusionConfig.imageCount }).map(() => 
        fuseImages(baseImage, productImage, fusionConfig)
      );
      
      const results = await Promise.all(promises);
      setResultImages(results);
      
      // Add to history
      const newAssets: ImageAsset[] = results.map(img => ({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        data: img,
        type: 'result',
        timestamp: Date.now()
      }));
      setHistory(prev => [...prev, ...newAssets]);
    } catch (e) {
      setError("融合生成失败，请稍后重试或调整参数。");
    } finally {
      setIsFusing(false);
    }
  };

  // -- Layout Helper --
  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 pb-40 selection:bg-cyan-500/30">
      
      {/* Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Main Content */}
      <main className="relative max-w-5xl mx-auto px-4 py-8">
        
        {/* Header */}
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 mb-4">
            NEOFUSE
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            利用 Nano Banana 智能融合技术，一键生成极具未来感的电商视觉大片。
          </p>
        </header>

        {/* Error Toast */}
        {error && (
          <div className="fixed top-4 right-4 bg-red-500/10 border border-red-500 text-red-400 px-6 py-4 rounded-xl backdrop-blur-md z-50 animate-bounce">
            ⚠️ {error}
            <button onClick={() => setError(null)} className="ml-4 hover:text-white">✕</button>
          </div>
        )}

        <div className="space-y-8">
          
          {/* STEP 1: SCENE */}
          <StepCard 
            stepNumber={1} 
            title="构建场景 (Base Scene)" 
            isActive={currentStep === 1} 
            isCompleted={!!baseImage && currentStep > 1}
          >
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="flex space-x-4 mb-4 bg-slate-800/50 p-1 rounded-xl inline-flex">
                  <button 
                    onClick={() => setBaseMode('upload')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${baseMode === 'upload' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    上传图片
                  </button>
                  <button 
                    onClick={() => setBaseMode('generate')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${baseMode === 'generate' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    AI 生成
                  </button>
                </div>

                {baseMode === 'generate' ? (
                  <div className="space-y-4">
                    <textarea 
                      value={basePrompt}
                      onChange={(e) => setBasePrompt(e.target.value)}
                      placeholder="描述你想要的背景场景，例如：未来的霓虹街道，悬浮的展示台，柔和的自然光..."
                      className="w-full h-32 bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all outline-none resize-none"
                    />
                    <Button 
                      onClick={handleGenerateBase} 
                      isLoading={isGeneratingBase} 
                      icon={<Wand2 className="w-4 h-4"/>}
                      className="w-full"
                    >
                      生成场景
                    </Button>
                  </div>
                ) : (
                  <ImageUploader 
                    onImageSelect={setBaseImage} 
                    label="上传背景图 / 模特图" 
                    currentImage={null}
                  />
                )}
              </div>
              
              <div className="relative h-64 md:h-auto min-h-[250px] bg-black/20 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                {baseImage ? (
                  <img src={baseImage} alt="Base Scene" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-slate-600 flex flex-col items-center">
                    <Layers className="w-10 h-10 mb-2 opacity-50" />
                    <span>场景预览区域</span>
                  </div>
                )}
              </div>
            </div>
            
            {baseImage && currentStep === 1 && (
              <div className="mt-6 flex justify-end">
                <Button onClick={nextStep}>下一步：添加产品</Button>
              </div>
            )}
          </StepCard>

          {/* STEP 2: PRODUCT */}
          <StepCard 
            stepNumber={2} 
            title="上传产品 (Product Asset)" 
            isActive={currentStep === 2} 
            isCompleted={!!productImage && currentStep > 2}
          >
             <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <p className="text-sm text-slate-400 mb-2">请上传高清产品图。系统将自动进行预处理（抠图、美化）。</p>
                <ImageUploader 
                  onImageSelect={handleProductUpload} 
                  label="上传产品图" 
                  currentImage={productImage}
                />
              </div>
              
              <div className="relative h-64 md:h-auto min-h-[250px] bg-black/20 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                {isProcessingProduct ? (
                  <div className="flex flex-col items-center text-cyan-400 animate-pulse">
                    <Sparkles className="w-8 h-8 mb-2" />
                    <span>AI 预处理中...</span>
                    <span className="text-xs text-slate-500 mt-1">智能抠图 & 质感增强</span>
                  </div>
                ) : productImage ? (
                  <div className="relative w-full h-full p-4">
                    <img src={productImage} alt="Product" className="w-full h-full object-contain drop-shadow-2xl" />
                    <div className="absolute inset-0 -z-10 opacity-30">
                      {baseImage && <img src={baseImage} className="w-full h-full object-cover blur-sm" />}
                    </div>
                  </div>
                ) : (
                  <div className="text-slate-600">等待上传...</div>
                )}
              </div>
            </div>

             {productImage && !isProcessingProduct && currentStep === 2 && (
              <div className="mt-6 flex justify-end">
                 <Button onClick={nextStep}>下一步：智能融合</Button>
              </div>
            )}
          </StepCard>

          {/* STEP 3: FUSION */}
          <StepCard 
            stepNumber={3} 
            title="AI 融合 (Nano Fusion)" 
            isActive={currentStep === 3} 
            isCompleted={false}
          >
            <div className="grid lg:grid-cols-3 gap-8">
              
              {/* Controls */}
              <div className="lg:col-span-1 space-y-6">
                {/* Aspect Ratio */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">图片比例</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(AspectRatio).map((ratio) => (
                      <button
                        key={ratio}
                        onClick={() => setFusionConfig({...fusionConfig, aspectRatio: ratio})}
                        className={`px-2 py-2 text-xs rounded-lg border transition-all ${
                          fusionConfig.aspectRatio === ratio 
                          ? 'bg-cyan-900/50 border-cyan-500 text-cyan-400' 
                          : 'bg-slate-800 border-transparent text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Image Count Selection (New) */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">生成数量 (Count)</label>
                  <div className="grid grid-cols-4 gap-2">
                    {IMAGE_COUNT_OPTIONS.map((count) => (
                      <button
                        key={count}
                        onClick={() => setFusionConfig({...fusionConfig, imageCount: count})}
                        className={`px-2 py-2 text-xs rounded-lg border transition-all font-mono ${
                          fusionConfig.imageCount === count
                          ? 'bg-cyan-900/50 border-cyan-500 text-cyan-400'
                          : 'bg-slate-800 border-transparent text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Style */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">风格滤镜</label>
                  <select 
                    value={fusionConfig.style}
                    onChange={(e) => setFusionConfig({...fusionConfig, style: e.target.value as ImageStyle})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:border-cyan-500 outline-none"
                  >
                    {Object.values(ImageStyle).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Creativity Slider */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex justify-between">
                    <span>创造力 (Temperature)</span>
                    <span>{fusionConfig.creativity}%</span>
                  </label>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={fusionConfig.creativity}
                    onChange={(e) => setFusionConfig({...fusionConfig, creativity: parseInt(e.target.value)})}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    {CREATIVITY_MARKS.map(m => <span key={m.value}>{m.label}</span>)}
                  </div>
                </div>

                {/* Additional Prompt */}
                 <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">额外指令 (可选)</label>
                  <textarea 
                     value={fusionConfig.prompt}
                     onChange={(e) => setFusionConfig({...fusionConfig, prompt: e.target.value})}
                     placeholder="例如：增加一些烟雾效果，或者使光线更温暖..."
                     className="w-full h-20 bg-slate-800 border border-slate-700 rounded-lg p-3 text-xs text-white focus:border-cyan-500 outline-none resize-none"
                  />
                </div>

                <Button 
                  onClick={handleFusion} 
                  isLoading={isFusing} 
                  className="w-full shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                >
                  {resultImages.length > 0 ? "重新生成" : "开始融合生成"}
                </Button>
              </div>

              {/* Result Preview */}
              <div className="lg:col-span-2">
                <div className="relative w-full min-h-[500px] h-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 flex items-center justify-center group p-2">
                  
                  {/* Mini Previews of inputs - only show if empty or small logic */}
                  {resultImages.length === 0 && (
                      <>
                        {baseImage && (
                            <div className="absolute top-4 left-4 w-16 h-16 rounded-lg border border-white/20 overflow-hidden z-10 opacity-50 hover:opacity-100 transition-opacity">
                                <img src={baseImage} className="w-full h-full object-cover" />
                            </div>
                        )}
                        {productImage && (
                            <div className="absolute top-4 left-24 w-16 h-16 rounded-lg border border-white/20 overflow-hidden z-10 opacity-50 hover:opacity-100 transition-opacity p-1 bg-white/5">
                                <img src={productImage} className="w-full h-full object-contain" />
                            </div>
                        )}
                      </>
                  )}

                  {isFusing ? (
                      <div className="flex flex-col items-center justify-center">
                          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                          <p className="text-cyan-400 font-bold animate-pulse">正在融合 {fusionConfig.imageCount} 张图片...</p>
                      </div>
                  ) : resultImages.length > 0 ? (
                    <div className={`w-full h-full grid gap-4 ${
                        resultImages.length === 1 ? 'grid-cols-1' : 
                        resultImages.length === 2 ? 'grid-cols-2' : 
                        'grid-cols-2' // 3 and 4
                    } auto-rows-fr`}>
                        {resultImages.map((img, idx) => (
                            <div key={idx} className="relative w-full h-full rounded-xl overflow-hidden border border-slate-700/50 group/img bg-slate-800/50">
                                <img src={img} alt={`Result ${idx}`} className="w-full h-full object-contain" />
                                {/* Hover overlay */}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-4">
                                    <a 
                                      href={img} 
                                      download={`neofuse-result-${idx}.png`}
                                      className="p-3 bg-slate-800 rounded-full text-white hover:text-cyan-400 hover:bg-slate-700 transition-colors"
                                      title="下载"
                                    >
                                      <Download className="w-5 h-5" />
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                  ) : (
                    <div className="text-center p-8">
                      <div className="w-20 h-20 rounded-full bg-slate-800 mx-auto mb-4 flex items-center justify-center animate-pulse">
                        <Sparkles className="w-10 h-10 text-cyan-500" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">准备生成</h3>
                      <p className="text-slate-400 text-sm">配置左侧参数，点击按钮开始 AI 融合</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </StepCard>

        </div>
      </main>

      {/* Gallery Footer */}
      <Gallery images={history} />

    </div>
  );
};

export default App;