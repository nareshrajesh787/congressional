import React from 'react';
import '../theme/variables.css';
import { IonContent, IonPage, IonText } from '@ionic/react';

const WelcomePage: React.FC = () => {
  const handleLogin = () => {
    // ... existing code ...
  };

  const handleSignUp = () => {
    // ... existing code ...
  };

  return (
    <IonPage>
      <IonContent className="ion-padding outfit" fullscreen>
        <div className="h-full flex flex-col items-center justify-center">
          <div className="flex flex-col items-center justify-center w-full max-w-md text-center px-4">
            <IonText>
              <h1 className="text-5xl outfit font-bold mb-12 text-[#65372a]">Insight</h1>
            </IonText>
            <div className="space-y-6 w-full max-w-[256px]">
              <button
                onClick={handleLogin}
                className="w-full outfit py-2 text-xl font-medium text-white bg-[#65372a] border border-gray-300 rounded-xl shadow-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <a className='text-white' href="/signin">
                  Login
                </a>
              </button>
              <button
                onClick={handleSignUp}
                className="w-full outfit py-2 text-xl font-medium text-white bg-black rounded-xl shadow-md hover:bg-gray-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <a className='text-white' href='/signup'>
                  Sign Up
                </a>
              </button>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default WelcomePage;