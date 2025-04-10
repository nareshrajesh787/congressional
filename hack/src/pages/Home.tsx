import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonTextarea,
  IonToast,
} from '@ionic/react';
import { Preferences } from '@capacitor/preferences';
import { LocalNotifications } from '@capacitor/local-notifications';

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
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [canSubmit, setCanSubmit] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  useEffect(() => {
    checkLastSubmission();
    scheduleNotifications();

    // Set up interval to update time remaining
    const interval = setInterval(() => {
      if (!canSubmit) {
        checkLastSubmission();
      }
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const checkLastSubmission = async () => {
    const { value } = await Preferences.get({ key: 'lastSubmission' });
    if (value) {
      const lastSubmission = new Date(value);
      const now = new Date();
      const diffInMinutes = (now.getTime() - lastSubmission.getTime()) / (1000 * 60);
      
      if (diffInMinutes < 30) {
        setCanSubmit(false);
        const remaining = Math.ceil(30 - diffInMinutes);
        setTimeRemaining(remaining);
      } else {
        setCanSubmit(true);
        setTimeRemaining(null);
      }
    } else {
      setCanSubmit(true);
      setTimeRemaining(null);
    }
  };

  const scheduleNotifications = async () => {
    try {
      // Check if we're in a browser environment
      if (window.matchMedia('(display-mode: browser)').matches) {
        if (!("Notification" in window)) {
          console.log("This browser does not support notifications");
          return;
        }

        if (Notification.permission !== "granted") {
          console.log("Notification permission not granted");
          return;
        }

        // Define notification times (9 AM, 5 PM, 8 PM)
        const notificationTimes = [
          { hour: 9, minute: 0 },  // 9 AM
          { hour: 17, minute: 0 }, // 5 PM
          { hour: 20, minute: 0 }  // 8 PM
        ];

        const now = new Date();

        // Schedule notifications for each time
        notificationTimes.forEach((time, index) => {
          const targetTime = new Date();
          targetTime.setHours(time.hour);
          targetTime.setMinutes(time.minute);
          targetTime.setSeconds(0);

          // If the target time has already passed today, schedule for tomorrow
          if (targetTime < now) {
            targetTime.setDate(targetTime.getDate() + 1);
          }

          const timeUntilNotification = targetTime.getTime() - now.getTime();
          
          setTimeout(() => {
            new Notification('Time to check in!', {
              body: 'How are you feeling right now?',
              icon: '/favicon.ico'
            });
            // Schedule the next day's notification
            scheduleNextDayNotification(time.hour, time.minute);
          }, timeUntilNotification);

          console.log(`Browser notification scheduled for ${time.hour}:${time.minute.toString().padStart(2, '0')} at:`, targetTime.toLocaleString());
        });
      } else {
        // Use Capacitor Local Notifications for native apps
        const permission = await LocalNotifications.requestPermissions();
        if (permission.display !== 'granted') {
          console.log('Notification permission not granted');
          return;
        }

        // Cancel any existing notifications
        await LocalNotifications.cancel({ notifications: [{ id: 1 }, { id: 2 }, { id: 3 }] });

        // Define notification times (9 AM, 5 PM, 8 PM)
        const notificationTimes = [
          { hour: 9, minute: 0, id: 1 },  // 9 AM
          { hour: 17, minute: 0, id: 2 }, // 5 PM
          { hour: 20, minute: 0, id: 3 }  // 8 PM
        ];

        const now = new Date();

        // Schedule notifications for each time
        for (const time of notificationTimes) {
          const targetTime = new Date();
          targetTime.setHours(time.hour);
          targetTime.setMinutes(time.minute);
          targetTime.setSeconds(0);

          // If the target time has already passed today, schedule for tomorrow
          if (targetTime < now) {
            targetTime.setDate(targetTime.getDate() + 1);
          }

          await LocalNotifications.schedule({
            notifications: [
              {
                id: time.id,
                title: 'Time to check in!',
                body: 'How are you feeling right now?',
                schedule: {
                  at: targetTime,
                  allowWhileIdle: true,
                  repeats: true,
                  every: 'day'
                },
                sound: 'default',
                smallIcon: 'ic_launcher_foreground',
                iconColor: '#488AFF',
              },
            ],
          });

          console.log(`Native notification scheduled for ${time.hour}:${time.minute.toString().padStart(2, '0')} at:`, targetTime.toLocaleString());
        }
      }
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  };

  // Helper function for browser notifications to schedule next day
  const scheduleNextDayNotification = (hour: number, minute: number) => {
    const targetTime = new Date();
    targetTime.setDate(targetTime.getDate() + 1);
    targetTime.setHours(hour);
    targetTime.setMinutes(minute);
    targetTime.setSeconds(0);

    const timeUntilNotification = targetTime.getTime() - new Date().getTime();
    
    setTimeout(() => {
      new Notification('Time to check in!', {
        body: 'How are you feeling right now?',
        icon: '/favicon.ico'
      });
      // Schedule the next day's notification
      scheduleNextDayNotification(hour, minute);
    }, timeUntilNotification);
  };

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

    // Reset form
    setSelectedEmotions({});
    setContext('');
    setShowToast(true);
    setToastMessage('Mood saved successfully!');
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
    <IonPage className="font-outfit">
      <IonHeader className="bg-transparent">
        <IonToolbar className="px-4">
          <div className="flex items-center justify-center w-full">
            <IonTitle className="text-xl font-medium text-[var(--ion-text-color)] outfit">Insight</IonTitle>
          </div>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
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
                <div className={`p-6 transition-opacity duration-150 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
                  <h3 className="text-xl font-medium text-[var(--ion-text-color)] outfit mb-6 text-center">
                    {currentCategoryData.name}
                  </h3>
                  
                  <div className="grid grid-cols-5 gap-2">
                    {currentCategoryData.emojis.map((emotion) => (
                      <button
                        key={emotion.label}
                        onClick={() => handleEmotionSelect(currentCategoryData.name, emotion.value)}
                        disabled={isAnimating}
                        className={`group flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-150 ${
                          selectedEmotions[currentCategoryData.name] === emotion.value
                            ? 'scale-105'
                            : ''
                        }`}
                      >
                        <span className={`text-3xl mb-1 transition-transform duration-150 ${
                          selectedEmotions[currentCategoryData.name] === emotion.value
                            ? 'scale-105'
                            : 'group-hover:scale-105'
                        }`}>
                          {emotion.emoji}
                        </span>
                        <span className={`text-[10px] font-medium transition-colors duration-150 outfit ${
                          selectedEmotions[currentCategoryData.name] === emotion.value
                            ? 'text-[var(--ion-color-primary)]'
                            : 'text-[var(--ion-color-medium)]'
                        }`}>
                          {emotion.label}
                        </span>
                      </button>
                    ))}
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
                    style={{
                      '--padding-start': '1rem',
                      '--padding-end': '1rem',
                      '--padding-top': '1rem',
                      '--padding-bottom': '1rem',
                      '--min-height': '100px',
                      '--background': 'var(--ion-item-background)',
                      '--border-radius': '12px',
                      '--border-width': '1px',
                      '--border-style': 'solid',
                      '--border-color': 'var(--ion-border-color)',
                      '--color': 'var(--ion-text-color)',
                      '--placeholder-color': 'var(--ion-color-medium)',
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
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
      </IonContent>

      <IonToast
        isOpen={showToast}
        onDidDismiss={() => setShowToast(false)}
        message={toastMessage}
        duration={3000}
        position="bottom"
        color="primary"
      />
    </IonPage>
  );
};

export default Home;
