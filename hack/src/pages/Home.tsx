import React, { useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonTextarea,
} from '@ionic/react';

interface EmotionCategory {
  name: string;
  emojis: {
    emoji: string;
    label: string;
    value: number;
  }[];
}

const emotionCategories: EmotionCategory[] = [
  {
    name: 'Energy',
    emojis: [
      { emoji: '😴', label: 'Drained', value: 1 },
      { emoji: '🥱', label: 'Tired', value: 2 },
      { emoji: '😐', label: 'Neutral', value: 3 },
      { emoji: '🙂', label: 'Energized', value: 4 },
      { emoji: '⚡', label: 'Hyped', value: 5 },
    ],
  },
  {
    name: 'Happiness',
    emojis: [
      { emoji: '😭', label: 'Miserable', value: 1 },
      { emoji: '😞', label: 'Sad', value: 2 },
      { emoji: '😐', label: 'Neutral', value: 3 },
      { emoji: '🙂', label: 'Happy', value: 4 },
      { emoji: '🤩', label: 'Ecstatic', value: 5 },
    ],
  },
  {
    name: 'Calmness',
    emojis: [
      { emoji: '😰', label: 'Panicking', value: 1 },
      { emoji: '😟', label: 'Anxious', value: 2 },
      { emoji: '😐', label: 'Neutral', value: 3 },
      { emoji: '😌', label: 'Calm', value: 4 },
      { emoji: '🧘', label: 'Zen', value: 5 },
    ],
  },
  {
    name: 'Irritation',
    emojis: [
      { emoji: '😇', label: 'At peace', value: 1 },
      { emoji: '🙂', label: 'Slightly annoyed', value: 2 },
      { emoji: '😐', label: 'Neutral', value: 3 },
      { emoji: '😠', label: 'Mad', value: 4 },
      { emoji: '😡', label: 'Furious', value: 5 },
    ],
  },
  {
    name: 'Focus',
    emojis: [
      { emoji: '😵‍💫', label: 'Scattered', value: 1 },
      { emoji: '😕', label: 'Distracted', value: 2 },
      { emoji: '😐', label: 'Neutral', value: 3 },
      { emoji: '🤓', label: 'Focused', value: 4 },
      { emoji: '🧠', label: 'Sharp', value: 5 },
    ],
  },
];

const Home: React.FC = () => {
  const [selectedEmotions, setSelectedEmotions] = useState<Record<string, number>>({});
  const [currentCategory, setCurrentCategory] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [context, setContext] = useState('');

  const handleEmotionSelect = (category: string, value: number) => {
    setIsAnimating(true);
    setSelectedEmotions(prev => ({
      ...prev,
      [category]: value
    }));
    
    setTimeout(() => {
      if (currentCategory < emotionCategories.length - 1) {
        setCurrentCategory(prev => prev + 1);
      }
      setIsAnimating(false);
    }, 300);
  };

  const currentCategoryData = emotionCategories[currentCategory];
  const isComplete = Object.keys(selectedEmotions).length === emotionCategories.length;

  return (
    <IonPage className="outfit">
      <IonHeader className="bg-transparent">
        <IonToolbar className="px-4">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-black outfit">
                Insight
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <button className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                </svg>
              </button>
              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 dark:text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding outfit bg-gradient-to-b from-[#f0f9ff] to-white dark:from-gray-900 dark:to-gray-800">
        <div className="h-full flex items-center justify-center">
          <div className="w-full max-w-md bg-[#f8fafc] dark:bg-[#1a1a1a] rounded-3xl shadow-sm p-6">
            <div className="flex justify-center space-x-1.5 mb-8">
              {emotionCategories.map((_, index) => (
                <div
                  key={index}
                  className={`h-0.5 rounded-full transition-all duration-500 ${
                    index <= currentCategory ? 'bg-[#0ea5e9]' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                  style={{ width: `${100 / emotionCategories.length}%` }}
                />
              ))}
            </div>

            <div className={`flex flex-col items-center justify-center transition-opacity duration-300 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
              <h2 className="text-2xl font-medium text-gray-800 dark:text-gray-200 mb-8 tracking-tight">
                {currentCategoryData.name}
              </h2>
              
              <div className="grid grid-cols-5 gap-4 w-full">
                {currentCategoryData.emojis.map((emotion) => (
                  <button
                    key={emotion.label}
                    onClick={() => handleEmotionSelect(currentCategoryData.name, emotion.value)}
                    className={`group flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 ${
                      selectedEmotions[currentCategoryData.name] === emotion.value
                        ? 'scale-105'
                        : ''
                    }`}
                  >
                    <span className={`text-4xl mb-2 transition-transform duration-300 ${
                      selectedEmotions[currentCategoryData.name] === emotion.value
                        ? 'scale-105'
                        : 'group-hover:scale-105'
                    }`}>
                      {emotion.emoji}
                    </span>
                    <span className={`text-xs font-medium transition-colors duration-300 ${
                      selectedEmotions[currentCategoryData.name] === emotion.value
                        ? 'text-[#0ea5e9] dark:text-[#38bdf8]'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {emotion.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Context Input */}
            {isComplete && (
              <div className="mt-8 animate-fade-in">
                <IonTextarea
                  placeholder="Add any context or notes about how you're feeling..."
                  value={context}
                  onIonChange={e => setContext(e.detail.value!)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-gray-800 dark:text-gray-200 bg-[#f8fafc] dark:bg-[#1a1a1a] 
                    focus:border-[#0ea5e9] dark:focus:border-[#38bdf8] focus:ring-1 focus:ring-[#0ea5e9] dark:focus:ring-[#38bdf8] 
                    transition-all duration-200 placeholder-gray-400 dark:placeholder-gray-500"
                  rows={3}
                  autoGrow={true}
                  style={{
                    '--padding-start': '1rem',
                    '--padding-end': '1rem',
                    '--padding-top': '1rem',
                    '--padding-bottom': '1rem',
                    '--min-height': '100px',
                    '--background': 'transparent',
                    '--border-radius': '12px',
                    '--border-width': '1px',
                    '--border-style': 'solid',
                    '--border-color': 'var(--ion-color-medium)',
                  }}
                />
              </div>
            )}

            {isComplete && (
              <div className="mt-6 animate-fade-in">
                <button
                  className="w-full py-4 px-6 bg-[#0ea5e9] dark:bg-[#38bdf8] text-white rounded-xl font-medium text-base
                    hover:bg-[#0284c7] dark:hover:bg-[#0ea5e9] transition-all duration-300 transform hover:scale-[1.02]
                    active:scale-[0.98] shadow-sm"
                >
                  Save My Mood
                </button>
              </div>
            )}
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
