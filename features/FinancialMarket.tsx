import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export const FinancialMarket: React.FC = () => {
  // Default values approximating current market to make UI look active
  const [dollarPrice, setDollarPrice] = useState<string>('60000');
  const [ouncePrice, setOuncePrice] = useState<string>('2500');
  const [dirhamPrice, setDirhamPrice] = useState<string>('16400');
  const [bubble, setBubble] = useState<string>('0');
  
  const [prediction, setPrediction] = useState<number | null>(null);

  // Formatting helpers
  const formatNumber = (num: string) => Number(num).toLocaleString('fa-IR');
  
  const handleCalculate = () => {
    const d = parseFloat(dollarPrice.replace(/,/g, ''));
    const o = parseFloat(ouncePrice.replace(/,/g, ''));
    
    if (!d || !o) return;

    // Formula: (Ounce * Dollar) / 41.46
    const result = (o * d) / 41.46;
    setPrediction(result);
  };

  const openTgju = () => {
    window.open('https://www.tgju.org/profile/geram18', '_blank');
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Live Market Dashboard (Simulated/Manual) */}
      <Card title="تابلو قیمت‌ها و محاسبه‌گر طلا" description="تحلیل قیمت طلا، دلار و حباب سکه بر اساس فرمول‌های بازار.">
        
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-6 flex items-start gap-3">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-600 dark:text-amber-400 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
             <div>
                 <h4 className="font-bold text-amber-800 dark:text-amber-300 text-sm">راهنمای دریافت نرخ لحظه‌ای</h4>
                 <p className="text-sm text-amber-700/80 dark:text-amber-400/80 mt-1 leading-relaxed">
                     به دلیل محدودیت‌های بانکی و امنیتی مرورگر، امکان دریافت خودکار قیمت‌ها وجود ندارد. لطفا نرخ‌های لحظه‌ای را از سایت TGJU مشاهده کرده و در کادرهای زیر وارد کنید.
                 </p>
                 <button onClick={openTgju} className="mt-2 text-xs font-bold text-amber-600 dark:text-amber-400 underline hover:text-amber-800">
                    مشاهده قیمت‌ها در TGJU.org
                 </button>
             </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* Dollar Input */}
            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border-2 border-primary-100 dark:border-stone-700 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-16 h-16 bg-green-500/10 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150"></div>
                <label className="text-xs font-bold text-stone-500 dark:text-stone-400 block mb-2">قیمت دلار (تومان)</label>
                <div className="flex items-center gap-2">
                    <span className="text-green-500 font-bold">$</span>
                    <input 
                        type="number" 
                        value={dollarPrice}
                        onChange={(e) => setDollarPrice(e.target.value)}
                        className="w-full bg-transparent text-xl font-black text-stone-800 dark:text-stone-100 outline-none"
                    />
                </div>
            </div>

            {/* Ounce Input */}
            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border-2 border-primary-100 dark:border-stone-700 shadow-sm relative overflow-hidden group">
                 <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-500/10 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150"></div>
                <label className="text-xs font-bold text-stone-500 dark:text-stone-400 block mb-2">انس جهانی طلا ($)</label>
                <div className="flex items-center gap-2">
                    <span className="text-yellow-500 font-bold">OZ</span>
                    <input 
                        type="number" 
                        value={ouncePrice}
                        onChange={(e) => setOuncePrice(e.target.value)}
                        className="w-full bg-transparent text-xl font-black text-stone-800 dark:text-stone-100 outline-none"
                    />
                </div>
            </div>

            {/* Dirham Input */}
            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border-2 border-primary-100 dark:border-stone-700 shadow-sm relative overflow-hidden group">
                 <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/10 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150"></div>
                <label className="text-xs font-bold text-stone-500 dark:text-stone-400 block mb-2">درهم امارات (تومان)</label>
                <div className="flex items-center gap-2">
                    <span className="text-purple-500 font-bold">AED</span>
                    <input 
                        type="number" 
                        value={dirhamPrice}
                        onChange={(e) => setDirhamPrice(e.target.value)}
                        className="w-full bg-transparent text-xl font-black text-stone-800 dark:text-stone-100 outline-none"
                    />
                </div>
            </div>

            {/* Bubble Input */}
            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border-2 border-primary-100 dark:border-stone-700 shadow-sm relative overflow-hidden group">
                 <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/10 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150"></div>
                <label className="text-xs font-bold text-stone-500 dark:text-stone-400 block mb-2">حباب سکه (تومان)</label>
                <div className="flex items-center gap-2">
                    <span className="text-red-500 font-bold">B</span>
                    <input 
                        type="number" 
                        value={bubble}
                        onChange={(e) => setBubble(e.target.value)}
                        className="w-full bg-transparent text-xl font-black text-stone-800 dark:text-stone-100 outline-none"
                    />
                </div>
            </div>
        </div>

        <div className="flex justify-center">
            <Button onClick={handleCalculate} className="w-full md:w-auto min-w-[200px] text-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                محاسبه پیش‌بینی
            </Button>
        </div>
      </Card>

      {/* Prediction Result */}
      {prediction && (
          <div className="bg-gradient-to-br from-stone-800 to-black rounded-3xl p-8 shadow-2xl border-2 border-yellow-500/30 text-center relative overflow-hidden animate-fadeIn">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent opacity-50"></div>
              
              <h3 className="text-stone-400 font-bold uppercase tracking-widest text-sm mb-4">نتیجه فرمول (طلای ۱۸ عیار)</h3>
              
              <div className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 mb-6 font-mono dir-ltr">
                  {Math.round(prediction).toLocaleString('fa-IR')} <span className="text-xl text-stone-500">تومان</span>
              </div>

              <div className="inline-block bg-stone-800/80 backdrop-blur rounded-xl border border-stone-700 p-4">
                  <p className="text-stone-300 text-sm mb-2">فرمول محاسبه:</p>
                  <code className="text-yellow-500 font-mono text-lg dir-ltr block">
                      ( {ouncePrice} × {dollarPrice} ) ÷ 41.46
                  </code>
              </div>

              <div className="mt-8 text-stone-500 text-xs">
                  * این محاسبه بر اساس فرمول استاندارد طلای آب‌شده در بازار تهران است. قیمت نهایی در ۱۵ روز آینده به نوسانات لحظه‌ای دلار و انس وابسته است.
              </div>
          </div>
      )}
    </div>
  );
};
