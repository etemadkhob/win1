import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const Input: React.FC<InputProps> = ({ label, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-2 mb-4">
      {label && <label className="text-stone-700 dark:text-stone-300 font-medium mr-1">{label}</label>}
      <input 
        className={`w-full px-4 py-3 rounded-xl border-2 border-primary-200 dark:border-stone-600 bg-primary-50 dark:bg-stone-900 focus:border-primary-500 focus:bg-white dark:focus:bg-stone-800 outline-none transition-colors duration-200 text-stone-800 dark:text-stone-100 placeholder-primary-300 dark:placeholder-stone-600 ${className}`}
        {...props}
      />
    </div>
  );
};

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
}

export const TextArea: React.FC<TextAreaProps> = ({ label, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-2 mb-4">
      <label className="text-stone-700 dark:text-stone-300 font-medium mr-1">{label}</label>
      <textarea 
        className={`w-full px-4 py-3 rounded-xl border-2 border-primary-200 dark:border-stone-600 bg-primary-50 dark:bg-stone-900 focus:border-primary-500 focus:bg-white dark:focus:bg-stone-800 outline-none transition-colors duration-200 text-stone-800 dark:text-stone-100 placeholder-primary-300 dark:placeholder-stone-600 min-h-[120px] resize-y ${className}`}
        {...props}
      />
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({ label, options, className = '', ...props }) => {
    return (
        <div className="flex flex-col gap-2 mb-4">
            <label className="text-stone-700 dark:text-stone-300 font-medium mr-1">{label}</label>
            <div className="relative">
                <select 
                    className={`w-full px-4 py-3 rounded-xl border-2 border-primary-200 dark:border-stone-600 bg-primary-50 dark:bg-stone-900 focus:border-primary-500 focus:bg-white dark:focus:bg-stone-800 outline-none transition-colors duration-200 text-stone-800 dark:text-stone-100 appearance-none ${className}`}
                    {...props}
                >
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-primary-500">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                </div>
            </div>
        </div>
    );
};