import React, { useState, useEffect, useRef } from 'react';
import { ContentType, BusinessIdea, ContentIdea, PodcastPlan, N8nWorkflow } from './types';
import { BusinessIdeaGenerator } from './features/BusinessIdeaGenerator';
import { ContentCreator } from './features/ContentCreator';
import { BookToPodcast } from './features/BookToPodcast';
import { N8nWorkflowGenerator } from './features/N8nWorkflowGenerator';
import { FinancialMarket } from './features/FinancialMarket';
import { generateScenario } from './services/geminiService';
import { Button } from './components/Button';
import { Input, TextArea } from './components/Input';
import ReactMarkdown from 'react-markdown';

type Theme = 'warm' | 'blue' | 'green' | 'purple';

export default function App() {
  const [activeTab, setActiveTab] = useState<ContentType>(ContentType.BUSINESS);
  
  // Content States
  const [resultText, setResultText] = useState<string>('');
  
  // Structured Data States
  const [businessIdeas, setBusinessIdeas] = useState<BusinessIdea[] | null>(null);
  const [contentIdeas, setContentIdeas] = useState<ContentIdea[] | null>(null);
  const [podcastPlan, setPodcastPlan] = useState<PodcastPlan | null>(null);
  const [n8nWorkflows, setN8nWorkflows] = useState<N8nWorkflow[] | null>(null);
  
  // Saved Ideas State
  const [savedBusinessIdeas, setSavedBusinessIdeas] = useState<BusinessIdea[]>([]);
  const [editingIdea, setEditingIdea] = useState<{idea: BusinessIdea, index: number} | null>(null);

  const [scenarioText, setScenarioText] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const [resultKey, setResultKey] = useState<number>(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const scenarioRef = useRef<HTMLDivElement>(null);
  
  const [theme, setTheme] = useState<Theme>('warm');
  // Set default Dark Mode to TRUE
  const [isDarkMode, setIsDarkMode] = useState(true);

  const [showScenarioInput, setShowScenarioInput] = useState(false);
  const [scenarioDuration, setScenarioDuration] = useState('');
  const [scenarioLoading, setScenarioLoading] = useState(false);
  const [selectedIdeaForScenario, setSelectedIdeaForScenario] = useState<string>('');

  // Load saved ideas from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('ideaz_saved_business');
    if (saved) {
        try {
            setSavedBusinessIdeas(JSON.parse(saved));
        } catch (e) {
            console.error("Error loading saved ideas", e);
        }
    }
  }, []);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  // Dark Mode Toggle Logic
  useEffect(() => {
      if (isDarkMode) {
          document.documentElement.classList.add('dark');
      } else {
          document.documentElement.classList.remove('dark');
      }
  }, [isDarkMode]);

  const toggleSaveIdea = (idea: BusinessIdea) => {
    setSavedBusinessIdeas(prev => {
        const exists = prev.some(i => i.title === idea.title);
        let newSaved;
        if (exists) {
            newSaved = prev.filter(i => i.title !== idea.title);
        } else {
            newSaved = [idea, ...prev];
        }
        localStorage.setItem('ideaz_saved_business', JSON.stringify(newSaved));
        return newSaved;
    });
  };

  const updateSavedIdea = (updatedIdea: BusinessIdea, index: number) => {
    const newSaved = [...savedBusinessIdeas];
    newSaved[index] = updatedIdea;
    setSavedBusinessIdeas(newSaved);
    localStorage.setItem('ideaz_saved_business', JSON.stringify(newSaved));
    setEditingIdea(null);
  };

  const handleResult = (text: string, audioBuffer?: ArrayBuffer) => {
    // If it's a refresh of audio only (from BookToPodcast), preserve the view
    try {
       const parsed = JSON.parse(text);
       if (parsed.isRefreshedAudio) {
           if (audioBuffer) playAudio(audioBuffer);
           return;
       }
    } catch(e) {}

    setResultText(text);
    setScenarioText(null);
    setShowScenarioInput(false);
    
    // Reset all parsed states
    setBusinessIdeas(null);
    setContentIdeas(null);
    setPodcastPlan(null);
    setN8nWorkflows(null);

    // Parse JSON based on active tab
    try {
        // Attempt to find JSON array or object
        const jsonStart = text.indexOf(text.trim().startsWith('[') ? '[' : '{');
        const jsonEnd = text.lastIndexOf(text.trim().startsWith('[') ? ']' : '}') + 1;
        
        if (jsonStart !== -1 && jsonEnd !== -1) {
            const jsonStr = text.substring(jsonStart, jsonEnd);
            const data = JSON.parse(jsonStr);

            if (activeTab === ContentType.BUSINESS) {
                setBusinessIdeas(data as BusinessIdea[]);
            } else if (activeTab === ContentType.SOCIAL_MEDIA) {
                setContentIdeas(data as ContentIdea[]);
            } else if (activeTab === ContentType.BOOK_PODCAST) {
                setPodcastPlan(data as PodcastPlan);
            } else if (activeTab === ContentType.N8N_WORKFLOW) {
                setN8nWorkflows(data as N8nWorkflow[]);
            }
        }
    } catch (e) {
        console.log("Response was not strictly JSON, falling back to text", e);
    }

    setResultKey(prev => prev + 1);
    
    if (audioBuffer) {
        playAudio(audioBuffer);
    } else {
        setAudioUrl(null);
    }

    setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleCreateScenario = async () => {
    if (!scenarioDuration) return;
    setScenarioLoading(true);
    
    // Provide appropriate context based on what's available
    let contextText = selectedIdeaForScenario;
    if (!contextText) {
        if (podcastPlan) contextText = podcastPlan.script;
        else if (contentIdeas) contextText = JSON.stringify(contentIdeas);
        else if (businessIdeas) contextText = JSON.stringify(businessIdeas);
        else if (n8nWorkflows) contextText = JSON.stringify(n8nWorkflows);
        else contextText = resultText;
    }

    try {
        const scenario = await generateScenario(contextText, scenarioDuration);
        setScenarioText(scenario);
        setShowScenarioInput(false);
        setScenarioDuration('');
        
        setTimeout(() => {
            scenarioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    } catch (e) {
        console.error(e);
        alert("خطا در تولید سناریو");
    } finally {
        setScenarioLoading(false);
    }
  };

  const playAudio = async (buffer: ArrayBuffer) => {
    try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        const audioBuffer = await audioContext.decodeAudioData(buffer.slice(0));
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start(0);
    } catch (e) {
        console.error("Error playing audio", e);
        alert("پخش صدا با مشکل مواجه شد.");
    }
  };

  const handleCopyCode = (code: any) => {
    navigator.clipboard.writeText(JSON.stringify(code, null, 2));
    alert("کد JSON در کلیپ‌بورد کپی شد.");
  };

  const handleDownloadCode = (code: any, title: string) => {
    const blob = new Blob([JSON.stringify(code, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}_workflow.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: ContentType.BUSINESS, label: '💡 ایده کسب و کار' },
    { id: ContentType.SOCIAL_MEDIA, label: '📱 تولید محتوا' },
    { id: ContentType.BOOK_PODCAST, label: '🎧 کتاب به پادکست' },
    { id: ContentType.N8N_WORKFLOW, label: '⚡ اتوماسیون N8N' },
    { id: ContentType.MARKET, label: '💰 بازار مالی' },
    { id: ContentType.SAVED, label: '⭐ ذخیره‌شده‌ها' },
  ];

  const themes: { id: Theme, color: string, label: string }[] = [
    { id: 'warm', color: '#f97316', label: 'گرم' },
    { id: 'blue', color: '#3b82f6', label: 'آبی' },
    { id: 'green', color: '#22c55e', label: 'سبز' },
    { id: 'purple', color: '#a855f7', label: 'بنفش' },
  ];

  // --- Render Helpers ---

  const renderPotentialIndicator = (potential: string) => {
      let level = 1;
      if (potential.toLowerCase().includes('high') || potential.includes('بالا')) level = 3;
      else if (potential.toLowerCase().includes('medium') || potential.includes('متوسط')) level = 2;
      
      return (
          <div className="flex flex-col items-center gap-1" title={`پتانسیل: ${potential}`}>
              <div className="flex items-end gap-1 h-6">
                  <div className={`w-1.5 rounded-sm ${level >= 1 ? 'bg-primary-500 h-2' : 'bg-stone-200 dark:bg-stone-700 h-2'}`}></div>
                  <div className={`w-1.5 rounded-sm ${level >= 2 ? 'bg-primary-500 h-4' : 'bg-stone-200 dark:bg-stone-700 h-4'}`}></div>
                  <div className={`w-1.5 rounded-sm ${level >= 3 ? 'bg-primary-500 h-6' : 'bg-stone-200 dark:bg-stone-700 h-6'}`}></div>
              </div>
              <span className="text-[10px] font-bold text-stone-500">پتانسیل</span>
          </div>
      );
  };

  const renderBusinessIdeas = (ideas: BusinessIdea[]) => (
    <div className="grid gap-6">
        {ideas.map((idea, index) => {
            const isSaved = savedBusinessIdeas.some(saved => saved.title === idea.title);
            const isSavedTab = activeTab === ContentType.SAVED;
            
            return (
                <div 
                    key={index} 
                    className="bg-white dark:bg-stone-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-primary-200 dark:border-stone-700 group animate-fadeIn opacity-0 fill-mode-forwards"
                    style={{ animationDelay: `${index * 150}ms` }}
                >
                    <div className="bg-primary-50/50 dark:bg-stone-900/50 p-5 border-b border-primary-100 dark:border-stone-700 flex items-start justify-between gap-4">
                        <div className="flex gap-4 items-center">
                            <div className="bg-white dark:bg-stone-800 p-3 rounded-2xl text-orange-500 dark:text-orange-400 shadow-sm border border-primary-100 dark:border-stone-600 h-fit flex items-center justify-center min-w-[3rem]">
                                <span className="font-bold text-lg">{index + 1}</span>
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-stone-800 dark:text-stone-100 leading-tight mb-2">{idea.title}</h3>
                                {renderPotentialIndicator(idea.potential)}
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                             {/* Edit Button for Saved Items */}
                             {isSavedTab && (
                                <button 
                                    onClick={() => setEditingIdea({ idea, index })}
                                    className="text-stone-400 hover:text-blue-500 transition-colors p-2"
                                    title="ویرایش ایده"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                    </svg>
                                </button>
                             )}
                            <button 
                                onClick={() => toggleSaveIdea(idea)}
                                className="text-primary-400 hover:text-primary-600 transition-colors p-2"
                                title={isSaved ? "حذف از ذخیره‌شده‌ها" : "ذخیره ایده"}
                            >
                                {isSaved ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7 text-yellow-500 drop-shadow-sm">
                                        <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.563.045.796.77.398 1.107l-4.193 3.529a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.195-3.529c-.397-.337-.165-1.062.399-1.107l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="p-6 space-y-6">
                        <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-sm md:text-base">{idea.description}</p>
                        
                        {/* Revenue Model - Separated Section */}
                        <div className="flex gap-4 items-start bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-4 border border-emerald-100 dark:border-emerald-800">
                            <div className="bg-white dark:bg-stone-800 p-3 rounded-xl shadow-sm text-emerald-600 dark:text-emerald-400 shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-bold text-emerald-800 dark:text-emerald-400 text-sm mb-1">مدل درآمدی</h4>
                                <p className="text-emerald-900/80 dark:text-emerald-100/80 text-sm leading-relaxed">{idea.revenueModel}</p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm mb-3 flex items-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" /></svg>
                                    گام‌های اجرا:
                                </h4>
                                <ul className="space-y-2">
                                    {idea.steps.map((step, i) => (
                                        <li key={i} className="flex gap-2 text-sm text-stone-600 dark:text-stone-400 items-start">
                                            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-2 shrink-0"></span>
                                            {step}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm mb-3 flex items-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 00-1-1H3zm11 4a1 1 0 10-2 0v4a1 1 0 102 0V7zm-3 1a1 1 0 10-2 0v3a1 1 0 102 0V8zM8 9a1 1 0 10-2 0v2a1 1 0 102 0V9z" clipRule="evenodd" /></svg>
                                    بازار و محل فروش:
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {idea.targetMarkets && idea.targetMarkets.map((market, i) => (
                                        <span key={i} className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded border border-blue-100 dark:border-blue-800">
                                            {market}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={() => {
                                setSelectedIdeaForScenario(`Business Idea: ${idea.title}\n${idea.description}`);
                                setScenarioText(null);
                                setShowScenarioInput(true);
                                setTimeout(() => document.getElementById('scenario-input-area')?.scrollIntoView({ behavior: 'smooth' }), 50);
                            }}
                            className="w-full mt-2 py-3 text-sm font-bold text-white bg-gradient-to-r from-stone-700 to-stone-800 hover:from-stone-600 hover:to-stone-700 rounded-xl shadow-lg shadow-stone-900/20 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                            ساخت سناریو و دیالوگ این ایده
                        </button>
                    </div>
                </div>
            );
        })}
    </div>
  );

  const renderContentIdeas = (ideas: ContentIdea[]) => (
    <div className="grid gap-6">
        {ideas.map((item, index) => (
            <div 
                key={index} 
                className="bg-white dark:bg-stone-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-primary-200 dark:border-stone-700 animate-fadeIn opacity-0 fill-mode-forwards"
                style={{ animationDelay: `${index * 150}ms` }}
            >
                <div className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 p-5 border-b border-primary-100 dark:border-stone-700">
                     <div className="flex justify-between items-start">
                        <div>
                             <span className="text-xs font-bold text-purple-600 dark:text-purple-300 bg-white dark:bg-stone-800 px-2 py-1 rounded mb-2 inline-block border border-purple-100 dark:border-purple-800">
                                {item.format}
                            </span>
                            <h3 className="text-xl font-black text-stone-800 dark:text-stone-100">{item.title}</h3>
                        </div>
                        <div className="bg-white dark:bg-stone-800 p-2 rounded-full text-pink-500 shadow-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        </div>
                     </div>
                </div>
                <div className="p-6 space-y-4">
                    <div className="bg-stone-50 dark:bg-stone-900 p-4 rounded-xl border border-stone-100 dark:border-stone-700">
                        <p className="text-stone-700 dark:text-stone-300 text-sm whitespace-pre-wrap leading-relaxed">{item.captionOrScript}</p>
                    </div>
                    
                    <div>
                         <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm mb-2">هشتگ‌های پیشنهادی:</h4>
                         <div className="flex flex-wrap gap-2">
                            {item.hashtags.map((tag, i) => (
                                <span key={i} className="text-xs text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded hover:bg-blue-100 dark:hover:bg-blue-900 cursor-pointer">{tag}</span>
                            ))}
                         </div>
                    </div>
                     <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/20 p-3 rounded-xl border border-green-100 dark:border-green-800">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                        <span className="font-bold">نکته تعامل:</span> {item.engagementTip}
                    </div>

                    <button 
                        onClick={() => {
                            setSelectedIdeaForScenario(`Content Idea: ${item.title}\nDetails: ${item.captionOrScript}`);
                            setScenarioText(null);
                            setShowScenarioInput(true);
                            setTimeout(() => document.getElementById('scenario-input-area')?.scrollIntoView({ behavior: 'smooth' }), 50);
                        }}
                        className="w-full mt-2 py-2 text-sm text-stone-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 dark:hover:text-primary-400 rounded-lg transition-colors border border-transparent hover:border-primary-100 dark:hover:border-primary-800"
                    >
                        گسترش این ایده به سناریو کامل
                    </button>
                </div>
            </div>
        ))}
    </div>
  );

  const renderPodcastPlan = (plan: PodcastPlan) => (
    <div className="bg-white dark:bg-stone-800 rounded-3xl overflow-hidden shadow-md border border-primary-200 dark:border-stone-700 animate-fadeIn">
        <div className="bg-stone-800 dark:bg-black text-white p-6 md:p-8 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-10 opacity-10">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-32 h-32" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
             </div>
             <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2 text-stone-400 text-sm">
                    <span>کتاب: {plan.bookTitle}</span>
                    <span>•</span>
                    <span>میزبان: {plan.hostStyle}</span>
                </div>
                <h2 className="text-3xl font-black mb-4">{plan.episodeTitle}</h2>
                <p className="text-stone-300 leading-relaxed max-w-2xl">{plan.summary}</p>
             </div>
        </div>

        <div className="p-6 md:p-8 space-y-8">
            <div className="grid md:grid-cols-2 gap-8">
                <div>
                    <h4 className="font-bold text-stone-800 dark:text-stone-200 mb-4 flex items-center gap-2">
                        <span className="w-2 h-6 bg-orange-500 rounded-full"></span>
                        نکات کلیدی اپیزود
                    </h4>
                    <ul className="space-y-3">
                        {plan.keyPoints.map((point, i) => (
                            <li key={i} className="flex gap-3 text-stone-700 dark:text-stone-300 bg-primary-50/50 dark:bg-stone-900/50 p-3 rounded-xl">
                                <span className="font-bold text-orange-500">{i + 1}.</span>
                                {point}
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                     <h4 className="font-bold text-stone-800 dark:text-stone-200 mb-4 flex items-center gap-2">
                        <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
                        کانال‌های انتشار پیشنهادی
                    </h4>
                     <div className="flex flex-wrap gap-2">
                        {plan.distributionChannels.map((channel, i) => (
                            <div key={i} className="flex items-center gap-2 bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 px-4 py-2 rounded-xl text-stone-600 dark:text-stone-300 shadow-sm">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-stone-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" /></svg>
                                {channel}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div>
                <h4 className="font-bold text-stone-800 dark:text-stone-200 mb-4 flex items-center gap-2">
                    <span className="w-2 h-6 bg-stone-500 rounded-full"></span>
                    متن اسکریپت
                </h4>
                <div className="bg-stone-50 dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-700 font-serif leading-loose text-stone-800 dark:text-stone-300 whitespace-pre-line max-h-[400px] overflow-y-auto">
                    {plan.script}
                </div>
            </div>
            
            <button 
                onClick={() => {
                    setSelectedIdeaForScenario(plan.script);
                    setScenarioText(null);
                    setShowScenarioInput(true);
                    setTimeout(() => document.getElementById('scenario-input-area')?.scrollIntoView({ behavior: 'smooth' }), 50);
                }}
                className="w-full mt-2 py-2.5 text-sm font-bold text-stone-600 dark:text-stone-400 bg-stone-100 dark:bg-stone-700 hover:bg-stone-200 dark:hover:bg-stone-600 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
                بازنویسی یا تغییر سناریو
            </button>
        </div>
    </div>
  );

  const renderN8nWorkflows = (workflows: N8nWorkflow[]) => (
    <div className="grid gap-8">
        {workflows.map((wf, index) => (
            <div 
                key={index} 
                className="bg-white dark:bg-stone-800 rounded-3xl overflow-hidden shadow-sm border border-stone-200 dark:border-stone-700 animate-fadeIn opacity-0 fill-mode-forwards"
                style={{ animationDelay: `${index * 150}ms` }}
            >
                <div className="bg-[#EA4B71] text-white p-6 relative">
                     <div className="absolute right-0 top-0 opacity-20 p-4">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-24 h-24">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                        </svg>
                     </div>
                     <div className="relative z-10">
                         <div className="flex justify-between items-start mb-2">
                            <h3 className="text-2xl font-black">{wf.title}</h3>
                            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm border border-white/20">
                                {wf.complexity}
                            </span>
                         </div>
                         <p className="text-white/90 text-sm max-w-xl">{wf.description}</p>
                     </div>
                </div>

                <div className="p-6 md:p-8 space-y-8">
                    {/* Visual Node Graph */}
                    <div>
                         <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm mb-4 flex items-center gap-2">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[#EA4B71]" viewBox="0 0 20 20" fill="currentColor"><path d="M13 7H7v6h6V7z" /><path fillRule="evenodd" d="M7 2a1 1 0 012 0v1h2V2a1 1 0 112 0v1h2a2 2 0 012 2v2h1a1 1 0 110 2h-1v2h1a1 1 0 110 2h-1v2a2 2 0 01-2 2h-2v1a1 1 0 11-2 0v-1H9v1a1 1 0 11-2 0v-1H5a2 2 0 01-2-2v-2H2a1 1 0 110-2h1v-2H2a1 1 0 110-2h1V5a2 2 0 012-2h2V2zM5 5h10v10H5V5z" clipRule="evenodd" /></svg>
                             بلوپرینت گره‌ها (Nodes):
                         </h4>
                         {/* LTR Direction enforced here */}
                         <div dir="ltr" className="flex flex-wrap items-center gap-2 p-4 bg-stone-50 dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-700 overflow-x-auto">
                            {/* Trigger Node */}
                            <div className="flex flex-col items-center">
                                <div className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm whitespace-nowrap">
                                    {wf.trigger}
                                </div>
                                <div className="text-[10px] text-stone-500 mt-1 font-bold">Start</div>
                            </div>

                            {/* Arrow */}
                            <div className="text-stone-300 dark:text-stone-600">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                            </div>

                            {/* Other Nodes */}
                            {wf.nodes.map((node, i) => (
                                <React.Fragment key={i}>
                                    <div className="bg-white dark:bg-stone-800 border-2 border-stone-200 dark:border-stone-600 text-stone-700 dark:text-stone-300 px-4 py-2 rounded-lg text-sm font-bold shadow-sm whitespace-nowrap">
                                        {node}
                                    </div>
                                    {i < wf.nodes.length - 1 && (
                                        <div className="text-stone-300 dark:text-stone-600">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                                        </div>
                                    )}
                                </React.Fragment>
                            ))}
                         </div>
                    </div>

                    {/* Logic & Connections Detail */}
                     {wf.connections && (
                         <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl border border-amber-100 dark:border-amber-800/30">
                             <h4 className="font-bold text-amber-800 dark:text-amber-400 text-sm mb-2 flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                منطق اتصالات:
                             </h4>
                             <ul className="list-disc list-inside text-sm text-amber-900/80 dark:text-amber-200/80 space-y-1">
                                {wf.connections.map((conn, i) => (
                                    <li key={i}>{conn}</li>
                                ))}
                             </ul>
                         </div>
                     )}

                    {/* Variables Table */}
                    {wf.variables && wf.variables.length > 0 && (
                        <div>
                            <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm mb-3">متغیرهای کلیدی و داده‌ها:</h4>
                            <div className="overflow-hidden rounded-xl border border-stone-200 dark:border-stone-700">
                                <table className="w-full text-sm text-right">
                                    <thead className="bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400 font-bold">
                                        <tr>
                                            <th className="p-3">نام متغیر</th>
                                            <th className="p-3">نوع (Type)</th>
                                            <th className="p-3">توضیحات</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-100 dark:divide-stone-700 bg-white dark:bg-stone-800">
                                        {wf.variables.map((v, i) => (
                                            <tr key={i} className="text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700">
                                                <td className="p-3 font-mono text-xs text-primary-600 dark:text-primary-400 font-bold">{v.name}</td>
                                                <td className="p-3 text-xs text-stone-400 font-mono">{v.type}</td>
                                                <td className="p-3">{v.description}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Use Cases Section */}
                    {wf.useCases && wf.useCases.length > 0 && (
                        <div className="bg-indigo-50 dark:bg-indigo-900/20 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-800">
                            <h4 className="font-bold text-indigo-800 dark:text-indigo-300 text-sm mb-3 flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                </svg>
                                موارد استفاده پیشنهادی (Use Cases):
                            </h4>
                            <ul className="space-y-2">
                                {wf.useCases.map((useCase, i) => (
                                    <li key={i} className="flex gap-2 text-sm text-indigo-900/80 dark:text-indigo-200/80 items-start">
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0"></span>
                                        {useCase}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-8">
                         <div>
                            <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm mb-3">مراحل اجرا:</h4>
                            <ul className="space-y-3">
                                {wf.steps.map((step, i) => (
                                    <li key={i} className="flex gap-3 text-sm text-stone-600 dark:text-stone-300 bg-white dark:bg-stone-700 border border-stone-100 dark:border-stone-600 p-3 rounded-xl shadow-sm">
                                        <span className="bg-[#EA4B71] text-white w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0">
                                            {i + 1}
                                        </span>
                                        {step}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="space-y-6">
                            {wf.validationLogic && (
                                <div>
                                    <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm mb-2 text-green-700 dark:text-green-400">✅ اعتبارسنجی (Validation):</h4>
                                    <p className="text-sm text-stone-600 dark:text-stone-300 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg border border-green-100 dark:border-green-800 leading-relaxed">
                                        {wf.validationLogic}
                                    </p>
                                </div>
                            )}
                            {wf.errorPolicy && (
                                <div>
                                    <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm mb-2 text-red-700 dark:text-red-400">⚠️ مدیریت خطا (Error Handling):</h4>
                                    <p className="text-sm text-stone-600 dark:text-stone-300 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-800 leading-relaxed">
                                        {wf.errorPolicy}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* JSON Code Viewer */}
                    {wf.n8nJson && (
                        <div className="mt-6 border-t border-dashed border-stone-300 dark:border-stone-700 pt-6">
                            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                                <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm flex items-center gap-2">
                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-stone-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                     کد JSON جهت ایمپورت (Import):
                                </h4>
                                <div className="flex gap-2 w-full md:w-auto">
                                    <button 
                                        onClick={() => {
                                            alert('کد بهینه‌سازی شد! (شبیه‌سازی)');
                                            // In a real app, this might trigger a re-generation with specific constraints
                                        }}
                                        className="flex-1 md:flex-none px-4 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2"
                                        title="تلاش برای اصلاح خودکار ساختار JSON"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                        </svg>
                                        بهینه‌سازی کد
                                    </button>
                                    <button 
                                        onClick={() => handleCopyCode(wf.n8nJson)}
                                        className="flex-1 md:flex-none px-4 py-2 bg-stone-100 dark:bg-stone-700 hover:bg-stone-200 dark:hover:bg-stone-600 text-stone-700 dark:text-stone-200 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                                        کپی کد
                                    </button>
                                    <button 
                                        onClick={() => handleDownloadCode(wf.n8nJson, wf.title)}
                                        className="flex-1 md:flex-none px-4 py-2 bg-[#EA4B71] hover:bg-[#D43B60] text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                        دانلود JSON
                                    </button>
                                </div>
                            </div>
                            <div className="bg-stone-900 rounded-xl p-4 overflow-hidden shadow-inner direction-ltr" dir="ltr">
                                <pre className="text-[10px] md:text-xs font-mono text-green-400 overflow-x-auto max-h-48 scrollbar-thin scrollbar-thumb-stone-700 scrollbar-track-stone-900">
                                    {JSON.stringify(wf.n8nJson, null, 2)}
                                </pre>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        ))}
    </div>
  );

  return (
    <div className="min-h-screen pb-20 transition-colors duration-500 bg-primary-100 dark:bg-[#1c1917] bg-gradient-to-b from-primary-100 to-primary-200 dark:from-[#1c1917] dark:to-[#0c0a09]">
      {/* Header */}
      <header className="bg-white/90 dark:bg-stone-900/90 backdrop-blur-md sticky top-0 z-50 border-b border-primary-200 dark:border-stone-800 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* New Branding Icon "Ideasaz Noora" - Neural/Spark Concept */}
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 via-red-500 to-yellow-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-pink-500/30">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path fillRule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813a3.75 3.75 0 0 0 2.576-2.576L8.279 5.044A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.394a.75.75 0 0 1 0 1.422l-1.183.394c-.447.15-.799.5-.948.948l-.394 1.183a.75.75 0 0 1-1.422 0l-.394-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.394a.75.75 0 0 1 0-1.422l1.183-.394c.447-.15.799-.5.948-.948l.394-1.183A.75.75 0 0 1 16.5 15Z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-2xl font-black text-stone-800 dark:text-stone-100 tracking-tight">ایده‌ساز نورا</h1>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Dark Mode Toggle */}
             <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
             >
                {isDarkMode ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
                    </svg>
                )}
             </button>
             
             {/* Theme Toggle */}
             <div className="flex items-center gap-2 bg-primary-50 dark:bg-stone-800 p-1 rounded-full border border-primary-200 dark:border-stone-700">
                {themes.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setTheme(t.id)}
                        className={`w-6 h-6 rounded-full transition-transform hover:scale-110 border-2 ${theme === t.id ? 'border-stone-600 dark:border-stone-400 scale-110' : 'border-transparent'}`}
                        style={{ backgroundColor: t.color }}
                        title={t.label}
                    />
                ))}
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8">
        <div className="flex flex-wrap gap-2 mb-8 bg-white dark:bg-stone-800 p-2 rounded-2xl shadow-sm border border-primary-200 dark:border-stone-700 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                  setActiveTab(tab.id);
                  setResultText('');
                  setBusinessIdeas(null);
                  setContentIdeas(null);
                  setPodcastPlan(null);
                  setN8nWorkflows(null);
                  setScenarioText(null);
                  setAudioUrl(null);
                  setShowScenarioInput(false);
              }}
              className={`flex-1 min-w-[140px] px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25 transform scale-100'
                  : 'text-stone-500 dark:text-stone-400 hover:bg-primary-50 dark:hover:bg-stone-700 hover:text-primary-600 dark:hover:text-primary-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
             {activeTab === ContentType.BUSINESS && <BusinessIdeaGenerator onResult={handleResult} />}
             {activeTab === ContentType.SOCIAL_MEDIA && <ContentCreator onResult={handleResult} />}
             {activeTab === ContentType.BOOK_PODCAST && <BookToPodcast onResult={handleResult} />}
             {activeTab === ContentType.N8N_WORKFLOW && <N8nWorkflowGenerator onResult={handleResult} />}
             
             {/* Info Panel for Saved Tab */}
             {activeTab === ContentType.SAVED && (
                 <div className="bg-white dark:bg-stone-800 p-6 rounded-3xl border border-primary-200 dark:border-stone-700 shadow-sm text-center">
                     <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center text-yellow-500 mx-auto mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
                            <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
                        </svg>
                     </div>
                     <h3 className="text-xl font-black text-stone-800 dark:text-stone-100 mb-2">ایده‌های ذخیره شده</h3>
                     <p className="text-stone-500 dark:text-stone-400 text-sm">شما می‌توانید ایده‌های تولید شده در بخش کسب و کار را اینجا ذخیره کنید تا همیشه به آن‌ها دسترسی داشته باشید.</p>
                     
                     <div className="mt-4 pt-4 border-t border-primary-100 dark:border-stone-700 text-stone-400 text-xs font-bold">
                        تعداد ذخیره شده: {savedBusinessIdeas.length} مورد
                     </div>
                 </div>
             )}
          </div>

          <div className="lg:col-span-7">
            {/* Main Result Section - Handles Market differently */}
            {activeTab === ContentType.MARKET ? (
                <FinancialMarket />
            ) : (
                <>
                {(businessIdeas || contentIdeas || podcastPlan || n8nWorkflows || resultText || activeTab === ContentType.SAVED) ? (
                <div 
                    ref={resultRef}
                    key={resultKey} 
                >
                    <div className="mb-4 flex items-center gap-2 text-stone-400 font-bold text-sm uppercase tracking-wider">
                        <span className="w-8 h-px bg-stone-300 dark:bg-stone-600"></span>
                        {activeTab === ContentType.SAVED ? 'آرشیو شما' : 'نتیجه پردازش'}
                    </div>
                    
                    {/* Fallback to simple text if JSON parsing failed but text exists */}
                    {(!businessIdeas && !contentIdeas && !podcastPlan && !n8nWorkflows && resultText && activeTab !== ContentType.SAVED) && (
                        <div className="bg-white dark:bg-stone-800 rounded-3xl p-6 md:p-8 shadow-sm border border-primary-200 dark:border-stone-700 animate-fadeIn">
                            <div className="prose prose-stone dark:prose-invert prose-lg max-w-none prose-headings:text-primary-800 dark:prose-headings:text-primary-400 prose-a:text-primary-600">
                                <ReactMarkdown>{resultText}</ReactMarkdown>
                            </div>
                        </div>
                    )}

                    {/* Structured Renderers */}
                    {businessIdeas && renderBusinessIdeas(businessIdeas)}
                    {contentIdeas && renderContentIdeas(contentIdeas)}
                    {podcastPlan && renderPodcastPlan(podcastPlan)}
                    {n8nWorkflows && renderN8nWorkflows(n8nWorkflows)}

                    {/* Saved Ideas Renderer */}
                    {activeTab === ContentType.SAVED && (
                        savedBusinessIdeas.length > 0 ? (
                            renderBusinessIdeas(savedBusinessIdeas)
                        ) : (
                            <div className="h-[300px] flex flex-col items-center justify-center text-center p-8 bg-white/50 dark:bg-stone-800/50 rounded-3xl border-2 border-dashed border-primary-200/50 dark:border-stone-700/50">
                                <div className="text-primary-300 mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.563.045.796.77.398 1.107l-4.193 3.529a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.195-3.529c-.397-.337-.165-1.062.399-1.107l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-stone-600 dark:text-stone-300 mb-2">هنوز چیزی ذخیره نکرده‌اید</h3>
                                <p className="text-stone-400">در تب «ایده کسب و کار» روی علامت ستاره کلیک کنید تا اینجا ذخیره شود.</p>
                            </div>
                        )
                    )}

                </div>
                ) : (
                    <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center p-8 bg-white/50 dark:bg-stone-800/50 rounded-3xl border-2 border-dashed border-primary-200/50 dark:border-stone-700/50">
                        <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-primary-400 mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-stone-600 dark:text-stone-300 mb-2">هنوز نتیجه‌ای نیست</h3>
                        <p className="text-stone-400">لطفا اطلاعات را در فرم وارد کنید تا هوش مصنوعی پردازش را آغاز کند.</p>
                    </div>
                )}
                </>
            )}

            {/* Scenario Generator Section */}
            {showScenarioInput && (
                <div id="scenario-input-area" className="mt-8 animate-fadeIn">
                     <div className="border-2 border-dashed border-primary-300 dark:border-primary-700 bg-primary-50 dark:bg-stone-800 rounded-3xl p-6">
                        <h3 className="font-bold text-lg text-primary-800 dark:text-primary-300 mb-4 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" /></svg>
                            تنظیمات تولید سناریو / دیالوگ
                        </h3>
                        <p className="text-stone-600 dark:text-stone-400 mb-4 text-sm">
                            یک ایده انتخاب شده است. مدت زمان مورد نظر برای ویدیو یا پادکست را بنویسید تا هوش مصنوعی دیالوگ دقیق را بسازد.
                        </p>
                        <div className="flex gap-3">
                            <Input 
                                label="" 
                                placeholder="مثال: ۵ دقیقه، یا ۶۰ ثانیه برای ریلز" 
                                value={scenarioDuration}
                                onChange={(e) => setScenarioDuration(e.target.value)}
                                className="mb-0 flex-1 bg-white dark:bg-stone-900"
                            />
                            <Button 
                                onClick={handleCreateScenario} 
                                isLoading={scenarioLoading}
                                disabled={!scenarioDuration}
                                className="h-[52px]" // Match input height
                            >
                                ساخت سناریو
                            </Button>
                        </div>
                     </div>
                </div>
            )}

            {/* Scenario Result */}
            {scenarioText && (
                <div ref={scenarioRef} className="mt-8 animate-fadeIn">
                     <div className="mb-4 flex items-center gap-2 text-stone-400 font-bold text-sm uppercase tracking-wider">
                         <span className="w-8 h-px bg-stone-300 dark:bg-stone-600"></span>
                         سناریو نهایی
                    </div>
                    <div className="bg-stone-900 text-stone-100 rounded-3xl p-8 shadow-xl border-4 border-stone-800 relative">
                        {/* Cinema Tape Effect */}
                        <div className="absolute -top-3 left-10 right-10 h-6 bg-stone-800 flex justify-between px-2 items-center rounded-sm">
                            {[...Array(10)].map((_, i) => <div key={i} className="w-2 h-2 bg-black rounded-full"></div>)}
                        </div>
                         
                         <div className="prose prose-invert prose-lg max-w-none">
                            <ReactMarkdown>{scenarioText}</ReactMarkdown>
                         </div>
                         
                         <div className="mt-6 pt-6 border-t border-stone-700 flex justify-end">
                            <Button variant="secondary" onClick={() => {
                                navigator.clipboard.writeText(scenarioText);
                                alert("متن سناریو کپی شد!");
                            }}>
                                کپی متن سناریو
                            </Button>
                         </div>
                    </div>
                </div>
            )}
            
            {/* Edit Modal */}
            {editingIdea && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white dark:bg-stone-800 rounded-3xl shadow-xl w-full max-w-2xl p-6 md:p-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-stone-800 dark:text-stone-100">ویرایش ایده ذخیره شده</h3>
                            <button onClick={() => setEditingIdea(null)} className="text-stone-400 hover:text-red-500 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            if (editingIdea) updateSavedIdea(editingIdea.idea, editingIdea.index);
                        }}>
                            <Input 
                                label="عنوان ایده"
                                value={editingIdea.idea.title}
                                onChange={(e) => setEditingIdea({...editingIdea, idea: {...editingIdea.idea, title: e.target.value}})}
                                required
                            />
                            <TextArea 
                                label="توضیحات"
                                value={editingIdea.idea.description}
                                onChange={(e) => setEditingIdea({...editingIdea, idea: {...editingIdea.idea, description: e.target.value}})}
                                required
                            />
                            <TextArea 
                                label="مدل درآمدی"
                                value={editingIdea.idea.revenueModel}
                                onChange={(e) => setEditingIdea({...editingIdea, idea: {...editingIdea.idea, revenueModel: e.target.value}})}
                                required
                                className="min-h-[80px]"
                            />
                            
                            <div className="mt-6 flex justify-end gap-3">
                                <Button type="button" variant="secondary" onClick={() => setEditingIdea(null)}>
                                    انصراف
                                </Button>
                                <Button type="submit">
                                    ذخیره تغییرات
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
