import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextArea, Select } from '../components/Input';
import { AdvancedSettings } from '../components/AdvancedSettings';
import { generateTextContent } from '../services/geminiService';

interface Props {
  onResult: (text: string) => void;
}

export const BusinessIdeaGenerator: React.FC<Props> = ({ onResult }) => {
  const [industry, setIndustry] = useState('Digital Marketing');
  const [tone, setTone] = useState('Professional');
  const [skills, setSkills] = useState('');
  
  // Advanced Settings
  const [length, setLength] = useState('Medium');
  const [detail, setDetail] = useState('Detailed');
  
  const [loading, setLoading] = useState(false);

  // Load Saved Inputs
  useEffect(() => {
    const saved = localStorage.getItem('ideaz_business_inputs');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.industry) setIndustry(parsed.industry);
            if (parsed.tone) setTone(parsed.tone);
            if (parsed.skills) setSkills(parsed.skills);
            if (parsed.length) setLength(parsed.length);
            if (parsed.detail) setDetail(parsed.detail);
        } catch(e) {}
    }
  }, []);

  // Save Inputs on Change
  useEffect(() => {
    localStorage.setItem('ideaz_business_inputs', JSON.stringify({ industry, tone, skills, length, detail }));
  }, [industry, tone, skills, length, detail]);

  const industries = [
    { value: 'Digital Marketing', label: 'بازاریابی دیجیتال و سئو' },
    { value: 'E-commerce', label: 'فروشگاه اینترنتی و آنلاین شاپ' },
    { value: 'Content Creation', label: 'تولید محتوا و بلاگری' },
    { value: 'Software & AI', label: 'برنامه‌نویسی و هوش مصنوعی' },
    { value: 'Health & Fitness', label: 'سلامت، تناسب اندام و ورزش' },
    { value: 'Education', label: 'آموزش و تدریس آنلاین' },
    { value: 'Handmade Crafts', label: 'هنر و صنایع دستی' },
    { value: 'Food & Beverage', label: 'غذا، کافه و رستوران' },
    { value: 'Consulting', label: 'مشاوره و کوچینگ' },
    { value: 'Real Estate', label: 'املاک و مستغلات' },
  ];

  const tones = [
    { value: 'Professional', label: 'رسمی و حرفه‌ای' },
    { value: 'Friendly', label: 'صمیمی و دوستانه' },
    { value: 'Motivational', label: 'انگیزشی و پرانرژی' },
    { value: 'Luxury', label: 'لوکس و باکلاس' },
    { value: 'Humorous', label: 'طنز و سرگرم‌کننده' },
    { value: 'Minimalist', label: 'ساده و مینیمال' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!industry) return;

    setLoading(true);
    try {
      const prompt = `
      Act as a generic business consultant. Generate 4 unique and profitable business ideas for the industry: "${industry}".
      Tone of voice: ${tone}.
      ${skills ? `Consider these user skills/resources: ${skills}` : ''}
      
      OUTPUT SETTINGS:
      - Description Length: ${length}
      - Detail Level: ${detail}
      
      CRITICAL: You MUST return the result ONLY as a valid JSON array. Do not add any markdown formatting like \`\`\`json. 
      The JSON structure for each item must be:
      {
        "title": "Persian Title",
        "description": "Persian description (${length} length)",
        "revenueModel": "Persian explanation of how it makes money",
        "steps": ["Step 1", "Step 2", "Step 3"],
        "potential": "High/Medium/Steady",
        "targetMarkets": ["Website 1", "Platform 2", "Physical Location"] // Suggest where to sell or find customers
      }
      
      Ensure all text values inside the JSON are in Persian language.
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
    <Card title="ساخت ایده کسب و کار" description="با انتخاب حوزه و لحن دلخواه، ایده‌های بیزنس حرفه‌ای دریافت کنید.">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select 
                label="حوزه فعالیت (صنعت)"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                options={industries}
            />
            <Select 
                label="لحن و سبک پاسخ"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                options={tones}
            />
        </div>
        
        <TextArea 
          label="مهارت‌ها یا منابع خاص شما (اختیاری)" 
          placeholder="مثال: من ۵۰ میلیون تومان سرمایه دارم و به عکاسی مسلط هستم..." 
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          className="mb-6"
        />

        <AdvancedSettings 
            length={length} setLength={setLength}
            detail={detail} setDetail={setDetail}
        />

        <div className="mt-2">
          <Button type="submit" isLoading={loading} className="w-full">
            تولید ایده‌های تجاری هوشمند
          </Button>
        </div>
      </form>
    </Card>
  );
};