import React, { useEffect, useState } from "react";
import { Preferences } from "@capacitor/preferences";
import LineChart from "../components/Line";
import { ChartData } from "chart.js";
import { CategoryScale, TimeScale, Chart } from "chart.js/auto";
import "chartjs-adapter-date-fns";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonIcon,
} from "@ionic/react";
import { barChartOutline, timeOutline } from "ionicons/icons";
import { GeminiService } from '../services/gemini';

Chart.register(CategoryScale, TimeScale);

interface EnteredMood {
  timestamp: string;
  emotions: { [category: string]: number };
  time: string;
  context: string;
}

const Analytics: React.FC = () => {
  const [chartData, setChartData] = useState<
    ChartData<"line", { x: string; y: number }[], string>
  >({
    labels: [],
    datasets: [],
  });

  const [entries, setEntries] = useState<EnteredMood[]>([]);
  const [averages, setAverages] = useState<{ [category: string]: number }>({});
  const [insights, setInsights] = useState<string | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const { value } = await Preferences.get({ key: "capturedImages" });
      let parsed: EnteredMood[] = [];

      if (value) {
        try {
          parsed = JSON.parse(value);
          console.log('Parsed mood data:', parsed);
        } catch (error) {
          console.error("Error parsing JSON from Preferences:", error);
        }
      }

      setEntries(parsed);

      const totals: { [category: string]: number } = {};
      const counts: { [category: string]: number } = {};

      parsed.forEach((entry) => {
        Object.entries(entry.emotions).forEach(([category, val]) => {
          if (typeof val === 'number' && !isNaN(val)) {
            totals[category] = (totals[category] || 0) + val;
            counts[category] = (counts[category] || 0) + 1;
          }
        });
      });

      const computedAverages: { [category: string]: number } = {};
      Object.keys(totals).forEach((category) => {
        if (counts[category] > 0) {
          computedAverages[category] = parseFloat(
            (totals[category] / counts[category]).toFixed(2)
          );
        } else {
          computedAverages[category] = 0;
        }
      });

      console.log('Computed averages:', computedAverages);
      setAverages(computedAverages);

      // Group data for multiple emotion lines
      const emotionDataMap: { [category: string]: { x: string; y: number }[] } =
        {};

      parsed.forEach((entry) => {
        const time = new Date(entry.timestamp || entry.time).toISOString();
        Object.entries(entry.emotions).forEach(([category, val]) => {
          if (!emotionDataMap[category]) emotionDataMap[category] = [];
          emotionDataMap[category].push({ x: time, y: val });
        });
      });

      const datasets = Object.entries(emotionDataMap).map(
        ([category, data]) => ({
          label: category,
          data,
          fill: false,
          tension: 0.3,
          borderColor: `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`,
          backgroundColor: "rgba(75,192,192,0.4)",
        })
      );

      setChartData({
        labels: [],
        datasets,
      });

      // Get Gemini insights if we have data
      if (Object.keys(computedAverages).length > 0) {
        setLoadingInsights(true);
        setError(null);
        try {
          console.log('Fetching Gemini insights...');
          const geminiInsights = await GeminiService.getInsights(computedAverages);
          console.log('Received Gemini insights:', geminiInsights);
          if (geminiInsights) {
            setInsights(geminiInsights);
          } else {
            setError('Failed to generate insights');
          }
        } catch (error) {
          console.error('Error fetching Gemini insights:', error);
          setError('Error generating insights. Please try again later.');
        } finally {
          setLoadingInsights(false);
        }
      }
    };

    fetchData();
  }, []);

  return (
    <IonPage className="outfit">
      <IonHeader
        className="bg-transparent"
        style={{ padding: "env(safe-area-inset-bottom)" }}
      >
        <IonToolbar className="px-4">
          <div className="flex items-center justify-center w-full">
            <IonTitle className="text-xl font-medium text-[var(--ion-text-color)] outfit">
              Analytics
            </IonTitle>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent
        className="ion-padding"
        style={{ "--background": "var(--ion-background-color)" }}
      >
        <div className="max-w-md mx-auto">
          {/* Average Mood Section */}
          <div className="mb-8">
            <h2 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-4 px-4 flex items-center gap-2">
              <IonIcon icon={barChartOutline} className="text-lg" />
              AVERAGE MOOD
            </h2>
            <div className="bg-[var(--ion-card-background)] outfit  rounded-2xl shadow-sm overflow-hidden border border-[var(--ion-card-border-color)]">
              <div className="p-4">
                {Object.keys(averages).length === 0 ? (
                  <p className="text-sm text-[var(--ion-color-medium)]">
                    No mood data available.
                  </p>
                ) : (
                  <ul className="text-sm text-[var(--ion-text-color)] space-y-1">
                    {Object.entries(averages).map(([category, avg]) => (
                      <li key={category} className="flex justify-between">
                        <span className="capitalize">{category}</span>
                        <span>{avg}/5</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Mood History Section */}
          <div className="mb-8">
            <h2 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-4 px-4 flex items-center gap-2">
              <IonIcon icon={timeOutline} className="text-lg" />
              HISTORY
            </h2>
            {entries.length === 0 ? (
              <div className="bg-[var(--ion-card-background)] outfit rounded-2xl p-4 border border-[var(--ion-card-border-color)] text-sm text-[var(--ion-color-medium)]">
                No past entries found.
              </div>
            ) : (
              entries
                .slice()
                .reverse()
                .map((entry, index) => (
                  <div
                    key={index}
                    className="bg-[var(--ion-card-background)] outfit rounded-2xl mb-4 shadow-sm border border-[var(--ion-card-border-color)] p-4"
                  >
                    <p className="text-xs text-[var(--ion-color-medium)] mb-2">
                      {new Date(
                        entry.time || entry.timestamp || ""
                      ).toLocaleString()}
                    </p>
                    <ul className="list-disc list-inside text-sm text-[var(--ion-text-color)] space-y-1">
                      {Object.entries(entry.emotions).map(([cat, val]) => (
                        <li key={cat}>
                          {cat}: {val}/5
                        </li>
                      ))}
                    </ul>
                    {entry.context && (
                      <p className="mt-2 text-sm italic text-[var(--ion-color-medium)]">
                        Note: {entry.context}
                      </p>
                    )}
                  </div>
                ))
            )}
          </div>

          {/* Radar Chart Section */}
          {chartData.datasets.length > 0 && (
            <div className="mb-8">
              <h2 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-4 px-4 flex items-center gap-2">
                <IonIcon icon={timeOutline} className="text-lg" />
                EMOTION TRENDS
              </h2>
              <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden border border-[var(--ion-card-border-color)] p-4">
                <div className="w-full h-[250px] sm:h-[300px] md:h-[400px] relative">
                  <div className="absolute inset-0 bg-[var(--ion-card-background)]">
                    <LineChart 
                      chartData={chartData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: {
                          mode: 'nearest',
                          axis: 'x',
                          intersect: false
                        },
                        backgroundColor: 'transparent',
                        scales: {
                          y: {
                            beginAtZero: true,
                            max: 5,
                            ticks: {
                              stepSize: 1,
                              color: 'var(--ion-color-medium)',
                              font: {
                                family: 'Outfit',
                                size: 10
                              },
                              padding: 8
                            },
                            grid: {
                              color: 'var(--ion-color-light)',
                              drawBorder: false
                            }
                          },
                          x: {
                            type: 'time',
                            time: {
                              unit: 'day',
                              displayFormats: {
                                day: 'MMM d'
                              }
                            },
                            ticks: {
                              color: 'var(--ion-color-medium)',
                              font: {
                                family: 'Outfit',
                                size: 10
                              },
                              maxRotation: 45,
                              minRotation: 45,
                              padding: 8
                            },
                            grid: {
                              color: 'var(--ion-color-light)',
                              drawBorder: false
                            }
                          }
                        },
                        plugins: {
                          legend: {
                            position: 'bottom',
                            align: 'start',
                            labels: {
                              color: 'var(--ion-text-color)',
                              font: {
                                family: 'Outfit',
                                size: 10
                              },
                              padding: 12,
                              usePointStyle: true,
                              pointStyle: 'circle',
                              boxWidth: 6,
                              boxHeight: 6
                            }
                          },
                          tooltip: {
                            backgroundColor: 'var(--ion-card-background)',
                            titleColor: 'var(--ion-text-color)',
                            bodyColor: 'var(--ion-text-color)',
                            borderColor: 'var(--ion-color-light)',
                            borderWidth: 1,
                            padding: 12,
                            titleFont: {
                              family: 'Outfit',
                              size: 12,
                              weight: 'bold'
                            },
                            bodyFont: {
                              family: 'Outfit',
                              size: 12
                            },
                            displayColors: false,
                            boxPadding: 6,
                            callbacks: {
                              title: (tooltipItems: any) => {
                                const date = new Date(tooltipItems[0].parsed.x);
                                return date.toLocaleDateString();
                              },
                              label: (tooltipItem: any) => {
                                return `${tooltipItem.dataset.label}: ${tooltipItem.parsed.y}/5`;
                              }
                            }
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Gemini Insights Section */}
          <div className="mb-8">
            <h2 className="text-sm font-medium text-[var(--ion-color-medium)] outfit mb-4 px-4 flex items-center gap-2">
              <IonIcon icon={barChartOutline} className="text-lg" />
              AI INSIGHTS
            </h2>
            <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden border border-[var(--ion-card-border-color)]">
              <div className="p-4">
                {loadingInsights ? (
                  <div className="flex items-center justify-center p-4">
                    <p className="text-sm text-[var(--ion-color-medium)] outfit">Generating insights...</p>
                  </div>
                ) : error ? (
                  <div className="flex items-center justify-center p-4">
                    <p className="text-sm text-[var(--ion-color-danger)] outfit">{error}</p>
                  </div>
                ) : insights ? (
                  <div className="space-y-4">
                    {insights.split('\n\n').map((section, index) => (
                      <div key={index} className="bg-[var(--ion-background-secondary)] rounded-xl p-4">
                        <p className="text-sm text-[var(--ion-color-medium)] outfit whitespace-pre-line">
                          {section}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--ion-color-medium)] outfit">
                    No insights available.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Analytics;

// Add these helper functions at the bottom of the file
const getMoodSummary = (averages: { [key: string]: number }) => {
  const mood = averages['Mood'] || 3;
  if (mood >= 4) return "You've been maintaining a positive mood overall. Keep up the good work!";
  if (mood >= 3) return "Your mood has been generally stable. Consider activities that bring you joy.";
  return "You might be going through a challenging time. Remember to take care of yourself.";
};

const getEnergyInsights = (averages: { [key: string]: number }) => {
  const energy = averages['Energy'] || 3;
  if (energy >= 4) return "You've been showing high energy levels. Great for productivity!";
  if (energy >= 3) return "Your energy levels are balanced. Keep maintaining this equilibrium.";
  return "You might be feeling low on energy. Consider getting more rest or exercise.";
};

const getStressInsights = (averages: { [key: string]: number }) => {
  const stress = averages['Stress'] || 3;
  if (stress >= 4) return "You've been experiencing higher stress levels. Try relaxation techniques.";
  if (stress >= 3) return "Your stress levels are manageable. Keep practicing stress management.";
  return "You're maintaining low stress levels. Great job at managing your well-being!";
};

const getFocusInsights = (averages: { [key: string]: number }) => {
  const focus = averages['Focus'] || 3;
  if (focus >= 4) return "You've been showing excellent focus. Keep up the concentration!";
  if (focus >= 3) return "Your focus levels are steady. Consider techniques to enhance concentration.";
  return "You might be experiencing some distractions. Try mindfulness exercises.";
};
