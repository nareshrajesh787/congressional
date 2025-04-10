import React, { useState } from 'react';
import { IonContent, IonPage, IonText, IonInput } from '@ionic/react';

const SignUpPage: React.FC = () => {
  const [isFocused, setIsFocused] = useState({
    name: false,
    email: false,
    password: false
  });

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <IonPage>
      <IonContent className="ion-padding" fullscreen>
        <div className="h-full flex flex-col items-center outfit justify-center">
          <div className="w-full max-w-md p-6 space-y-8 bg-[var(--ion-background-color)] rounded-2xl shadow-sm">
            <div className="text-center mb-6">
              <IonText>
                <h2 className="text-2xl font-semibold text-[var(--ion-text-color)]">Create Account</h2>
              </IonText>
              <p className="text-sm text-[var(--ion-color-medium)] mt-2">Enter your information to get started</p>
            </div>

            <form onSubmit={handleSignUp} className="space-y-6">
              <div className={`relative transition-all duration-200 ${isFocused.name ? 'mb-1' : ''}`}>
                <IonInput
                  type="text"
                  name='username'
                  placeholder="Username"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-gray-800 dark:text-gray-200 bg-[#f8fafc] dark:bg-[#1a1a1a] 
                    focus:border-[#0ea5e9] outfit dark:focus:border-[#38bdf8] focus:ring-1 focus:ring-[#0ea5e9] dark:focus:ring-[#38bdf8] 
                    transition-all duration-200 placeholder-gray-400 dark:placeholder-gray-500"
                  style={{
                    '--padding-start': '1rem',
                    '--padding-end': '1rem',
                    '--padding-top': '1rem',
                    '--padding-bottom': '1rem',
                    '--background': 'transparent',
                    '--border-radius': '12px',
                    '--border-width': '1px',
                    '--border-style': 'solid',
                    '--border-color': 'var(--ion-color-medium)',
                  }}
                  required
                  onFocus={() => setIsFocused({ ...isFocused, name: true })}
                  onBlur={() => setIsFocused({ ...isFocused, name: false })}
                />
                {isFocused.name && <div className="absolute -bottom-4 left-4 text-xs text-[var(--ion-color-secondary)]">Enter your full name</div>}
              </div>
              
              <div className={`relative transition-all duration-200 ${isFocused.email ? 'mb-1' : ''}`}>
                <IonInput
                  type="email"
                  name='email'
                  placeholder="Email"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-gray-800 dark:text-gray-200 bg-[#f8fafc] dark:bg-[#1a1a1a] 
                    focus:border-[#0ea5e9] outfit dark:focus:border-[#38bdf8] focus:ring-1 focus:ring-[#0ea5e9] dark:focus:ring-[#38bdf8] 
                    transition-all duration-200 placeholder-gray-400 dark:placeholder-gray-500"
                  style={{
                    '--padding-start': '1rem',
                    '--padding-end': '1rem',
                    '--padding-top': '1rem',
                    '--padding-bottom': '1rem',
                    '--background': 'transparent',
                    '--border-radius': '12px',
                    '--border-width': '1px',
                    '--border-style': 'solid',
                    '--border-color': 'var(--ion-color-medium)',
                  }}
                  required
                  onFocus={() => setIsFocused({ ...isFocused, email: true })}
                  onBlur={() => setIsFocused({ ...isFocused, email: false })}
                />
                {isFocused.email && <div className="absolute -bottom-4 left-4 text-xs text-[var(--ion-color-secondary)]">Enter a valid email address</div>}
              </div>
              
              <div className={`relative transition-all duration-200 ${isFocused.password ? 'mb-1' : ''}`}>
                <IonInput
                  type="password"
                  name='password'
                  placeholder="Password"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-gray-800 dark:text-gray-200 bg-[#f8fafc] dark:bg-[#1a1a1a] 
                    focus:border-[#0ea5e9] outfit dark:focus:border-[#38bdf8] focus:ring-1 focus:ring-[#0ea5e9] dark:focus:ring-[#38bdf8] 
                    transition-all duration-200 placeholder-gray-400 dark:placeholder-gray-500"
                  style={{
                    '--padding-start': '1rem',
                    '--padding-end': '1rem',
                    '--padding-top': '1rem',
                    '--padding-bottom': '1rem',
                    '--background': 'transparent',
                    '--border-radius': '12px',
                    '--border-width': '1px',
                    '--border-style': 'solid',
                    '--border-color': 'var(--ion-color-medium)',
                  }}
                  required
                  onFocus={() => setIsFocused({ ...isFocused, password: true })}
                  onBlur={() => setIsFocused({ ...isFocused, password: false })}
                />
                {isFocused.password && <div className="absolute -bottom-4 left-4 text-xs text-[var(--ion-color-secondary)]">Must be at least 8 characters</div>}
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-6 font-medium text-[var(--ion-color-primary-contrast)] bg-[var(--ion-color-primary)] rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--ion-color-primary)] focus:ring-offset-2 hover:bg-[var(--ion-color-primary-shade)]"
              >
                Create Account
              </button>
            </form>

            <p className="text-sm text-center text-[var(--ion-color-medium)] mt-6">
              Already have an account? 
              <a href="/signin" className="text-[var(--ion-color-secondary)] font-medium ml-1">Sign In</a>
            </p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default SignUpPage;