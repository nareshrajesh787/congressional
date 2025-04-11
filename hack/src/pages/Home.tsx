import React, { useState, useEffect } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButton,
  IonToast,
  IonModal,
  IonButtons,
  IonBackButton,
  IonImg,
  IonIcon,
} from "@ionic/react";
import * as faceapi from "face-api.js";
import EmojiPicker, { emotionCategories } from "../components/EmojiPicker";
import { Preferences } from "@capacitor/preferences";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";

interface CapturedImage {
  id: string;
  timestamp: string;
  emotions: Record<string, number>;
}

const Home: React.FC = () => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [detectedEmotions, setDetectedEmotions] = useState<
    Record<string, number>
  >({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [currentImageId, setCurrentImageId] = useState<string>("");
  const [showPreview, setShowPreview] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>("");
  const [previewEmotions, setPreviewEmotions] = useState<
    Record<string, number>
  >({});
  const [isEditingEmotions, setIsEditingEmotions] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [isCooldownActive, setIsCooldownActive] = useState(false);
  const [remainingCooldownTime, setRemainingCooldownTime] = useState<number>(0);

  useEffect(() => {
    const loadModels = async () => {
      try {
        console.log("Starting to load face detection models...");
        await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
        await faceapi.nets.faceExpressionNet.loadFromUri("/models");
        console.log("All face detection models loaded successfully");
      } catch (error) {
        console.error("Error loading face detection models:", error);
        setShowToast(true);
        setToastMessage("Error loading " + error);
      }
    };

    loadModels();
  }, []);

  useEffect(() => {
    const checkCooldown = async () => {
      const lastSubmissionTime = await Preferences.get({
        key: "lastSubmissionTime",
      });
      if (lastSubmissionTime.value) {
        const elapsedTime = Date.now() - parseInt(lastSubmissionTime.value, 10);
        const cooldownTime = 30 * 60 * 1000; // 30 minutes in milliseconds
        const remainingTime = cooldownTime - elapsedTime;

        if (remainingTime > 0) {
          setIsCooldownActive(true);
          setRemainingCooldownTime(remainingTime);
        } else {
          setIsCooldownActive(false);
          setRemainingCooldownTime(0);
        }
      }
    };

    const interval = setInterval(checkCooldown, 1000);
    return () => clearInterval(interval);
  }, []);

  const generateUniqueId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  const analyzeImage = async (imageData: string) => {
    if (!imageData) return null;

    try {
      const img = new Image();
      img.src = imageData;
      await new Promise((resolve) => (img.onload = resolve));

      const detections = await faceapi
        .detectAllFaces(
          img,
          new faceapi.TinyFaceDetectorOptions({
            inputSize: 224,
            scoreThreshold: 0.2,
          })
        )
        .withFaceExpressions();

      if (detections.length > 0) {
        const expressions = detections[0].expressions;
        console.log("Raw emotion data for analysis:", expressions);

        const mappedEmotions: Record<string, number> = {};

        if (expressions.happy > 0.5) {
          mappedEmotions["Mood"] = expressions.happy > 0.8 ? 5 : 4;
        } else if (expressions.sad > 0.5) {
          mappedEmotions["Mood"] = expressions.sad > 0.8 ? 1 : 2;
        } else {
          mappedEmotions["Mood"] = 3;
        }

        if (expressions.surprised > 0.5) {
          mappedEmotions["Energy"] = expressions.surprised > 0.8 ? 5 : 4;
        } else {
          mappedEmotions["Energy"] = 3;
        }

        const stressLevel = Math.max(
          expressions.angry || 0,
          expressions.fearful || 0
        );
        if (stressLevel > 0.5) {
          mappedEmotions["Stress"] = stressLevel > 0.8 ? 5 : 4;
        } else {
          mappedEmotions["Stress"] = 3;
        }

        if (expressions.neutral > 0.7) {
          mappedEmotions["Focus"] = 4;
        } else {
          mappedEmotions["Focus"] = 3;
        }

        console.log("Mapped emotions for analysis:", mappedEmotions);
        return mappedEmotions;
      } else {
        console.log("No face detected in image");
        setShowToast(true);
        setToastMessage("No face detected in the captured image.");
        return null;
      }
    } catch (error) {
      console.error("Error analyzing image:", error);
      setShowToast(true);
      setToastMessage("Error analyzing the image.");
      return null;
    } finally {
      setProcessingImage(false);
    }
  };

  const captureImage = async () => {
    try {
      setProcessingImage(true);
      const image = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      if (image?.dataUrl) {
        setPreviewImage(image.dataUrl);
        setCurrentImageId(generateUniqueId());
        const emotions = await analyzeImage(image.dataUrl);
        if (emotions) {
          setPreviewEmotions(emotions);
          setShowPreview(true);
        }
      }
    } catch (error: any) {
      console.error("Error capturing image:", error);
      if (error?.message !== "User cancelled.") {
        setShowToast(true);
        setToastMessage("Could not capture image.");
      }
    } finally {
      setProcessingImage(false);
    }
  };

  const saveImage = async () => {
    try {
      if (!previewImage || !currentImageId) {
        throw new Error("No image to save");
      }

      const newImage: CapturedImage = {
        id: currentImageId,
        timestamp: new Date().toISOString(),
        emotions: previewEmotions,
      };

      const existingImages = await Preferences.get({ key: "capturedImages" });
      const images = existingImages.value
        ? JSON.parse(existingImages.value)
        : [];
      images.push(newImage);
      await Preferences.set({
        key: "capturedImages",
        value: JSON.stringify(images),
      });

      setShowPreview(false);
      setShowToast(true);
      setToastMessage("Image saved successfully!");
      setCurrentImageId(""); // Reset the ID after saving
    } catch (error) {
      console.error("Error saving image:", error);
      setShowToast(true);
      setToastMessage("Error saving image");
    }
  };

  return (
    <IonPage className="font-outfit">
      <IonHeader
        className="bg-transparent"
        style={{ padding: "env(safe-area-inset-bottom)" }}
      >
        <IonToolbar className="px-4">
          <div className="flex items-center justify-center w-full">
            <IonTitle className="text-xl font-medium text-[var(--ion-text-color)] outfit">
              Insight
            </IonTitle>
          </div>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-semibold text-[var(--ion-text-color)] outfit mb-3">
              Capture Your Mood
            </h1>
            <p className="text-base text-[var(--ion-color-medium)] outfit">
              Take a photo to analyze your emotions
            </p>
          </div>

          <div className={`mb-12 ${processingImage ? "blur-sm" : ""}`}>
            <div
              className={`bg-[var(--ion-background-secondary)] rounded-3xl shadow-sm overflow-hidden ${
                processingImage ? "blur-sm" : ""
              }`}
            >
              <div className="aspect-square bg-[var(--ion-color-light)] flex items-center justify-center relative">
                {processingImage && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white text-lg font-medium">
                    {(() => {
                      const [remainingTimeMessage, setRemainingTimeMessage] =
                        useState("Calculating...");
                      useEffect(() => {
                        const interval = setInterval(async () => {
                          const lastSubmissionTime = await Preferences.get({
                            key: "lastSubmissionTime",
                          });
                          if (lastSubmissionTime.value) {
                            const elapsedTime =
                              Date.now() -
                              parseInt(lastSubmissionTime.value, 10);
                            const remainingTime = 30 * 60 * 1000 - elapsedTime;
                            if (remainingTime > 0) {
                              const minutes = Math.floor(remainingTime / 60000);
                              const seconds = Math.floor(
                                (remainingTime % 60000) / 1000
                              );
                              setRemainingTimeMessage(
                                `Time remaining: ${minutes}m ${seconds}s`
                              );
                            } else {
                              setRemainingTimeMessage("");
                              clearInterval(interval);
                            }
                          }
                        }, 1000);
                        return () => clearInterval(interval);
                      }, []);
                      return remainingTimeMessage;
                    })()}
                  </div>
                )}
                <div className="text-center">
                  <div className="text-6xl mb-6">📸</div>
                  <p className="text-base text-[var(--ion-color-medium)] outfit mb-8">
                    Ready to capture your emotions?
                  </p>
                  <IonButton
                    onClick={captureImage}
                    className="w-48 outfit"
                    disabled={
                      processingImage ||
                      (() => {
                        const [isDisabled, setIsDisabled] = useState(false);
                        useEffect(() => {
                          const interval = setInterval(async () => {
                            const lastSubmissionTime = await Preferences.get({
                              key: "lastSubmissionTime",
                            });
                            if (lastSubmissionTime.value) {
                              const elapsedTime =
                                Date.now() -
                                parseInt(lastSubmissionTime.value, 10);
                              const remainingTime =
                                30 * 60 * 1000 - elapsedTime;
                              if (remainingTime > 0) {
                                setIsDisabled(true);
                              } else {
                                setIsDisabled(false);
                                clearInterval(interval);
                              }
                            }
                          }, 1000);
                          return () => clearInterval(interval);
                        }, []);
                        return isDisabled;
                      })()
                    }
                    size="large"
                  >
                    {processingImage ? "Processing..." : "Take Photo"}
                  </IonButton>
                  <p className="text-sm text-[var(--ion-color-medium)] mt-4">
                    {(() => {
                      const [remainingTimeMessage, setRemainingTimeMessage] =
                        useState("");
                      useEffect(() => {
                        const interval = setInterval(async () => {
                          const lastSubmissionTime = await Preferences.get({
                            key: "lastSubmissionTime",
                          });
                          if (lastSubmissionTime.value) {
                            const elapsedTime =
                              Date.now() -
                              parseInt(lastSubmissionTime.value, 10);
                            const remainingTime = 30 * 60 * 1000 - elapsedTime;
                            if (remainingTime > 0) {
                              const minutes = Math.floor(remainingTime / 60000);
                              const seconds = Math.floor(
                                (remainingTime % 60000) / 1000
                              );
                              setRemainingTimeMessage(
                                `Time remaining: ${minutes}m ${seconds}s`
                              );
                            } else {
                              setRemainingTimeMessage("");
                              clearInterval(interval);
                            }
                          }
                        }, 1000);
                        return () => clearInterval(interval);
                      }, []);
                      return remainingTimeMessage;
                    })()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <IonModal
          isOpen={showPreview}
          onDidDismiss={() => setShowPreview(false)}
        >
          <IonHeader>
            <IonToolbar>
              <IonButtons slot="start">
                <IonButton onClick={() => setShowPreview(false)}>
                  Back
                </IonButton>
              </IonButtons>
              <IonTitle>Review Image</IonTitle>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <div className="max-w-md mx-auto">
              <div className="mb-8">
                <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden">
                  <IonImg
                    src={previewImage}
                    alt="Preview"
                    className="w-full aspect-video object-cover"
                  />
                </div>
              </div>

              {previewImage && Object.keys(previewEmotions).length > 0 && (
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-4 px-4">
                    <h2 className="text-base font-medium text-[var(--ion-text-color)] outfit">
                      Detected Emotions
                    </h2>
                    {!isEditingEmotions && (
                      <IonButton
                        size="small"
                        onClick={() => setIsEditingEmotions(true)}
                        className="bg-[var(--ion-color-primary)] text-white rounded-full px-4 py-1 shadow-sm hover:shadow-md transition-shadow duration-200 flex items-center gap-2"
                      >
                        <span className="text-base">✏️</span>
                        Edit
                      </IonButton>
                    )}
                  </div>
                  <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden p-4">
                    <div className="space-y-6">
                      {Object.entries(previewEmotions).map(
                        ([category, value]) => {
                          const categoryData = emotionCategories.find(
                            (c) => c.label === category
                          );
                          if (!categoryData) return null;

                          return (
                            <div key={category} className="space-y-2">
                              <div className="font-medium text-[var(--ion-text-color)] text-base">
                                {category}
                              </div>
                              <div className="flex items-center gap-2 bg-[var(--ion-color-light)] p-3 rounded-xl">
                                <div className="flex items-center gap-2">
                                  {categoryData.values.map((emotion) => (
                                    <div
                                      key={emotion.value}
                                      onClick={() => {
                                        if (isEditingEmotions) {
                                          setPreviewEmotions((prev) => ({
                                            ...prev,
                                            [category]: emotion.value,
                                          }));
                                        }
                                      }}
                                      className={`relative p-2 rounded-full transition-all duration-200 cursor-pointer ${
                                        emotion.value === value
                                          ? "bg-[var(--ion-color-primary)] bg-opacity-10"
                                          : isEditingEmotions
                                          ? "hover:bg-[var(--ion-color-light)]"
                                          : ""
                                      }`}
                                    >
                                      <span className="text-2xl">
                                        {emotion.emoji}
                                      </span>
                                      {emotion.value === value && (
                                        <div className="absolute inset-0 border-2 border-[var(--ion-color-primary)] rounded-full" />
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-center space-x-4">
                <IonButton
                  onClick={() => {
                    setShowPreview(false);
                    setIsEditingEmotions(false);
                  }}
                  className="w-full"
                  color="medium"
                >
                  Cancel
                </IonButton>
                <IonButton
                  onClick={async () => {
                    saveImage();
                    setIsEditingEmotions(false);
                    await Preferences.set({
                      key: "lastSubmissionTime",
                      value: Date.now().toString(),
                    });
                  }}
                  className="w-full"
                  disabled={
                    !previewImage ||
                    (() => {
                      let isDisabled = false;
                      Preferences.get({ key: "lastSubmissionTime" }).then(
                        (lastSubmissionTime) => {
                          if (lastSubmissionTime.value) {
                            const elapsedTime =
                              Date.now() -
                              parseInt(lastSubmissionTime.value, 10);
                            useEffect(() => {
                              const blurElement = document.querySelector(
                                ".bg-[var(--ion-background-secondary)]"
                              );
                              if (blurElement) {
                                blurElement.classList.add("blur-sm");
                                setTimeout(() => {
                                  blurElement.classList.remove("blur-sm");
                                }, 2000); // Adjust the duration of the blur effect as needed
                              }
                            }, []);
                            const remainingTime = 30 * 60 * 1000 - elapsedTime;
                            if (remainingTime > 0) {
                              isDisabled = true;
                              setToastMessage(
                                `Please wait ${Math.ceil(
                                  remainingTime / 60000
                                )} minutes before submitting again.`
                              );
                              setProcessingImage(true);
                            }
                          }
                        }
                      );
                      return isDisabled;
                    })()
                  }
                >
                  Submit & Save
                </IonButton>
              </div>
            </div>
          </IonContent>
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          position="bottom"
          color="primary"
        />
      </IonContent>
    </IonPage>
  );
};

export default Home;
