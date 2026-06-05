'use client';

import Image from 'next/image';
import { useRef } from 'react';

interface OverlayPreviewProps {
  videoSrc: string;
  cameraImageUrl: string;
  cameraName: string;
  cameraSpecs: string;
  lensImageUrl: string;
  lensName: string;
  lensSpecs: string;
  logoUrl: string;
  creatorName?: string;
  locationName?: string;
  watermark?: string;
  cameraBrandLogoUrl?: string;
  lensBrandLogoUrl?: string;
}

export function OverlayPreview({
  videoSrc,
  cameraImageUrl,
  cameraName,
  cameraSpecs,
  lensImageUrl,
  lensName,
  lensSpecs,
  logoUrl,
  creatorName = '',
  locationName = '',
  watermark = '',
  cameraBrandLogoUrl = '',
  lensBrandLogoUrl = '',
}: OverlayPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  return <div>

    {/* ==== VIDEO ==== */}
    <div className='relative'>
      <video
        ref={videoRef}
        src={videoSrc}
        autoPlay
        loop
        muted
        playsInline
        crossOrigin="anonymous"
        className="w-full h-full object-cover aspect-video"
      />
      <div className="absolute top-0 left-0 right-0 flex justify-between items-center p-2 text-white text-xs font-medium">
        {creatorName && <p>{creatorName}</p>}
        {locationName && <p>{locationName}</p>}
      </div>
    </div>

    <div className='flex justify-between items-center pt-4 border'>
      {/* ==== CAMERA SPECS ==== */}
      <div className='flex-1 flex flex-col items-center justify-center gap-2'>
        {cameraBrandLogoUrl && (
          <Image width={100} height={40}
            src={cameraBrandLogoUrl}
            alt={cameraName}
            className="h-8 object-contain flex-1"
          />
        )}
        <p className='text-sm font-medium'>{cameraName}</p>
        <p className='text-sm font-medium text-neutral-600'>{cameraSpecs}</p>
        <Image width={150} height={100}
          src={cameraImageUrl}
          alt={cameraName}
          className="max-w-[70%] max-h-full object-contain"
        />
      </div>

      {/* ==== LENS SPECS ==== */}
      <div className='flex-1 flex flex-col items-center justify-center gap-2'>
        {lensBrandLogoUrl && (
          <Image width={100} height={40}
            src={lensBrandLogoUrl}
            alt={lensName}
            className="h-8 object-contain flex-1"
          />

        )}
        <p className='text-sm font-medium'>{lensName}</p>
        <p className='text-sm font-medium text-neutral-600'>{lensSpecs}</p>
        <Image width={150} height={100}
          src={lensImageUrl}
          alt={lensName}
          className="max-w-[70%] max-h-full object-contain"
        />
      </div>
    </div>




  </div>

  return (
    <div className="flex flex-col gap-4 items-center">
      {/* Frame that shows video + overlay */}
      <div className="w-full max-w-md overflow-hidden border border-gray-300 flex flex-col bg-white">
        {/* Video section */}
        <div className="relative w-full aspect-video bg-black overflow-hidden">
          <video
            ref={videoRef}
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            crossOrigin="anonymous"
            className="w-full h-full object-cover"
          />
          {/* Creator name and location overlay */}
          <div className="absolute top-0 left-0 right-0 flex justify-between items-center p-2 text-white text-xs font-medium">
            {creatorName && <p>{creatorName}</p>}
            {locationName && <p>{locationName}</p>}
          </div>
        </div>

        {/* Bottom overlay section - Grid layout */}
        <div className="flex-1 grid grid-cols-2 grid-rows-4 gap-0 p-3 bg-white">

          {/* Camera brand logo (row 1, left) */}
          {cameraBrandLogoUrl && (
            <div className="col-span-1 row-span-1 flex items-center justify-center">
              <img
                src={cameraBrandLogoUrl}
                alt={cameraName}
                className="h-8 object-contain"
              />
            </div>
          )}

          {/* Lens brand logo (row 1, right) */}
          {lensBrandLogoUrl && (
            <div className="col-span-1 row-span-1 flex items-center justify-center">
              <img
                src={lensBrandLogoUrl}
                alt={lensName}
                className="h-8 object-contain"
              />
            </div>
          )}

          {/* Camera name + specs (row 2, left) */}
          <div className="col-span-1 row-span-1 flex flex-col items-center justify-center text-xs font-medium py-1">
            <p className="text-sm font-bold text-black uppercase tracking-wider">
              {cameraName}
            </p>
            <p className="text-xs text-gray-600 mt-0.5">{cameraSpecs}</p>
          </div>

          {/* Lens name + specs (row 2, right) */}
          <div className="col-span-1 row-span-1 flex flex-col items-center justify-center text-xs font-medium py-1">
            <p className="text-sm font-bold text-black uppercase tracking-wider">
              {lensName}
            </p>
            <p className="text-xs text-gray-600 mt-0.5">{lensSpecs}</p>
          </div>

          {/* Camera image (row 3, left) */}
          <div className="col-span-1 row-span-1 flex items-center justify-center p-2">
            <img
              src={cameraImageUrl}
              alt={cameraName}
              className="max-w-[90%] max-h-full object-contain"
            />
          </div>

          {/* Lens image (row 3, right) */}
          <div className="col-span-1 row-span-1 flex items-center justify-center p-2">
            <img
              src={lensImageUrl}
              alt={lensName}
              className="max-w-[90%] max-h-full object-contain"
            />
          </div>

          {/* Watermark (row 4, full width) */}
          {watermark && (
            <div className="col-span-2 row-span-1 flex items-center justify-center py-1">
              <span className="text-xs font-bold text-black tracking-wider">
                {watermark}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
