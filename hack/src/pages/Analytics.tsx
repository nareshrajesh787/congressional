import React, { useEffect, useState } from "react";
import { Preferences } from "@capacitor/preferences";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonCard,
  IonCardContent,
} from "@ionic/react";

interface enteredMood {
  time: string;
  emotions: { [category: string]: number };
  context: string;
}

const Analytics: React.FC = () => {
  const [entry, setEntry] = useState<enteredMood[]>([]);
  const [average, setAverage] = useState<{ [category: string]: number }>({});

  useEffect(() => {
    const fetchData = async () => {
      const { value } = await Preferences.get({ key: "moodEntries" });
      let entriesParsed: enteredMood[] = [];

      if (value) {
        try {
          entriesParsed = JSON.parse(value);
        } catch (error) {
          console.error("JSON parsing error", error);
        }
      }
      setEntry(entriesParsed);

      const total: { [category: string]: number } = {};
      const count: { [category: string]: number } = {};

      entriesParsed.forEach((entry) => {
        Object.entries(entry.emotions).forEach(([category, value]) => {
          total[category] = (total[category] || 0) + value;
          count[category] = (count[category] || 0) + 1;
        });
      });

      const averageCalcs: { [category: string]: number } = {};

      Object.keys(total).forEach((category) => {
        averageCalcs[category] = parseFloat(
          (total[category] / count[category]).toFixed(2)
        );
      });

      setAverage(averageCalcs);
    };
    fetchData();
  }, []);

  return (
    <IonPage className="font-outfit">
      <IonHeader className="bg-transparent" style={{padding: "env(safe-area-inset-bottom)"}}>
        <IonToolbar className="px-4">
          <div className="flex items-center justify-center w-full">
            <IonTitle className="text-xl font-medium text-[var(--ion-text-color)] outfit">
              Analytics
            </IonTitle>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <h2 className="text-xl font-medium text-[var(--ion-text-color)] outfit">
          Average Mood
        </h2>
        <IonList>
          {Object.entries(average).map(([category, avg]) => (
            <IonItem key={category}>
              <IonLabel>
                <strong>{category}:</strong> {avg}/5
              </IonLabel>
            </IonItem>
          ))}
        </IonList>

        <h2 className="text-xl font-medium text-[var(--ion-text-color)] outfit">
          History
        </h2>
        {entry
          .slice()
          .reverse()
          .map((entry, index) => (
            <IonCard key={index}>
              <IonCardContent>
                <p className="text-sm text-gray-500">
                  {new Date(entry.time).toLocaleString()}
                </p>

                <ul className="list-disc list-inside text-sm">
                  {Object.entries(entry.emotions).map(([cate, val]) => (
                    <li key={cate}>
                      {cate}:{val}/5
                    </li>
                  ))}
                </ul>

                {entry.context && (
                  <p className="mt-2 text-xm italic">Note: {entry.context} </p>
                )}
              </IonCardContent>
            </IonCard>
          ))}
      </IonContent>
    </IonPage>
  );
};

export default Analytics;

/*


const Analytics: React.FC = () => {
  const [entry, setEntry] = useState<enteredMood[]>([]);
  const [average, setAverage] = useState<{ [category: string]: number }>({});

  useEffect(() => {
    const fetchData = async () => {
      const { value } = await Preferences.get({ key: "moodEntries" });
      let entriesParsed: enteredMood[] = [];
      if (value) {
        try {
          entriesParsed = JSON.parse(value);
        } catch (error) {
          console.error("JSON no parse", error);
        }

        setEntry(entriesParsed);
      }

      const total: { [category: string]: number } = {};
      const count: { [category: string]: number } = {};

      entriesParsed.forEach((entry) => {
        Object.entries(entry.emotions).forEach(([category, value]) => {
          total[category] = (total[category] || 0) + value;
          count[category] = (count[category] || 0) + 1;
        });
      });

      const averageCalcs: { [category: string]: number } = {};

      Object.keys(total).forEach((category) => {
        averageCalcs[category] = parseFloat(
          (total[category] / count[category]).toFixed(2)
        );
      });

      setAverage(averageCalcs);
    };
    fetchData();
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Analytics</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <h2 className="text-xl font-semibold mb-2">Average Mood</h2>

        <IonList>
          {Object.entries(average).map(([category, avg]) => (
            <IonItem key={category}>
              <IonLabel>
                <strong>{category}:</strong> {avg}/5
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Analytics;

*/
