import React, { useState, useEffect, useRef } from 'react';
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
} from '@ionic/react';
import * as faceapi from 'face-api.js';
import EmojiPicker, { emotionCategories } from '../components/EmojiPicker';
import { Preferences } from '@capacitor/preferences';

interface CapturedImage {
  id: string;
  timestamp: string;
  imageData: string;
  emotions: Record<string, number>;
}

const Home: React.FC = () => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [detectedEmotions, setDetectedEmotions] = useState<Record<string, number>>({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [currentImageId, setCurrentImageId] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>('');
  const [previewEmotions, setPreviewEmotions] = useState<Record<string, number>>({});
  const [isEditingEmotions, setIsEditingEmotions] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const loadModels = async () => {
      try {
        console.log('Starting to load face detection models...');
        await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
        await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
        await faceapi.nets.faceExpressionNet.loadFromUri('/models');
        console.log('All face detection models loaded successfully');
      } catch (error) {
        console.error('Error loading face detection models:', error);
        setShowToast(true);
        setToastMessage('Error loading face detection models. Please check the console for details.');
      }
    };

    loadModels();
  }, []);

  const generateUniqueId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  const captureAndPreviewImage = async () => {
    if (!canvasRef.current || !videoRef.current) return;

    try {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = videoRef.current.videoWidth;
      tempCanvas.height = videoRef.current.videoHeight;
      const tempCtx = tempCanvas.getContext('2d');
      
      if (!tempCtx) return;

      tempCtx.drawImage(videoRef.current, 0, 0);
      const imageData = tempCanvas.toDataURL('image/jpeg', 0.8);
      
      if (!currentImageId) {
        setCurrentImageId(generateUniqueId());
      }

      // Get the latest face detection results
      const detections = await faceapi.detectAllFaces(
        videoRef.current,
        new faceapi.TinyFaceDetectorOptions({
          inputSize: 224,
          scoreThreshold: 0.2
        })
      )
      .withFaceLandmarks()
      .withFaceExpressions();

      if (detections.length > 0) {
        const expressions = detections[0].expressions;
        console.log('Raw emotion data for capture:', expressions);

        // Map face detection emotions to our new categories
        const mappedEmotions: Record<string, number> = {};
        
        // Mood mapping (from happy/sad)
        if (expressions.happy > 0.5) {
          mappedEmotions['Mood'] = expressions.happy > 0.8 ? 5 : 4;
        } else if (expressions.sad > 0.5) {
          mappedEmotions['Mood'] = expressions.sad > 0.8 ? 1 : 2;
        } else {
          mappedEmotions['Mood'] = 3;
        }

        // Energy mapping (from surprised)
        if (expressions.surprised > 0.5) {
          mappedEmotions['Energy'] = expressions.surprised > 0.8 ? 5 : 4;
        } else {
          mappedEmotions['Energy'] = 3;
        }

        // Stress mapping (from angry/fearful)
        const stressLevel = Math.max(
          expressions.angry || 0,
          expressions.fearful || 0
        );
        if (stressLevel > 0.5) {
          mappedEmotions['Stress'] = stressLevel > 0.8 ? 5 : 4;
        } else {
          mappedEmotions['Stress'] = 3;
        }

        // Focus mapping (from neutral)
        if (expressions.neutral > 0.7) {
          mappedEmotions['Focus'] = 4;
        } else {
          mappedEmotions['Focus'] = 3;
        }

        console.log('Mapped emotions for capture:', mappedEmotions);

        // Show detected emotions immediately
        const detectedEmojis = Object.entries(mappedEmotions)
          .map(([category, value]) => {
            const categoryData = emotionCategories.find(c => c.label === category);
            if (!categoryData) return null;
            const emotionValue = categoryData.values.find(v => v.value === value);
            if (!emotionValue) return null;
            return {
              emoji: emotionValue.emoji,
              label: category,
              value: emotionValue.label
            };
          })
          .filter(Boolean);

        console.log('Detected emotions:', detectedEmojis);
        setShowToast(true);
        setToastMessage(`Detected: ${detectedEmojis.map(e => `${e?.emoji} ${e?.value}`).join(' ')}`);

        setPreviewImage(imageData);
        setPreviewEmotions(mappedEmotions);
        setShowPreview(true);
      } else {
        console.log('No face detected in capture');
        setShowToast(true);
        setToastMessage('No face detected. Please try again.');
      }
    } catch (error) {
      console.error('Error capturing image:', error);
      setShowToast(true);
      setToastMessage('Error capturing image');
    }
  };

  const saveImage = async () => {
    try {
      const newImage: CapturedImage = {
        id: currentImageId,
        timestamp: new Date().toISOString(),
        imageData: previewImage,
        emotions: previewEmotions
      };

      const existingImages = await Preferences.get({ key: 'capturedImages' });
      const images = existingImages.value ? JSON.parse(existingImages.value) : [];
      images.push(newImage);
      await Preferences.set({ key: 'capturedImages', value: JSON.stringify(images) });

      setShowPreview(false);
      setShowToast(true);
      setToastMessage('Image saved successfully!');
      setCurrentImageId(''); // Reset the ID after saving
    } catch (error) {
      console.error('Error saving image:', error);
      setShowToast(true);
      setToastMessage('Error saving image');
    }
  };

  const startCamera = async () => {
    try {
      if (!videoRef.current || !canvasRef.current) {
        console.error('Video or canvas reference is null');
        return;
      }

      console.log('Attempting to access camera...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480,
          facingMode: 'user'
        }
      });

      videoRef.current.srcObject = stream;
      
      await new Promise<void>((resolve) => {
        if (videoRef.current) {
          videoRef.current.onloadedmetadata = async () => {
            await videoRef.current!.play();
            resolve();
          };
        }
      });

      const displaySize = {
        width: 640,
        height: 480
      };
      
      canvasRef.current.width = displaySize.width;
      canvasRef.current.height = displaySize.height;
      
      faceapi.matchDimensions(canvasRef.current, displaySize);
      setIsCameraActive(true);
      
      const detectFaces = async () => {
        if (!videoRef.current || !canvasRef.current) {
          console.log('Video or canvas refs lost');
          return;
        }

        try {
          const detections = await faceapi.detectAllFaces(
            videoRef.current,
            new faceapi.TinyFaceDetectorOptions({
              inputSize: 224,
              scoreThreshold: 0.2
            })
          )
          .withFaceLandmarks()
          .withFaceExpressions();

          const ctx = canvasRef.current.getContext('2d');
          if (!ctx) {
            console.error('Could not get canvas context');
            return;
          }

          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

          if (detections.length > 0) {
            const expressions = detections[0].expressions;
            console.log('Raw emotion data:', expressions);

            const newEmotions: Record<string, number> = {};

            // Mood mapping (from happy/sad)
            if (expressions.happy > 0.5) {
              newEmotions['Mood'] = expressions.happy > 0.8 ? 5 : 4;
            } else if (expressions.sad > 0.5) {
              newEmotions['Mood'] = expressions.sad > 0.8 ? 1 : 2;
            } else {
              newEmotions['Mood'] = 3;
            }

            // Energy mapping (from surprised)
            if (expressions.surprised > 0.5) {
              newEmotions['Energy'] = expressions.surprised > 0.8 ? 5 : 4;
            } else {
              newEmotions['Energy'] = 3;
            }

            // Stress mapping (from angry/fearful)
            const stressLevel = Math.max(
              expressions.angry || 0,
              expressions.fearful || 0
            );
            if (stressLevel > 0.5) {
              newEmotions['Stress'] = stressLevel > 0.8 ? 5 : 4;
            } else {
              newEmotions['Stress'] = 3;
            }

            // Focus mapping (from neutral)
            if (expressions.neutral > 0.7) {
              newEmotions['Focus'] = 4;
            } else {
              newEmotions['Focus'] = 3;
            }

            console.log('Mapped emotions:', newEmotions);
            setDetectedEmotions(newEmotions);

            // Draw emotion text on canvas
            ctx.fillStyle = 'white';
            ctx.font = '16px Arial';
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 2;

            let yOffset = 20;
            Object.entries(newEmotions).forEach(([category, value]) => {
              const categoryData = emotionCategories.find(c => c.label === category);
              if (!categoryData) return;
              const emotionValue = categoryData.values.find(v => v.value === value);
              if (!emotionValue) return;
              
              const text = `${emotionValue.emoji} ${category}: ${emotionValue.label}`;
              const x = canvasRef.current!.width - 150;
              ctx.strokeText(text, x, yOffset);
              ctx.fillText(text, x, yOffset);
              yOffset += 20;
            });
          }
        } catch (error) {
          console.error('Error in face detection:', error);
        }

        if (videoRef.current && canvasRef.current) {
          requestAnimationFrame(detectFaces);
        }
      };

      detectFaces();
    } catch (error) {
      console.error('Error starting camera:', error);
      setShowToast(true);
      setToastMessage('Could not access camera. Please check permissions.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setDetectedEmotions({});
  };

  const handleEmotionsSelected = (emotions: Record<string, number>, context: string) => {
    console.log('Selected emotions:', emotions);
    console.log('Context:', context);
    // Here you can handle the submission of emotions and context
  };

  return (
    <IonPage className="font-outfit">
      <IonHeader className="bg-transparent">
        <IonToolbar className="px-4">
          <div className="flex items-center justify-center w-full">
            <IonTitle className="text-xl font-medium text-[var(--ion-text-color)] outfit">Insight</IonTitle>
          </div>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <div className="max-w-md mx-auto">
          <div className="mb-8">
            <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden p-4">
              <div className="flex justify-center space-x-4">
                <IonButton
                  onClick={isCameraActive ? stopCamera : startCamera}
                  className="w-full"
                >
                  {isCameraActive ? 'Stop Camera' : 'Use Camera for Emotion Detection'}
                </IonButton>
                {isCameraActive && (
                  <IonButton
                    onClick={captureAndPreviewImage}
                    className="w-full"
                    color="secondary"
                  >
                    Capture Image
                  </IonButton>
                )}
              </div>

              <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden mt-4">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                  style={{ 
                    display: 'block',
                    transform: 'scaleX(-1)',
                    visibility: isCameraActive ? 'visible' : 'hidden'
                  }}
                />
                <canvas
                  ref={canvasRef}
                  className="absolute top-0 left-0 w-full h-full"
                  style={{ 
                    display: 'block',
                    transform: 'none',
                    visibility: isCameraActive ? 'visible' : 'hidden',
                    zIndex: 1
                  }}
                />
              </div>
            </div>
          </div>
          
        </div>

        <IonModal isOpen={showPreview} onDidDismiss={() => setShowPreview(false)}>
          <IonHeader>
            <IonToolbar>
              <IonButtons slot="start">
                <IonButton onClick={() => setShowPreview(false)}>Back</IonButton>
              </IonButtons>
              <IonTitle>Review Image</IonTitle>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <div className="max-w-md mx-auto">
              <div className="mb-8">
                <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden">
                  <img 
                    src={previewImage} 
                    alt="Preview" 
                    className="w-full aspect-video object-cover"
                  />
                </div>
              </div>

              <div className="mb-8">
                <div className="flex justify-between items-center mb-6 px-4">
                  <h2 className="text-lg font-medium text-[var(--ion-text-color)] outfit">
                    Detected Emotions
                  </h2>
                  {!isEditingEmotions && (
                    <IonButton
                      size="small"
                      onClick={() => setIsEditingEmotions(true)}
                      className="bg-[var(--ion-color-primary)] text-white rounded-full px-6 py-2 shadow-sm hover:shadow-md transition-shadow duration-200 flex items-center gap-2"
                    >
                      <span className="text-lg">✏️</span>
                      Edit Emotions
                    </IonButton>
                  )}
                </div>
                <div className="bg-[var(--ion-card-background)] rounded-2xl shadow-sm overflow-hidden p-6">
                  <div className="space-y-8">
                    {Object.entries(previewEmotions).map(([category, value]) => {
                      const categoryData = emotionCategories.find(c => c.label === category);
                      if (!categoryData) return null;
                      
                      return (
                        <div
                          key={category}
                          className="space-y-3"
                        >
                          <div className="font-medium text-[var(--ion-text-color)] text-lg">
                            {category}
                          </div>
                          <div className="flex items-center gap-4 bg-[var(--ion-color-light)] p-4 rounded-xl">
                            <div className="flex items-center gap-3">
                              {categoryData.values.map((emotion) => (
                                <div
                                  key={emotion.value}
                                  onClick={() => {
                                    if (isEditingEmotions) {
                                      setPreviewEmotions(prev => ({
                                        ...prev,
                                        [category]: emotion.value
                                      }));
                                    }
                                  }}
                                  className={`relative p-3 rounded-full transition-all duration-200 cursor-pointer ${
                                    emotion.value === value
                                      ? 'bg-[var(--ion-color-primary)] bg-opacity-10'
                                      : isEditingEmotions
                                        ? 'hover:bg-[var(--ion-color-light)]'
                                        : ''
                                  }`}
                                >
                                  <span className="text-3xl">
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
                    })}
                  </div>
                </div>
              </div>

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
                  onClick={() => {
                    saveImage();
                    setIsEditingEmotions(false);
                  }}
                  className="w-full"
                >
                  Submit & Save
                </IonButton>
              </div>
            </div>
          </IonContent>
        </IonModal>
      </IonContent>

      <IonToast
        isOpen={showToast}
        onDidDismiss={() => setShowToast(false)}
        message={toastMessage}
        duration={3000}
        position="bottom"
        color="primary"
      />
    </IonPage>
  );
};

export default Home;
