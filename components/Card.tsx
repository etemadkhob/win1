import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, description }) => {
  return (
    <div className={`bg-white dark:bg-stone-800 rounded-3xl p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-primary-200 dark:border-stone-700 transition-colors duration-300 ${className}`}>
      {(title || description) && (
        <div className="mb-6 border-b border-primary-100 dark:border-stone-700 pb-4">
          {title && <h2 className="text-2xl font-bold text-stone-800 dark:text-stone-100 mb-2">{title}</h2>}
          {description && <p className="text-stone-500 dark:text-stone-400">{description}</p>}
        </div>
      )}
      {children}
    </div>
  );
};