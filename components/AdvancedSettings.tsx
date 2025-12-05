import React, { useState } from 'react';
import { Select } from './Input';

interface Props {
  length: string;
  setLength: (val: string) => void;
  detail: string;
  setDetail: (val: string) => void;
}

export const AdvancedSettings: React.FC<Props> = ({ length, setLength, detail, setDetail }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-primary-200 dark:border-stone-700 rounded-xl bg-primary-50/50 dark:bg-stone-900/50 overflow-hidden mb-6 transition-colors">
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-sm font-bold text-stone-700 dark:text-stone-300 hover:bg-primary-100 dark:hover:bg-stone-800 transition-colors"
      >
        <span className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.532 1.532 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.532 1.532 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
            </svg>
            تنظیمات پیشرفته (طول و جزئیات محتوا)
        </span>
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      
      {isOpen && (
        <div className="p-4 pt-0 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
            <Select 
                label="طول پاسخ"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                options={[
                    { value: 'Short', label: 'کوتاه و مختصر' },
                    { value: 'Medium', label: 'متوسط (پیش‌فرض)' },
                    { value: 'Long', label: 'طولانی و جامع' },
                ]}
                className="bg-white dark:bg-stone-800 mb-0"
            />
            <Select 
                label="میزان جزئیات"
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                options={[
                    { value: 'Basic', label: 'کلیات و مفاهیم اصلی' },
                    { value: 'Detailed', label: 'دقیق با جزئیات اجرایی' },
                    { value: 'Step-by-Step', label: 'گام‌به‌گام و آموزشی' },
                ]}
                className="bg-white dark:bg-stone-800 mb-0"
            />
        </div>
      )}
    </div>
  );
};