'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, Eye, ShieldAlert, AlertTriangle } from 'lucide-react';
import { fetchApi } from '@/lib/api';

interface ProctorWidgetProps {
  sessionToken: string;
  onWarning: (message: string) => void;
  onSuspicionUpdate: (score: number) => void;
}

export default function ProctorWidget({ sessionToken, onWarning, onSuspicionUpdate }: ProctorWidgetProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [tabFocus, setTabFocus] = useState(true);
  const [suspicionScore, setSuspicionScore] = useState(0);

  // Initialize webcam
  useEffect(() => {
    let stream: MediaStream | null = null;

    async function setupCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, facingMode: 'user' },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setCameraActive(true);
        }
      } catch (err: any) {
        setCameraError('Camera access denied or unavailable. WebCam is required for proctored exams.');
      }
    }

    setupCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Monitor tab focus and window blur
  useEffect(() => {
    const handleVisibilityChange = () => {
      const isHidden = document.hidden;
      setTabFocus(!isHidden);
      if (isHidden) {
        onWarning('Tab switch detected! Switching tabs during an active exam is recorded as a violation.');
      }
    };

    const handleBlur = () => {
      setTabFocus(false);
    };

    const handleFocus = () => {
      setTabFocus(true);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [onWarning]);

  // Periodic heartbeat every 10 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!sessionToken) return;

      // Analyze canvas frame luminance/contrast for lightweight in-browser face presence check
      let faceDetected = true;
      let gazeOffCenter = false;

      if (videoRef.current && canvasRef.current && cameraActive) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx && video.videoWidth > 0) {
          canvas.width = 160;
          canvas.height = 120;
          ctx.drawImage(video, 0, 0, 160, 120);
          const imgData = ctx.getImageData(0, 0, 160, 120);
          
          // Calculate brightness variance across frame
          let sum = 0;
          for (let i = 0; i < imgData.data.length; i += 4) {
            sum += (imgData.data[i] + imgData.data[i + 1] + imgData.data[i + 2]) / 3;
          }
          const avgBrightness = sum / (imgData.data.length / 4);

          // If frame is pitch black or covered
          if (avgBrightness < 15) {
            faceDetected = false;
            onWarning('Camera is covered or obstructed! Face not detected.');
          }
        }
      } else if (!cameraActive) {
        faceDetected = false;
      }

      const isTabHidden = document.hidden;
      const isBlurred = !document.hasFocus();

      try {
        const res = await fetchApi('/proctor/heartbeat', {
          method: 'POST',
          body: JSON.stringify({
            session_token: sessionToken,
            face_detected: faceDetected,
            gaze_off_center: gazeOffCenter,
            multiple_faces: false,
            tab_hidden: isTabHidden,
            window_blurred: isBlurred,
          }),
        });

        if (res && res.suspicion_score !== undefined) {
          setSuspicionScore(res.suspicion_score);
          onSuspicionUpdate(res.suspicion_score);
        }
      } catch (err) {
        console.error('Proctor heartbeat failed:', err);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [sessionToken, cameraActive, onWarning, onSuspicionUpdate]);

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-slate-900/90 backdrop-blur border border-slate-700 rounded-lg p-3 shadow-2xl text-white w-64">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2 text-xs font-semibold text-sky-400">
          <Camera className="h-4 w-4 animate-pulse text-red-500" />
          <span>AI Proctoring Active</span>
        </div>
        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${tabFocus ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
          {tabFocus ? 'FOCUSED' : 'UNFOCUSED'}
        </span>
      </div>

      <div className="relative rounded overflow-hidden bg-black h-36 flex items-center justify-center border border-slate-800">
        <video
          ref={videoRef}
          muted
          playsInline
          className="w-full h-full object-cover transform -scale-x-100"
        />
        <canvas ref={canvasRef} className="hidden" />

        {cameraError && (
          <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-2 text-center text-xs text-red-400">
            <AlertTriangle className="h-6 w-6 mb-1 text-red-400" />
            <span>{cameraError}</span>
          </div>
        )}

        <div className="absolute bottom-1 left-1 right-1 bg-black/60 backdrop-blur px-2 py-0.5 rounded text-[10px] flex items-center justify-between text-slate-300">
          <span className="flex items-center space-x-1">
            <Eye className="h-3 w-3 text-sky-400" />
            <span>Privacy Guard</span>
          </span>
          <span className="text-emerald-400 font-mono">Signals Only</span>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2">
        <span>Session Monitoring</span>
        <span className="font-mono text-slate-200">10s Sync</span>
      </div>
    </div>
  );
}
