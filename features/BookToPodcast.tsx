import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input, Select } from '../components/Input';
import { AdvancedSettings } from '../components/AdvancedSettings';
import { generateTextContent, generatePodcastAudio } from '../services/geminiService';

interface Props {
  onResult: (text: string, audioBuffer?: ArrayBuffer) => void;
}

export const BookToPodcast: React.FC<Props> = ({ onResult }) => {
  const [bookTitle, setBookTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [tone, setTone] = useState('Conversational');
  
  // Advanced Settings
  const [length, setLength] = useState('Medium');
  const [detail, setDetail] = useState('Detailed');

  const [loading, setLoading] = useState(false);
  const [generatingAudio, setGeneratingAudio] = useState(false);
  
  const [currentScriptText, setCurrentScriptText] = useState<string | null>(null);

  // Load Saved Inputs
  useEffect(() => {
    const saved = localStorage.getItem('ideaz_podcast_inputs');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.bookTitle) setBookTitle(parsed.bookTitle);
            if (parsed.author) setAuthor(parsed.author);
            if (parsed.tone) setTone(parsed.tone);
            if (parsed.length) setLength(parsed.length);
            if (parsed.detail) setDetail(parsed.detail);
        } catch(e) {}
    }
  }, []);

  // Save Inputs on Change
  useEffect(() => {
    localStorage.setItem('ideaz_podcast_inputs', JSON.stringify({ bookTitle, author, tone, length, detail }));
  }, [bookTitle, author, tone, length, detail]);

  const tones = [
    { value: 'Conversational', label: 'گفتگوی صمیمی (Conversational)' },
    { value: 'Storytelling', label: 'روایی و داستانی (Storytelling)' },
    { value: 'Educational', label: 'آموزشی و جدی (Educational)' },
    { value: 'Review/Critique', label: 'نقد و بررسی (Critical)' },
  ];

  const handleGenerateScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle) return;

    setLoading(true);
    setCurrentScriptText(null);
    try {
      const prompt = `
      Summarize the book "${bookTitle}" ${author ? `by ${author}` : ''} and convert it into a podcast script.
      Tone: ${tone}.
      
      OUTPUT SETTINGS:
      - Script Length: ${length}
      - Detail Level: ${detail}
      
      CRITICAL: You MUST return the result ONLY as a valid JSON object. Do not add any markdown formatting like \`\`\`json.
      
      JSON Structure:
      {
        "bookTitle": "${bookTitle}",
        "episodeTitle": "Catchy title for the podcast episode",
        "hostStyle": "Description of the host's persona",
        "summary": "A concise summary of the book",
        "keyPoints": ["Key takeaway 1", "Key takeaway 2", "Key takeaway 3", "Key takeaway 4"],
        "script": "The full podcast script text in Persian. Include Host dialogue. Script should be ${length}.",
        "distributionChannels": ["Platform 1", "Platform 2"]
      }
      
      Ensure all text values are in Persian.
      `;
      
      const result = await generateTextContent(prompt);
      
      try {
          const cleanResult = result.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanResult);
          if (parsed.script) {
              setCurrentScriptText(parsed.script);
          }
          onResult(cleanResult);
      } catch (e) {
          console.error("JSON Parse Error in component", e);
          onResult(result);
      }

    } catch (err) {
      console.error(err);
      onResult('متاسفانه خطایی در تولید متن رخ داد.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAudio = async () => {
    if (!currentScriptText) return;
    
    setGeneratingAudio(true);
    try {
      const cleanText = currentScriptText.replace(/[*#]/g, '');
      const audioBuffer = await generatePodcastAudio(cleanText);
      onResult(JSON.stringify({ script: currentScriptText, isRefreshedAudio: true }), audioBuffer);
    } catch (err) {
        console.error(err);
        alert("خطا در تولید صدا. ممکن است متن خیلی طولانی باشد.");
    } finally {
        setGeneratingAudio(false);
    }
  };

  return (
    <Card title="کتاب به پادکست" description="خلاصه کردن کتاب و تبدیل آن به یک فایل صوتی پادکست حرفه‌ای.">
      <form onSubmit={handleGenerateScript}>
        <Input 
          label="نام کتاب" 
          placeholder="مثال: عادت‌های اتمی" 
          value={bookTitle}
          onChange={(e) => setBookTitle(e.target.value)}
          required
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
             <Input 
                label="نام نویسنده (اختیاری)" 
                placeholder="مثال: جیمز کلیر" 
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="mb-0"
             />
             <Select 
                label="سبک روایت پادکست"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                options={tones}
                className="mb-0"
             />
        </div>

        <AdvancedSettings 
            length={length} setLength={setLength}
            detail={detail} setDetail={setDetail}
        />
        
        <div className="mt-2 flex flex-col gap-3">
          <Button type="submit" isLoading={loading} className="w-full">
            ۱. طراحی و تولید اسکریپت
          </Button>
          
          {currentScriptText && (
            <Button 
                type="button" 
                variant="secondary" 
                onClick={handleGenerateAudio} 
                isLoading={generatingAudio}
                className="w-full"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
                </svg>
                ۲. تبدیل اسکریپت به صدا
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
};