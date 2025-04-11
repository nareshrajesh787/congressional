import React, { useEffect } from "react";
import { Redirect, Route } from "react-router-dom";
import { Data } from "./data";
import {
  IonApp,
  IonIcon,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  IonLabel,
  setupIonicReact,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import {
  barChart,
  barChartSharp,
  checkbox,
  checkboxSharp,
  home,
  homeSharp,
  musicalNote,
  musicalNoteOutline,
  musicalNoteSharp,
  settings,
  settingsSharp,
} from "ionicons/icons";
import Analytics from "./pages/Analytics";
import Home from "./pages/Home";
import Settings from "./pages/Settings";
import WelcomePage from "./pages/WelcomePage";
import {
  HomeIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import {
  HomeIcon as HomeIconSolid,
  ChartBarIcon as ChartBarIconSolid,
  ChatBubbleLeftRightIcon as ChatBubbleLeftRightIconSolid,
  UserIcon as UserIconSolid,
} from "@heroicons/react/24/solid";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import { ThemeService } from "./services/theme";
import { LocalNotifications } from "@capacitor/local-notifications";

/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils that can be commented out */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

/* Theme variables */
import "./theme/variables.css";

setupIonicReact({
  mode: "ios",
});

// Initialize theme when app starts
ThemeService.initializeTheme();

const App: React.FC = () => {
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        // Check if we're in a browser environment
        if (window.matchMedia("(display-mode: browser)").matches) {
          // Use browser notifications
          if (!("Notification" in window)) {
            console.log("This browser does not support notifications");
            return;
          }

          // Check if permission is already granted
          if (Notification.permission === "granted") {
            console.log("Notification permission already granted");
            return;
          }

          // Request permission
          const permission = await Notification.requestPermission();
          if (permission === "granted") {
            console.log("Notification permission granted");
            // Schedule a test notification
            new Notification("Time to check in!", {
              body: "How are you feeling right now?",
              icon: "/favicon.ico",
            });
          }
        } else {
          // Use Capacitor Local Notifications for native apps
          const permissionStatus = await LocalNotifications.checkPermissions();

          if (permissionStatus.display !== "granted") {
            const permission = await LocalNotifications.requestPermissions();
            if (permission.display === "granted") {
              console.log("Notification permission granted");
            } else {
              console.log("Notification permission denied");
            }
          } else {
            console.log("Notification permission already granted");
          }
        }
      } catch (error) {
        console.error("Error initializing notifications:", error);
      }
    };

    initializeNotifications();
  }, []);

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route exact path="/welcome">
            <WelcomePage />
          </Route>
          <Route exact path="/signin">
            <LoginPage />
          </Route>
          <Route exact path="/signup">
            <SignUpPage />
          </Route>
          <Route exact path="/">
            <Redirect to="/welcome" />
          </Route>
          <IonTabs>
            <IonRouterOutlet>
              <Route exact path="/Analytics">
                <Analytics />
              </Route>
              <Route exact path="/home">
                <Home />
              </Route>
              <Route exact path="/Settings">
                <Settings />
              </Route>
            </IonRouterOutlet>
            <IonTabBar
              style={{ padding: "env(safe-area-inset-bottom)" }}
              slot="bottom"
              className="bg-[#f8fafc] dark:bg-[#1a1a1a] border-t border-gray-200 dark:border-gray-700"
            >
              <IonTabButton
                tab="home"
                href="/home"
                className="text-gray-400 dark:text-gray-500"
              >
                <div className="flex items-center justify-center">
                  <HomeIcon className="w-6 h-6 tab-icon-outline" />
                  <HomeIconSolid className="w-6 h-6 tab-icon-solid hidden" />
                </div>
              </IonTabButton>

              <IonTabButton
                tab="insights"
                href="/Analytics"
                className="text-gray-400 dark:text-gray-500"
              >
                <div className="flex items-center justify-center">
                  <ChartBarIcon className="w-6 h-6 tab-icon-outline" />
                  <ChartBarIconSolid className="w-6 h-6 tab-icon-solid hidden" />
                </div>
              </IonTabButton>

              <IonTabButton
                tab="settings"
                href="/Settings"
                className="text-gray-400 dark:text-gray-500"
              >
                <div className="flex items-center justify-center">
                  <UserIcon className="w-6 h-6 tab-icon-outline" />
                  <UserIconSolid className="w-6 h-6 tab-icon-solid hidden" />
                </div>
              </IonTabButton>
            </IonTabBar>
          </IonTabs>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;
