import React from 'react';
import { IonContent, IonPage, IonText } from '@ionic/react';

const LoginPage: React.FC = () => {
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle login logic here
  };

  return (
    <IonPage>
      <IonContent className="ion-padding outfit" fullscreen>
        <div className="h-full flex flex-col items-center justify-center">
          <div className="w-full max-w-md p-6 space-y-6 bg-white rounded-2xl shadow-xl">
            <IonText>
              <h2 className="text-3xl font-bold text-center text-[#65372a]">Welcome Back</h2>
            </IonText>
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="email"
                placeholder="Email"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#65372a] outline-none"
                required
              />
              <input
                type="password"
                placeholder="Password"
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#65372a] outline-none"
                required
              />
              <button
                type="submit"
                className="w-full py-2 font-medium text-white bg-[#65372a] rounded-xl hover:bg-[#4d2a20] transition"
              >
                Login
              </button>
            </form>
            <p className="text-sm text-center text-gray-500">
              Don’t have an account? <a href="/signup" className="text-[#65372a] font-medium">Sign up</a>
            </p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;
