import React, { useState } from 'react';
import { IonButton, IonTextarea } from '@ionic/react';
import { Preferences } from '@capacitor/preferences';

interface EmotionCategory {
  label: string;
  emoji: string;
  values: {
    value: number;
    label: string;
    emoji: string;
  }[];
}

export const emotionCategories: EmotionCategory[] = [
  {
    label: 'Mood',
    emoji: '😊',
    values: [
      { value: 1, label: 'Very Sad', emoji: '😭' },
      { value: 2, label: 'Sad', emoji: '😞' },
      { value: 3, label: 'Neutral', emoji: '😐' },
      { value: 4, label: 'Happy', emoji: '🙂' },
      { value: 5, label: 'Very Happy', emoji: '🤩' }
    ]
  },
  {
    label: 'Energy',
    emoji: '⚡',
    values: [
      { value: 1, label: 'Exhausted', emoji: '😴' },
      { value: 2, label: 'Tired', emoji: '🥱' },
      { value: 3, label: 'Normal', emoji: '😐' },
      { value: 4, label: 'Energetic', emoji: '🙂' },
      { value: 5, label: 'Hyper', emoji: '⚡' }
    ]
  },
  {
    label: 'Stress',
    emoji: '😤',
    values: [
      { value: 1, label: 'Very Calm', emoji: '😌' },
      { value: 2, label: 'Calm', emoji: '🙂' },
      { value: 3, label: 'Normal', emoji: '😐' },
      { value: 4, label: 'Stressed', emoji: '😠' },
      { value: 5, label: 'Very Stressed', emoji: '😡' }
    ]
  },
  {
    label: 'Focus',
    emoji: '🧠',
    values: [
      { value: 1, label: 'Very Distracted', emoji: '😵' },
      { value: 2, label: 'Distracted', emoji: '😕' },
      { value: 3, label: 'Normal', emoji: '😐' },
      { value: 4, label: 'Focused', emoji: '🤔' },
      { value: 5, label: 'Very Focused', emoji: '🧠' }
    ]
  }
];

interface EmojiPickerProps {
  onEmotionsSelected: (emotions: Record<string, number>) => void;
  detectedEmotions?: Record<string, number>;
}

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onEmotionsSelected, detectedEmotions = {} }) => {
  const [selectedEmotions, setSelectedEmotions] = useState<Record<string, number>>(detectedEmotions || {});
  const [currentCategory, setCurrentCategory] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [context, setContext] = useState('');
  const [canSubmit, setCanSubmit] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  const handleEmotionSelect = (category: string, value: number) => {
    if (isAnimating) return;

    setIsAnimating(true);
    const newSelectedEmotions = {
      ...selectedEmotions,
      [category]: value
    };
    setSelectedEmotions(newSelectedEmotions);

    const isLastCategory = Object.keys(newSelectedEmotions).length === emotionCategories.length;
    
    setTimeout(() => {
      if (!isLastCategory) {
        setCurrentCategory(prev => prev + 1);
      }
      setIsAnimating(false);
    }, 150);
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;

    const now = new Date();
    await Preferences.set({
      key: 'lastSubmission',
      value: now.toISOString()
    });

    onEmotionsSelected(selectedEmotions);

    // Reset form
    setSelectedEmotions({});
    setContext('');
    setCanSubmit(false);
    setTimeRemaining(30);

    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev && prev <= 1) {
          clearInterval(interval);
          setCanSubmit(true);
          return 0;
        }
        return prev ? prev - 1 : 0;
      });
    }, 60000);
  };

  const currentCategoryData = emotionCategories[currentCategory];
  const isComplete = Object.keys(selectedEmotions).length === emotionCategories.length;

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-8">
        <h2 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-4 px-4">PROGRESS</h2>
        <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden p-4">
          <div className="flex justify-center space-x-1.5">
            {emotionCategories.map((_, index) => (
              <div
                key={index}
                className={`h-0.5 rounded-full transition-all duration-500 ${
                  index <= currentCategory ? 'bg-[var(--ion-color-primary)]' : 'bg-[var(--ion-color-light)]'
                }`}
                style={{ width: `${100 / emotionCategories.length}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-4 px-4">CURRENT MOOD</h2>
        <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden relative">
          {!canSubmit && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
              <div className="text-center p-6">
                <h3 className="text-xl font-medium text-white outfit mb-2">Time Remaining</h3>
                <p className="text-4xl font-bold text-white outfit">{timeRemaining} minutes</p>
                <p className="text-sm text-white/80 outfit mt-2">Please wait before submitting again</p>
              </div>
            </div>
          )}

          {!isComplete && (
            <div className="p-6">
              <div className={`p-6 transition-opacity duration-150 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
                <h3 className="text-xl font-medium text-[var(--ion-text-color)] outfit mb-6 text-center">
                  {currentCategoryData.label}
                </h3>
                
                <div className="grid grid-cols-5 gap-2">
                  {currentCategoryData.values.map((emotion) => (
                    <button
                      key={emotion.label}
                      onClick={() => handleEmotionSelect(currentCategoryData.label, emotion.value)}
                      disabled={isAnimating}
                      className={`group flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-150 ${
                        selectedEmotions[currentCategoryData.label] === emotion.value
                          ? 'scale-105'
                          : ''
                      }`}
                    >
                      <span className={`text-3xl mb-1 transition-transform duration-150 ${
                        selectedEmotions[currentCategoryData.label] === emotion.value
                          ? 'scale-105'
                          : 'group-hover:scale-105'
                      }`}>
                        {emotion.emoji}
                      </span>
                      <span className={`text-[10px] font-medium transition-colors duration-150 outfit ${
                        selectedEmotions[currentCategoryData.label] === emotion.value
                          ? 'text-[var(--ion-color-primary)]'
                          : 'text-[var(--ion-color-medium)]'
                      }`}>
                        {emotion.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {isComplete && (
            <div className="p-6 transition-all duration-300 ease-in-out">
              <h3 className="text-xl font-medium text-[var(--ion-text-color)] outfit mb-4 text-center">
                Add Context
              </h3>
              <IonTextarea
                placeholder="Add any context or notes about how you're feeling..."
                value={context}
                onIonChange={e => setContext(e.detail.value!)}
                className="w-full rounded-xl border border-[var(--ion-border-color)] p-4 text-[var(--ion-text-color)] bg-[var(--ion-item-background)] 
                  focus:border-[var(--ion-color-primary)] focus:ring-1 focus:ring-[var(--ion-color-primary)]
                  transition-all duration-200 placeholder-[var(--ion-color-medium)] outfit"
                rows={3}
                autoGrow={true}
              />
            </div>
          )}
        </div>
      </div>

      {isComplete && (
        <div className="mb-8">
          <button
            onClick={handleSubmit}
            className={`w-full py-4 px-6 rounded-xl font-medium text-base outfit transition-all duration-300 transform
              ${canSubmit 
                ? 'bg-[var(--ion-color-primary)] text-[var(--ion-color-primary-contrast)] hover:bg-[var(--ion-color-primary-shade)] hover:scale-[1.02] active:scale-[0.98] shadow-sm'
                : 'bg-[var(--ion-color-medium)] text-[var(--ion-color-medium-contrast)] cursor-not-allowed'
              }`}
            disabled={!canSubmit}
          >
            {canSubmit ? 'Save My Mood' : `Please wait ${timeRemaining} minutes`}
          </button>
        </div>
      )}
    </div>
  );
};

export default EmojiPicker; 