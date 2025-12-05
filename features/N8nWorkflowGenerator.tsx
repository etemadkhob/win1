import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input, TextArea, Select } from '../components/Input';
import { AdvancedSettings } from '../components/AdvancedSettings';
import { generateTextContent } from '../services/geminiService';

interface Props {
  onResult: (text: string) => void;
}

export const N8nWorkflowGenerator: React.FC<Props> = ({ onResult }) => {
  const [goal, setGoal] = useState('');
  const [integrations, setIntegrations] = useState('');
  const [complexity, setComplexity] = useState('Intermediate');
  
  // Advanced Settings
  const [length, setLength] = useState('Medium');
  const [detail, setDetail] = useState('Step-by-Step');

  const [loading, setLoading] = useState(false);

  // Load Saved Inputs
  useEffect(() => {
    const saved = localStorage.getItem('ideaz_n8n_inputs');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.goal) setGoal(parsed.goal);
            if (parsed.integrations) setIntegrations(parsed.integrations);
            if (parsed.complexity) setComplexity(parsed.complexity);
            if (parsed.length) setLength(parsed.length);
            if (parsed.detail) setDetail(parsed.detail);
        } catch(e) {}
    }
  }, []);

  // Save Inputs on Change
  useEffect(() => {
    localStorage.setItem('ideaz_n8n_inputs', JSON.stringify({ goal, integrations, complexity, length, detail }));
  }, [goal, integrations, complexity, length, detail]);

  const complexities = [
    { value: 'Beginner', label: 'مقدماتی (ساده)' },
    { value: 'Intermediate', label: 'متوسط (چند مرحله‌ای)' },
    { value: 'Advanced', label: 'پیشرفته (شرطی و پیچیده)' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal) return;

    setLoading(true);
    try {
      const prompt = `
      Act as a Senior N8n Architect. Design a production-ready workflow for: "${goal}".
      ${integrations ? `Integrations: ${integrations}` : ''}
      Complexity: ${complexity}
      
      ARCHITECTURAL REQUIREMENTS:
      1. Trigger: Define the entry point (Webhook/Cron).
      2. Execution: The core logic.
      3. Output: Final response/action.
      4. Suggest 1-3 relevant Use Cases for this workflow.

      CRITICAL INSTRUCTION FOR "n8nJson":
      You must generate a VALID JSON object that can be directly imported into n8n.
      
      RULES FOR n8nJson:
      1. "nodes": Array of objects. Each MUST have: "parameters", "name", "type", "typeVersion": 1, "position": [x, y].
         - POSITIONING: You MUST calculate 'position' [x, y] coordinates for each node to ensure a clean visual layout from Left to Right. 
           Example: Node 1 at [100, 300], Node 2 at [350, 300], Node 3 at [600, 300]. Do not overlap nodes.
         - NODE TYPES: Use standard n8n node types. 
           Examples:
           - 'n8n-nodes-base.webhook'
           - 'n8n-nodes-base.cron'
           - 'n8n-nodes-base.set'
           - 'n8n-nodes-base.httpRequest'
           - 'n8n-nodes-base.googleSheets'
           - 'n8n-nodes-base.telegrambot'
           - 'n8n-nodes-base.if' (Switch/If)
           - 'n8n-nodes-base.switch'
           - 'n8n-nodes-base.merge'
           - 'n8n-nodes-base.function' (Javascript)
      
      2. "connections": This is the source of the "undefined reading '0'" error. You MUST follow this EXACT structure:
         {
           "SourceNodeName": {
             "main": [
               [
                 { "node": "TargetNodeName", "type": "main", "index": 0 }
               ]
             ]
           }
         }
         - Note the DOUBLE ARRAY [[ ... ]] inside "main". This is mandatory.
         - The keys in "connections" must match the "name" of nodes exactly.
         - Infer logical connections based on the workflow steps. Connect the Trigger to the next node, and so on.

      OUTPUT SETTINGS:
      - Description Length: ${length}
      - Technical Detail: ${detail}
      - Error Policy: Suggest a robust error policy (e.g., 'continueOnFail', 'stopWorkflow') and where to apply it.
      - Validation Logic: Define specific validation checks (e.g., 'Check if email exists').
      
      CRITICAL: Return ONLY a valid JSON Array. NO Markdown.
      
      JSON Structure:
      {
        "title": "Persian Title",
        "description": "Persian description",
        "trigger": "Trigger Node Name",
        "nodes": ["Node 1", "Node 2"],
        "connections": ["Node 1 -> Node 2"],
        "variables": [ { "name": "x", "type": "string", "description": "desc" } ],
        "steps": ["Step 1", "Step 2"],
        "errorPolicy": "Detailed error handling strategy",
        "validationLogic": "Detailed validation logic",
        "complexity": "Level",
        "useCases": ["Use Case 1", "Use Case 2"],
        "n8nJson": {
           "nodes": [ ... ],
           "connections": { ... }
        }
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
    <Card title="طراحی پیشرفته ورک‌فلو N8N" description="ساخت نقشه فنی اتوماسیون با استاندارد ۷ مرحله‌ای به همراه کد قابل ایمپورت (JSON).">
      <form onSubmit={handleSubmit}>
        <Input 
          label="هدف اتوماسیون (سناریو را کامل شرح دهید)" 
          placeholder="مثال: دریافت سفارش از سایت، ثبت در گوگل شیت و ارسال تلگرام." 
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          required
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
             <TextArea 
                label="سرویس‌های درگیر (اختیاری)" 
                placeholder="مثال: Google Sheets, Telegram, OpenAI, Slack..." 
                value={integrations}
                onChange={(e) => setIntegrations(e.target.value)}
                className="min-h-[60px]"
             />
             <Select 
                label="سطح پیچیدگی فنی"
                value={complexity}
                onChange={(e) => setComplexity(e.target.value)}
                options={complexities}
             />
        </div>

        <AdvancedSettings 
            length={length} setLength={setLength}
            detail={detail} setDetail={setDetail}
        />

        <div className="mt-2">
          <Button type="submit" isLoading={loading} className="w-full bg-gradient-to-r from-red-500 to-pink-600 hover:to-pink-700 shadow-red-500/30">
            طراحی معماری سیستم + کد JSON
          </Button>
        </div>
      </form>
    </Card>
  );
};