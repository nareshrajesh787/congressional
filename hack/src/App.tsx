import { Redirect, Route } from "react-router-dom";
import {
  IonApp,
  IonIcon,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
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

/* Core & Theme CSS */
import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";
import "@ionic/react/css/palettes/dark.system.css";
import "./theme/variables.css";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";

setupIonicReact();

const App: React.FC = () => (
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
        <IonTabs>
          <IonRouterOutlet>
            <Route exact path="/Analytics">
              <Analytics />
            </Route>
            <Route exact path="/Home">
              <Home />
            </Route>
            <Route exact path="/Settings">
              <Settings />
            </Route>
            <Route exact path="/">
              <Redirect to="/welcome" />
            </Route>
          </IonRouterOutlet>

          <IonTabBar slot="bottom">
            <IonTabButton tab="Analytics" href="/Analytics">
              <IonIcon aria-hidden="true" icon={barChartSharp} />
            </IonTabButton>
            <IonTabButton tab="Music" href="/Analytics">
              <IonIcon aria-hidden="true" icon={musicalNoteSharp} />
            </IonTabButton>
            <IonTabButton tab="Home" href="/Home">
              <IonIcon aria-hidden="true" icon={homeSharp} />
            </IonTabButton>
            <IonTabButton tab="Tasks" href="/Analytics">
              <IonIcon aria-hidden="true" icon={checkboxSharp} />
            </IonTabButton>
            <IonTabButton tab="Settings" href="/Settings">
              <IonIcon aria-hidden="true" icon={settingsSharp} />
            </IonTabButton>
          </IonTabBar>
        </IonTabs>
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;
