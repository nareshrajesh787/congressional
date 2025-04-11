import React, { useState, useEffect } from 'react';
import { IonContent, IonPage, IonText, IonInput, useIonLoading } from '@ionic/react';
import { ThemeService } from '../services/theme';
import { useHistory } from 'react-router';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { SecureStoragePlugin } from 'capacitor-secure-storage-plugin'; // Correct import

const LoginPage: React.FC = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [isFocused, setIsFocused] = useState({ email: false, password: false });
  const history = useHistory();
  const [presentLoading, dismissLoading] = useIonLoading();

  useEffect(() => {
    ThemeService.initializeTheme();
  }, []);

  const handleInputChange = (event: any) => {
    const { name, value } = event.target;
    setCredentials(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    presentLoading({
      message: 'Logging in...',
      duration: 0,
    });

    try {
      const response = await CapacitorHttp.request({
        method: 'POST',
        url: 'https://backend.zayaan.adiavi.com/auth/login', // Replace with your actual API URL
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json, text/plain',
        },
        data: credentials,
      });

      const data = response.data;

      if (response.status === 200 && data.accessToken && data.refreshToken) {
        // Store tokens securely
        if (Capacitor.isNativePlatform()) {
          await SecureStoragePlugin.set({ key: 'accessToken', value: data.accessToken });
          await SecureStoragePlugin.set({ key: 'refreshToken', value: data.refreshToken });
        } else {
          localStorage.setItem('accessToken', data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);
          console.warn('Secure Storage not available in browser. Using localStorage (less secure).');
        }

        dismissLoading();
        history.push('/home'); // Use Ionic Router's history.push
      } else {
        dismissLoading();
        console.error('Login failed:', data.message || 'Invalid credentials');
        // Optionally, set an error state to display a message to the user
      }
    } catch (error) {
      dismissLoading();
      console.error('Login error:', error);
      // Optionally, set an error state to display a message to the user
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding outfit" fullscreen>
        <div className="h-full flex flex-col items-center justify-center">
          <div className="w-full max-w-md p-6 space-y-8 bg-[var(--ion-card-background)] rounded-2xl shadow-sm">
            <div className="text-center mb-6">
              <IonText>
                <h2 className="text-2xl font-semibold text-[var(--ion-text-color)]">Welcome Back</h2>
              </IonText>
              <p className="text-sm text-[var(--ion-color-medium)] mt-2">Enter your credentials to login</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className={`relative transition-all duration-200 ${isFocused.email ? 'mb-1' : ''}`}>
                <IonInput
                  type="email"
                  name="email"
                  placeholder="Email"
                  className="w-full rounded-xl outfit border border-[var(--ion-border-color)] p-4 text-[var(--ion-text-color)] bg-[var(--ion-item-background)]
                    focus:border-[var(--ion-color-primary)] focus:ring-1 focus:ring-[var(--ion-color-primary)]
                    transition-all duration-200 placeholder-[var(--ion-color-medium)]"
                  style={{
                    '--padding-start': '1rem',
                    '--padding-end': '1rem',
                    '--padding-top': '1rem',
                    '--padding-bottom': '1rem',
                    '--background': 'var(--ion-item-background)',
                    '--border-radius': '12px',
                    '--border-width': '1px',
                    '--border-style': 'solid',
                    '--border-color': 'var(--ion-border-color)',
                    '--color': 'var(--ion-text-color)',
                    '--placeholder-color': 'var(--ion-color-medium)',
                  }}
                  required
                  onFocus={() => setIsFocused({ ...isFocused, email: true })}
                  onBlur={() => setIsFocused({ ...isFocused, email: false })}
                  onIonChange={handleInputChange}
                />
                {isFocused.email && <div className="absolute -bottom-4 left-4 text-xs text-[var(--ion-color-secondary)]">Enter a valid email address</div>}
              </div>

              <div className={`relative transition-all duration-200 ${isFocused.password ? 'mb-1' : ''}`}>
                <IonInput
                  type="password"
                  name="password"
                  placeholder="Password"
                  className="w-full outfit rounded-xl border border-[var(--ion-border-color)] p-4 text-[var(--ion-text-color)] bg-[var(--ion-item-background)]
                    focus:border-[var(--ion-color-primary)] focus:ring-1 focus:ring-[var(--ion-color-primary)]
                    transition-all duration-200 placeholder-[var(--ion-color-medium)]"
                  style={{
                    '--padding-start': '1rem',
                    '--padding-end': '1rem',
                    '--padding-top': '1rem',
                    '--padding-bottom': '1rem',
                    '--background': 'var(--ion-item-background)',
                    '--border-radius': '12px',
                    '--border-width': '1px',
                    '--border-style': 'solid',
                    '--border-color': 'var(--ion-border-color)',
                    '--color': 'var(--ion-text-color)',
                    '--placeholder-color': 'var(--ion-color-medium)',
                  }}
                  required
                  onFocus={() => setIsFocused({ ...isFocused, password: true })}
                  onBlur={() => setIsFocused({ ...isFocused, password: false })}
                  onIonChange={handleInputChange}
                />
                {isFocused.password && <div className="absolute -bottom-4 left-4 text-xs text-[var(--ion-color-secondary)]">Must be at least 8 characters</div>}
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-6 font-medium text-[var(--ion-color-primary-contrast)] bg-[var(--ion-color-primary)] rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--ion-color-primary)] focus:ring-offset-2 hover:bg-[var(--ion-color-primary-shade)]"
              >
                Login
              </button>
            </form>

            <p className="text-sm text-center text-[var(--ion-color-medium)] mt-6">
              Don't have an account?
              <a href="/signup" className="text-[var(--ion-color-secondary)] font-medium ml-1">Sign up</a>
            </p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;
