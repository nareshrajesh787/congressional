import React, { useState } from 'react';
import { IonContent, IonPage, IonText } from '@ionic/react';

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
          <div className="w-full max-w-md p-6 space-y-8 bg-white rounded-2xl shadow-sm">
            <div className="text-center mb-6">
              <IonText>
                <h2 className="text-2xl font-semibold text-gray-900">Create Account</h2>
              </IonText>
              <p className="text-sm text-gray-500 mt-2">Enter your information to get started</p>
            </div>

            <form onSubmit={handleSignUp} className="space-y-6">
              <div className={`relative transition-all duration-200 ${isFocused.name ? 'mb-1' : ''}`}>
                <input
                  type="text"
                  placeholder="Full Name"
                  className={`w-full px-4 py-3 text-base bg-gray-100 border-0 rounded-xl focus:outline-none focus:ring-0 focus:bg-gray-200 text-gray-800 transition-all duration-200`}
                  required
                  onFocus={() => setIsFocused({ ...isFocused, name: true })}
                  onBlur={() => setIsFocused({ ...isFocused, name: false })}
                />
                {isFocused.name && <div className="absolute -bottom-4 left-4 text-xs text-blue-500">Enter your full name</div>}
              </div>
              
              <div className={`relative transition-all duration-200 ${isFocused.email ? 'mb-1' : ''}`}>
                <input
                  type="email"
                  placeholder="Email Address"
                  className={`w-full px-4 py-3 text-base bg-gray-100 border-0 rounded-xl focus:outline-none focus:ring-0 focus:bg-gray-200 text-gray-800 transition-all duration-200`}
                  required
                  onFocus={() => setIsFocused({ ...isFocused, email: true })}
                  onBlur={() => setIsFocused({ ...isFocused, email: false })}
                />
                {isFocused.email && <div className="absolute -bottom-4 left-4 text-xs text-blue-500">Enter a valid email address</div>}
              </div>
              
              <div className={`relative transition-all duration-200 ${isFocused.password ? 'mb-1' : ''}`}>
                <input
                  type="password"
                  placeholder="Password"
                  className={`w-full px-4 py-3 text-base bg-gray-100 border-0 rounded-xl focus:outline-none focus:ring-0 focus:bg-gray-200 text-gray-800 transition-all duration-200`}
                  required
                  onFocus={() => setIsFocused({ ...isFocused, password: true })}
                  onBlur={() => setIsFocused({ ...isFocused, password: false })}
                />
                {isFocused.password && <div className="absolute -bottom-4 left-4 text-xs text-blue-500">Must be at least 8 characters</div>}
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-6 font-medium text-white bg-[#65372a] rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Create Account
              </button>
            </form>


            <p className="text-sm text-center text-gray-500 mt-6">
              Already have an account? 
              <a href="/signin" className="text-blue-500 font-medium ml-1">Sign In</a>
            </p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default SignUpPage;