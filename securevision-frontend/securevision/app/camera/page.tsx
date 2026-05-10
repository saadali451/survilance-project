'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Camera, Upload, Play, Square, Loader2, CheckCircle2, AlertCircle,
  MonitorPlay, Film, Shield
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { getLiveFeedUrl, uploadVideo, isAuthenticated, uploadImage } from '@/lib/api';

type Tab = 'live' | 'upload' | 'image';

export default function CameraPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('live');
  const [liveActive, setLiveActive] = useState(false);
  const [liveFeedUrl, setLiveFeedUrl] = useState('');

  // Upload state
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  // Image Upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadMsg, setImageUploadMsg] = useState('');
  const [imageUploadError, setImageUploadError] = useState('');
  const [imageDragOver, setImageDragOver] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
    setLiveFeedUrl(getLiveFeedUrl());
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadMsg('');
    setUploadError('');
    try {
      const res = await uploadVideo(file);
      setUploadMsg(res.message);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type.startsWith('video/')) {
      setFile(dropped);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F]">
      <Navbar />

      <main className="pt-16">
        {/* Header */}
        <div className="border-b border-[#1E1E2E] bg-[#0A0A0F]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-600/10 rounded-lg flex items-center justify-center">
                <Camera size={18} className="text-red-400" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs text-gray-600 font-mono uppercase tracking-widest mb-0.5">
                  <Shield size={11} className="text-red-500" />
                  SecureVision / Camera
                </div>
                <h1 className="font-heading text-3xl font-bold uppercase tracking-tight">Camera Control</h1>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mt-6 border-b border-[#1E1E2E]">
              {([
                { id: 'live' as Tab, label: 'Live Feed', icon: MonitorPlay },
                { id: 'image' as Tab, label: 'Upload Image', icon: Camera },
                { id: 'upload' as Tab, label: 'Upload Video', icon: Film },
              ]).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-all -mb-px
                    ${tab === id
                      ? 'border-red-500 text-red-400'
                      : 'border-transparent text-gray-500 hover:text-gray-300'
                    }`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Live Feed Tab */}
          {tab === 'live' && (
            <div className="animate-slide-up space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-xl font-bold uppercase">Live Camera Feed</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Real-time video with AI threat detection overlay
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {liveActive && (
                    <div className="flex items-center gap-1.5 text-xs text-green-400 font-mono">
                      <span className="w-1.5 h-1.5 bg-green-400 rounded-full blink" />
                      STREAMING
                    </div>
                  )}
                  <button
                    onClick={() => setLiveActive(!liveActive)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded text-sm font-semibold transition-all duration-200
                      ${liveActive
                        ? 'bg-red-600/20 text-red-400 border border-red-600/40 hover:bg-red-600/30'
                        : 'bg-red-600 text-white hover:bg-red-700 hover:shadow-[0_0_20px_rgba(232,32,26,0.4)]'
                      }`}
                  >
                    {liveActive ? (
                      <><Square size={14} fill="currentColor" /> Stop Feed</>
                    ) : (
                      <><Play size={14} fill="currentColor" /> Start Feed</>
                    )}
                  </button>
                </div>
              </div>

              {/* Camera viewport */}
              <div className="rounded-xl border border-[#1E1E2E] overflow-hidden bg-[#0A0A0A] aspect-video relative">
                {liveActive ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={liveFeedUrl}
                      alt="Live camera feed"
                      className="w-full h-full object-cover"
                    />
                    {/* Scan overlay */}
                    <div className="absolute inset-0 scan-overlay pointer-events-none" />
                    {/* HUD overlays */}
                    <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 backdrop-blur px-3 py-1.5 rounded border border-red-600/40">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full blink" />
                      <span className="text-[11px] font-mono text-red-400 tracking-widest">REC LIVE</span>
                    </div>
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur px-3 py-1.5 rounded border border-[#1E1E2E]">
                      <span className="text-[10px] font-mono text-gray-500">CAM_01 / AI-ENABLED</span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                      <div className="bg-black/60 backdrop-blur px-3 py-1.5 rounded border border-[#1E1E2E] text-[10px] font-mono text-gray-500">
                        DETECTION: WEAPON
                      </div>
                      <div className="bg-black/60 backdrop-blur px-3 py-1.5 rounded border border-[#1E1E2E] text-[10px] font-mono text-gray-500">
                        THRESHOLD: 60%
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Camera className="w-16 h-16 text-gray-700 mb-4" />
                    <p className="text-gray-600 text-sm font-mono tracking-widest uppercase">Feed Inactive</p>
                    <p className="text-gray-700 text-xs mt-1">Press Start Feed to connect</p>
                  </div>
                )}
              </div>

              {/* Info cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Feed Source', val: 'Camera Index 1', mono: true },
                  { label: 'Detection Classes', val: 'Weapon, Handbag, Phone, Person', mono: false },
                  { label: 'Alert Cooldown', val: '60 seconds', mono: true },
                ].map(({ label, val, mono }) => (
                  <div key={label} className="rounded-lg border border-[#1E1E2E] bg-[#12121A] p-4">
                    <p className="text-xs text-gray-600 uppercase tracking-widest mb-1">{label}</p>
                    <p className={`text-sm text-white ${mono ? 'font-mono' : ''}`}>{val}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload Tab */}
          {tab === 'upload' && (
            <div className="animate-slide-up space-y-6 max-w-2xl">
              <div>
                <h2 className="font-heading text-xl font-bold uppercase">Upload Video for Analysis</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Upload recorded footage — the AI will scan it for threats and log any detections.
                </p>
              </div>

              {/* Drop zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-xl border-2 border-dashed p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-200
                  ${dragOver
                    ? 'border-red-500/60 bg-red-600/10'
                    : file
                    ? 'border-green-600/40 bg-green-600/5'
                    : 'border-[#1E1E2E] hover:border-red-600/30 hover:bg-red-600/5'
                  }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={e => setFile(e.target.files?.[0] || null)}
                />

                {file ? (
                  <>
                    <Film className="w-10 h-10 text-green-400 mb-3" />
                    <p className="font-medium text-green-400">{file.name}</p>
                    <p className="text-xs text-gray-600 mt-1 font-mono">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    <p className="text-xs text-gray-600 mt-3">Click to change file</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-gray-600 mb-3" />
                    <p className="text-gray-400 font-medium">Drop video file here</p>
                    <p className="text-xs text-gray-600 mt-1">or click to browse</p>
                    <p className="text-[10px] text-gray-700 mt-3 font-mono uppercase tracking-widest">
                      MP4, AVI, MOV supported
                    </p>
                  </>
                )}
              </div>

              {uploadMsg && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-green-600/10 border border-green-600/30 text-green-400 text-sm">
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                  {uploadMsg}
                </div>
              )}

              {uploadError && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-red-600/10 border border-red-600/30 text-red-400 text-sm">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  {uploadError}
                </div>
              )}

              <button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="flex items-center gap-2 px-8 py-3.5 bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded transition-all hover:shadow-[0_0_25px_rgba(232,32,26,0.35)]"
              >
                {uploading ? (
                  <><Loader2 size={16} className="animate-spin" /> Processing Video…</>
                ) : (
                  <><Upload size={16} /> Upload & Analyze</>
                )}
              </button>

              <div className="rounded-lg border border-[#1E1E2E] bg-[#12121A] p-4 text-sm text-gray-500 space-y-1">
                <p className="font-medium text-gray-400">How it works:</p>
                <p>1. Video is scanned frame-by-frame by the ML engine</p>
                <p>2. Threats above 60% confidence are flagged and logged</p>
                <p>3. Notifications are sent automatically for weapon detections</p>
                <p>4. View results in the <a href="/dashboard" className="text-red-400 hover:underline">Dashboard</a></p>
              </div>
            </div>
          )}
          {/* Upload Image Tab */}
          {tab === 'image' && (
            <div className="animate-slide-up space-y-6 max-w-2xl">
              <div>
                <h2 className="font-heading text-xl font-bold uppercase">Upload Image for Analysis</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Upload a single frame — the AI will scan it instantly and return a marked-up image.
                </p>
              </div>

              {/* Drop zone */}
              <div
                onDragOver={e => { e.preventDefault(); setImageDragOver(true); }}
                onDragLeave={() => setImageDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setImageDragOver(false);
                  const dropped = e.dataTransfer.files[0];
                  if (dropped && dropped.type.startsWith('image/')) {
                    setImageFile(dropped);
                    setImagePreviewUrl('');
                  }
                }}
                onClick={() => imageInputRef.current?.click()}
                className={`rounded-xl border-2 border-dashed p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-200
                  ${imageDragOver
                    ? 'border-red-500/60 bg-red-600/10'
                    : imageFile
                    ? 'border-green-600/40 bg-green-600/5'
                    : 'border-[#1E1E2E] hover:border-red-600/30 hover:bg-red-600/5'
                  }`}
              >
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => {
                    const f = e.target.files?.[0] || null;
                    setImageFile(f);
                    setImagePreviewUrl('');
                  }}
                />

                {imageFile ? (
                  <>
                    <Camera className="w-10 h-10 text-green-400 mb-3" />
                    <p className="font-medium text-green-400">{imageFile.name}</p>
                    <p className="text-xs text-gray-600 mt-1 font-mono">
                      {(imageFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    <p className="text-xs text-gray-600 mt-3">Click to change file</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-gray-600 mb-3" />
                    <p className="text-gray-400 font-medium">Drop image file here</p>
                    <p className="text-xs text-gray-600 mt-1">or click to browse</p>
                    <p className="text-[10px] text-gray-700 mt-3 font-mono uppercase tracking-widest">
                      JPG, PNG, WEBP supported
                    </p>
                  </>
                )}
              </div>

              {imageUploadMsg && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-green-600/10 border border-green-600/30 text-green-400 text-sm">
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                  {imageUploadMsg}
                </div>
              )}

              {imageUploadError && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-red-600/10 border border-red-600/30 text-red-400 text-sm">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  {imageUploadError}
                </div>
              )}

              {imagePreviewUrl && (
                <div className="rounded-xl border border-[#1E1E2E] overflow-hidden bg-[#0A0A0A] aspect-video relative mt-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagePreviewUrl} alt="Analyzed output" className="w-full h-full object-contain" />
                  <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 backdrop-blur px-3 py-1.5 rounded border border-green-600/40">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    <span className="text-[11px] font-mono text-green-400 tracking-widest">ANALYZED</span>
                  </div>
                </div>
              )}

              <button
                onClick={async () => {
                  if (!imageFile) return;
                  setImageUploading(true);
                  setImageUploadMsg('');
                  setImageUploadError('');
                  try {
                    const blob = await uploadImage(imageFile);
                    setImageUploadMsg('Image analyzed successfully! (See preview below)');
                    setImagePreviewUrl(URL.createObjectURL(blob));
                  } catch (err: unknown) {
                    setImageUploadError(err instanceof Error ? err.message : 'Upload failed');
                  } finally {
                    setImageUploading(false);
                  }
                }}
                disabled={!imageFile || imageUploading}
                className="flex items-center gap-2 px-8 py-3.5 bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded transition-all hover:shadow-[0_0_25px_rgba(232,32,26,0.35)]"
              >
                {imageUploading ? (
                  <><Loader2 size={16} className="animate-spin" /> Analyzing Image…</>
                ) : (
                  <><Upload size={16} /> Scan Image</>
                )}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
