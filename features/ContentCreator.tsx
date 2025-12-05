import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input, Select } from '../components/Input';
import { AdvancedSettings } from '../components/AdvancedSettings';
import { generateTextContent } from '../services/geminiService';
import { Platform } from '../types';

interface Props {
  onResult: (text: string) => void;
}

export const ContentCreator: React.FC<Props> = ({ onResult }) => {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<Platform>(Platform.INSTAGRAM);
  const [tone, setTone] = useState('Friendly');
  
  // Advanced Settings
  const [length, setLength] = useState('Medium');
  const [detail, setDetail] = useState('Basic');

  const [loading, setLoading] = useState(false);

  // Load Saved Inputs
  useEffect(() => {
    const saved = localStorage.getItem('ideaz_content_inputs');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.topic) setTopic(parsed.topic);
            if (parsed.platform) setPlatform(parsed.platform);
            if (parsed.tone) setTone(parsed.tone);
            if (parsed.length) setLength(parsed.length);
            if (parsed.detail) setDetail(parsed.detail);
        } catch(e) {}
    }
  }, []);

  // Save Inputs on Change
  useEffect(() => {
    localStorage.setItem('ideaz_content_inputs', JSON.stringify({ topic, platform, tone, length, detail }));
  }, [topic, platform, tone, length, detail]);

  const tones = [
    { value: 'Friendly', label: 'صمیمی و دوستانه' },
    { value: 'Professional', label: 'رسمی و آموزشی' },
    { value: 'Viral/Hype', label: 'وایرال و پرهیجان' },
    { value: 'Storytelling', label: 'داستان‌سرا و احساسی' },
    { value: 'Humorous', label: 'طنز و فان' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) return;

    setLoading(true);
    try {
      const prompt = `
      Act as a social media strategist. Generate a content plan for:
      Topic: "${topic}"
      Platform: "${platform}"
      Tone: "${tone}"
      
      OUTPUT SETTINGS:
      - Content Length: ${length}
      - Detail Level: ${detail}
      
      Generate 4 distinct content ideas.
      
      CRITICAL: You MUST return the result ONLY as a valid JSON array. Do not add any markdown formatting like \`\`\`json.
      The JSON structure for each item must be:
      {
        "title": "Persian Title of the content",
        "format": "e.g. Reel, Story, Carousel, Post, Long Video",
        "captionOrScript": "A ${length} draft of the caption or script outline (in Persian)",
        "hashtags": ["#tag1", "#tag2", "#tag3"],
        "engagementTip": "A ${detail} tip to get more comments/likes"
      }
      `;

      const result = await generateTextContent(prompt);
      const cleanResult = result.replace(/```json/g, '').replace(/```/g, '').trim();
      onResult(cleanResult);
    } catch (err) {
      console.error(err);
      onResult('متاسفانه خطایی رخ داد. لطفا دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="تولید محتوا" description="ایده‌های خلاقانه برای یوتیوب، اینستاگرام و پادکست.">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
             <Input 
              label="موضوع محتوا" 
              placeholder="مثال: آموزش آشپزی، ارزهای دیجیتال..." 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
              className="mb-0"
            />
             <Select 
                label="پلتفرم مقصد"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                options={[
                    { value: Platform.INSTAGRAM, label: 'اینستاگرام (Instagram)' },
                    { value: Platform.YOUTUBE, label: 'یوتیوب (YouTube)' },
                    { value: Platform.PODCAST, label: 'پادکست (Podcast)' },
                ]}
                className="mb-0"
            />
        </div>
        
        <div className="mb-6">
            <Select 
                label="لحن و استایل محتوا"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                options={tones}
            />
        </div>

        <AdvancedSettings 
            length={length} setLength={setLength}
            detail={detail} setDetail={setDetail}
        />

        <div className="mt-2">
          <Button type="submit" isLoading={loading} className="w-full">
            ساخت تقویم محتوایی
          </Button>
        </div>
      </form>
    </Card>
  );
};