'use client';

import { useState } from 'react';
import { cameras, lenses } from '@/lib/camera-data';
import { processVideoWithOverlay } from '@/lib/ffmpeg-processor';
import { OverlayPreview } from '@/components/overlay-preview';
import { saveAs } from 'file-saver';

export default function Page() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [selectedCamera, setSelectedCamera] = useState(cameras[0].id);
  const [selectedLens, setSelectedLens] = useState(lenses[0].id);
  const [creatorName, setCreatorName] = useState('');
  const [locationName, setLocationName] = useState('');
  const [watermark, setWatermark] = useState('');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoPreview(url);
    }
  };

  const handleDownload = async () => {
    if (!videoFile) return;

    const camera = cameras.find((c) => c.id === selectedCamera);
    const lens = lenses.find((l) => l.id === selectedLens);

    if (!camera || !lens) return;

    setProcessing(true);
    try {
      const blob = await processVideoWithOverlay(
        videoFile,
        camera.image,
        camera.name,
        camera.specs,
        lens.image,
        lens.name,
        lens.specs,
        camera.logo,
        setProgress,
        creatorName,
        locationName,
        watermark,
        camera.logo,
        lens.logo
      );

      saveAs(blob, 'video-with-overlay.mp4');
    } catch (error) {
      console.error('Error processing video:', error);
      alert('Error processing video. Please try again.');
    } finally {
      setProcessing(false);
      setProgress(0);
    }
  };

  const camera = cameras.find((c) => c.id === selectedCamera);
  const lens = lenses.find((l) => l.id === selectedLens);

  if (!camera || !lens) return null;

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
       
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Video Upload */}
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-semibold text-gray-900">1. Upload Video</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-white">
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                className="hidden"
                id="video-input"
              />
              <label htmlFor="video-input" className="cursor-pointer">
                {videoFile ? (
                  <div>
                    <p className="font-semibold text-lg">{videoFile.name}</p>
                    <p className="text-sm text-gray-600 mt-2">Click to change</p>
                  </div>
                ) : (
                  <div>
                    <div className="text-4xl mb-4">📹</div>
                    <p className="font-semibold text-lg mb-1">Click to upload</p>
                    <p className="text-sm text-gray-600">or drag and drop</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          {/* Middle: Settings */}
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-semibold text-gray-900">2. Select Gear</h2>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2 text-gray-900">Camera</label>
                <select
                  value={selectedCamera}
                  onChange={(e) => setSelectedCamera(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                >
                  {cameras.map((camera) => (
                    <option key={camera.id} value={camera.id}>
                      {camera.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-600 mt-1">{camera.specs}</p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2 text-gray-900">Lens</label>
                <select
                  value={selectedLens}
                  onChange={(e) => setSelectedLens(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                >
                  {lenses.map((lens) => (
                    <option key={lens.id} value={lens.id}>
                      {lens.name} - {lens.specs}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-600 mt-1">{lens.specs}</p>
              </div>

              {/* Text overlay fields */}
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2 text-gray-900">Creator Name</label>
                <input
                  type="text"
                  value={creatorName}
                  onChange={(e) => setCreatorName(e.target.value)}
                  placeholder="e.g. ARIL"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2 text-gray-900">Location</label>
                <input
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder="e.g. MAISON DES ESCLAVES"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2 text-gray-900">Watermark</label>
                <input
                  type="text"
                  value={watermark}
                  onChange={(e) => setWatermark(e.target.value)}
                  placeholder="e.g. @Aril_Shots"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
                />
              </div>

              {/* Download Button */}
              <button
                onClick={handleDownload}
                disabled={!videoFile || processing}
                className={`w-full mt-2 py-4 px-6 rounded-lg font-semibold text-white text-lg transition ${
                  !videoFile || processing
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-black hover:bg-gray-900 cursor-pointer'
                }`}
              >
                {processing ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin">⏳</div>
                    Processing... {progress > 0 && `${progress}%`}
                  </div>
                ) : (
                  'Download Video'
                )}
              </button>
            </div>
          </div>

          {/* Right: Live Preview */}
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-semibold text-gray-900">3. Preview</h2>
            {videoFile && videoPreview ? (
              <OverlayPreview
                videoSrc={videoPreview}
                cameraImageUrl={camera.image}
                cameraName={camera.name}
                cameraSpecs={camera.specs}
                lensImageUrl={lens.image}
                lensName={lens.name}
                lensSpecs={lens.specs}
                logoUrl={camera.logo}
                creatorName={creatorName}
                locationName={locationName}
                watermark={watermark}
                cameraBrandLogoUrl={camera.logo}
                lensBrandLogoUrl={lens.logo}
              />
            ) : (
              <div className="flex items-center justify-center h-96 bg-white rounded-lg border-2 border-dashed border-gray-300">
                <p className="text-gray-400">Upload a video to see preview</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
