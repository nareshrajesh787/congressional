import React from "react";
import "../theme/variables.css";
import { useIonRouter } from "@ionic/react";
import {
  IonContent,
  IonPage,
  IonText,
  IonHeader,
  IonToolbar,
} from "@ionic/react";

const WelcomePage: React.FC = () => {
  const router = useIonRouter();
  const homeNavigate = () => {
    router.push("/home");
  };
  const signUpNavigate = () => {
    router.push("/signup");
  };
  const loginNavigate = () => {
    router.push("/signIn");
  };

  return (
    <IonPage>
      <IonContent className="ion-padding outfit" fullscreen>
        <div className="h-full flex flex-col items-center justify-center bg-[var(--ion-background-color)]">
          <div className="flex flex-col items-center justify-center w-full max-w-md text-center px-4">
            <IonText>
              <h1 className="text-6xl outfit font-bold mb-8 text-[var(--ion-color-primary)] tracking-tight">
                Insight
              </h1>
              <p className="text-[var(--ion-text-color)] text-lg mb-12">
                A simple, easy to use emotion tracker
              </p>
            </IonText>
            <div className="space-y-4 w-full max-w-[280px]">
              <button
                onClick={loginNavigate /*change to loginNavigate */}
                className="w-full outfit py-3 text-lg font-medium text-[var(--ion-color-primary-contrast)] bg-[var(--ion-color-primary)] rounded-xl shadow-sm hover:bg-[var(--ion-color-primary-shade)] transition-all duration-300 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[var(--ion-color-primary)] focus:ring-opacity-50"
              >
                Login
              </button>
              <button
                onClick={signUpNavigate}
                className="w-full outfit py-3 text-lg font-medium text-[var(--ion-color-primary)] bg-[var(--ion-tab-bar-background)] border-2 border-[var(--ion-color-primary)] rounded-xl shadow-sm hover:bg-[var(--ion-tab-bar-background-focused)] transition-all duration-300 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[var(--ion-color-primary)] focus:ring-opacity-50"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default WelcomePage;
