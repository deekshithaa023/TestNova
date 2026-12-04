'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, Camera, CheckCircle2, Image as ImageIcon, Loader2 } from 'lucide-react';
import { getAuthToken, API_BASE } from '@/lib/api';

interface ImageUploaderProps {
  sessionToken: string;
  questionId: number;
  existingImagePath?: string | null;
  onUploadSuccess: (imagePath: string, ocrText?: string) => void;
}

export default function ImageUploader({
  sessionToken,
  questionId,
  existingImagePath,
  onUploadSuccess,
}: ImageUploaderProps) {
  const backendHost = API_BASE.replace('/api/v1', '');
  const [preview, setPreview] = useState<string | null>(existingImagePath ? `${backendHost}${existingImagePath}` : null);
  const [uploading, setUploading] = useState(false);
  const [ocrText, setOcrText] = useState<string | null>(null);
  const [cameraMode, setCameraMode] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraVideoRef = useRef<HTMLVideoElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await uploadFile(file);
    }
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    setPreview(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append('question_id', String(questionId));
    formData.append('file', file);

    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE}/sessions/${sessionToken}/upload-image`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Upload failed');

      setPreview(`${backendHost}${data.image_path}`);
      setOcrText(data.ocr_extracted_text || null);
      onUploadSuccess(data.image_path, data.ocr_extracted_text);
    } catch (err: any) {
      alert(`Upload error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const startCamera = async () => {
    setCameraMode(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (cameraVideoRef.current) {
        cameraVideoRef.current.srcObject = stream;
        cameraVideoRef.current.play();
      }
    } catch (err) {
      alert('Unable to access camera for snapshot.');
      setCameraMode(false);
    }
  };

  const captureCameraSnapshot = () => {
    if (!cameraVideoRef.current) return;
    const video = cameraVideoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `handwritten_ans_${questionId}.png`, { type: 'image/png' });
          const stream = video.srcObject as MediaStream;
          if (stream) stream.getTracks().forEach((t) => t.stop());
          setCameraMode(false);
          uploadFile(file);
        }
      });
    }
  };

  return (
    <div className="space-y-4 bg-slate-900 border border-slate-800 rounded-xl p-4">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
          Upload Handwritten Answer Image
        </label>
        <span className="text-[11px] text-slate-400">JPG, PNG, WEBP</span>
      </div>

      {cameraMode ? (
        <div className="space-y-3">
          <div className="relative bg-black rounded-lg overflow-hidden h-48 border border-slate-700 flex items-center justify-center">
            <video ref={cameraVideoRef} className="w-full h-full object-cover" />
          </div>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={captureCameraSnapshot}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 px-3 rounded-lg text-xs transition"
            >
              Capture Snapshot & Upload
            </button>
            <button
              type="button"
              onClick={() => setCameraMode(false)}
              className="bg-slate-700 hover:bg-slate-600 text-slate-200 py-2 px-3 rounded-lg text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-950/50 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition text-center space-y-2 group"
          >
            <UploadCloud className="h-8 w-8 text-slate-400 group-hover:text-sky-400 transition" />
            <span className="text-xs font-medium text-slate-300">Click or Drag Image Here</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <button
            type="button"
            onClick={startCamera}
            className="border border-slate-700 hover:border-sky-500 bg-slate-950/50 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition text-center space-y-2 text-slate-300 hover:text-white"
          >
            <Camera className="h-8 w-8 text-sky-400" />
            <span className="text-xs font-medium">Use Live Webcam Capture</span>
          </button>
        </div>
      )}

      {uploading && (
        <div className="flex items-center space-x-2 text-sky-400 text-xs font-medium animate-pulse">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Uploading and processing OCR text...</span>
        </div>
      )}

      {preview && !cameraMode && (
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-emerald-400">
            <span className="flex items-center space-x-1">
              <CheckCircle2 className="h-4 w-4" />
              <span>Image Attached</span>
            </span>
          </div>
          <div className="h-32 bg-slate-900 rounded overflow-hidden flex items-center justify-center border border-slate-800">
            <img src={preview} alt="Answer Preview" className="max-h-full max-w-full object-contain" />
          </div>
          {ocrText && (
            <div className="text-[11px] bg-slate-900 p-2 rounded text-slate-300 font-mono border border-slate-800">
              <span className="text-sky-400 font-semibold block mb-1">OCR Extracted Text:</span>
              <p className="line-clamp-2">{ocrText}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
