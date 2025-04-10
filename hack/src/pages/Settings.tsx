import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonIcon,
  useIonViewWillEnter,
} from '@ionic/react';
import { logOutOutline, moonOutline, trashOutline, sunnyOutline, contrastOutline } from 'ionicons/icons';
import { useIonRouter } from '@ionic/react';

type ThemePreference = 'light' | 'dark' | 'auto';

const Settings: React.FC = () => {
  const router = useIonRouter();
  const [themePreference, setThemePreference] = useState<ThemePreference>('auto');

  useIonViewWillEnter(() => {
    const savedTheme = localStorage.getItem('themePreference') as ThemePreference;
    if (savedTheme) {
      setThemePreference(savedTheme);
      applyTheme(savedTheme);
    } else {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setThemePreference('auto');
      document.documentElement.setAttribute('data-theme', systemPrefersDark ? 'dark' : 'light');
    }
  });

  const applyTheme = (theme: ThemePreference) => {
    if (theme === 'auto') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', systemPrefersDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    localStorage.setItem('themePreference', theme);
  };

  const handleThemeChange = (theme: ThemePreference) => {
    setThemePreference(theme);
    applyTheme(theme);
  };

  const handleLogout = () => {
    // for nigga nick
    router.push('/welcome');
  };

  const handleDeleteAccount = () => {
    // for nigga nick
    console.log('Delete account clicked');
  };

  return (
    <IonPage className="font-outfit">
      <IonHeader className="bg-transparent">
        <IonToolbar className="px-4">
          <div className="flex items-center justify-center w-full">
            <IonTitle className="text-xl font-medium text-[var(--ion-text-color)] outfit">Settings</IonTitle>
          </div>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding" style={{ '--background': 'var(--ion-background-color)' }}>
        <div className="max-w-md mx-auto">
          <div className="mb-8">
            <h2 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-4 px-4">APP SETTINGS</h2>
            <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden border border-[var(--ion-card-border-color)]">
              <div className="p-4 border-b border-[var(--ion-border-color)]">
                <h3 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-3">Theme</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => handleThemeChange('light')}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors duration-200 ${
                      themePreference === 'light' 
                        ? 'bg-[var(--ion-color-primary)]/10' 
                        : 'hover:bg-[var(--ion-color-light)]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <IonIcon icon={sunnyOutline} className="w-5 h-5 text-[var(--ion-color-medium)]" />
                      <span className="text-[var(--ion-text-color)] outfit">Light</span>
                    </div>
                    {themePreference === 'light' && (
                      <div className="w-2 h-2 rounded-full bg-[var(--ion-color-primary)]" />
                    )}
                  </button>

                  <button
                    onClick={() => handleThemeChange('dark')}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors duration-200 ${
                      themePreference === 'dark' 
                        ? 'bg-[var(--ion-color-primary)]/10' 
                        : 'hover:bg-[var(--ion-color-light)]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <IonIcon icon={moonOutline} className="w-5 h-5 text-[var(--ion-color-medium)]" />
                      <span className="text-[var(--ion-text-color)] outfit">Dark</span>
                    </div>
                    {themePreference === 'dark' && (
                      <div className="w-2 h-2 rounded-full bg-[var(--ion-color-primary)]" />
                    )}
                  </button>

                  <button
                    onClick={() => handleThemeChange('auto')}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors duration-200 ${
                      themePreference === 'auto' 
                        ? 'bg-[var(--ion-color-primary)]/10' 
                        : 'hover:bg-[var(--ion-color-light)]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <IonIcon icon={contrastOutline} className="w-5 h-5 text-[var(--ion-color-medium)]" />
                      <span className="text-[var(--ion-text-color)] outfit">Auto</span>
                    </div>
                    {themePreference === 'auto' && (
                      <div className="w-2 h-2 rounded-full bg-[var(--ion-color-primary)]" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-4 px-4">ACCOUNT</h2>
            <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden border border-[var(--ion-card-border-color)]">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-between p-4 border-b border-[var(--ion-border-color)] hover:bg-[var(--ion-color-light)] transition-colors duration-200"
              >
                <div className="flex items-center space-x-3">
                  <IonIcon icon={logOutOutline} className="w-5 h-5 text-[var(--ion-color-medium)]" />
                  <span className="text-[var(--ion-text-color)] outfit">Logout</span>
                </div>
              </button>

              <button
                onClick={handleDeleteAccount}
                className="w-full flex items-center justify-between p-4 hover:bg-[var(--ion-color-danger)]/10 transition-colors duration-200"
              >
                <div className="flex items-center space-x-3">
                  <IonIcon icon={trashOutline} className="w-5 h-5 text-[var(--ion-color-danger)]" />
                  <span className="text-[var(--ion-color-danger)] outfit">Delete Account</span>
                </div>
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-4 px-4">ABOUT</h2>
            <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden border border-[var(--ion-card-border-color)]">
              <div className="p-4">
                <div className="text-center">
                  <h3 className="text-[var(--ion-text-color)] outfit mb-1">Insight</h3>
                  <p className="text-sm text-[var(--ion-color-medium)] outfit">Version 1.0.0</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Settings;
