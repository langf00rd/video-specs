import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { createOverlayCanvas } from './canvas-overlay';

let ffmpeg: FFmpeg | null = null;
let ffmpegLoaded = false;
let isInitializing = false;

async function initFFmpeg() {
  if (ffmpegLoaded && ffmpeg) return ffmpeg;
  if (isInitializing) {
    // Wait for initialization to complete
    while (isInitializing) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    if (ffmpegLoaded && ffmpeg) return ffmpeg;
  }

  isInitializing = true;
  ffmpeg = new FFmpeg();

  const baseURL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm';

  try {
    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });
    ffmpegLoaded = true;
  } catch (error) {
    console.error('[ffmpeg] Failed to initialize:', error);
    ffmpeg = null;
    throw error;
  } finally {
    isInitializing = false;
  }

  return ffmpeg;
}

export async function processVideoWithOverlay(
  videoFile: File,
  cameraImage: string,
  cameraName: string,
  cameraSpecs: string,
  lensImage: string,
  lensName: string,
  lensSpecs: string,
  logoImage: string,
  onProgress?: (progress: number) => void,
  creatorName: string = '',
  locationName: string = '',
  watermark: string = '',
  cameraBrandLogoUrl: string = '',
  lensBrandLogoUrl: string = ''
): Promise<Blob> {
  const ff = await initFFmpeg();
  if (!ff) throw new Error('Failed to initialize FFmpeg');

  // Set up progress handler
  if (onProgress) {
    ff.on('progress', ({ progress }) => {
      onProgress(Math.round(progress * 100));
    });
  }

  const inputFileName = 'input.mp4';
  const outputFileName = 'output.mp4';
  const overlayImageName = 'overlay.png';

  try {
    console.log('[ffmpeg] Starting video processing');

    // Load input video
    console.log('[ffmpeg] Loading video file');
    await ff.writeFile(inputFileName, await fetchFile(videoFile));

    // Create overlay image using canvas
    console.log('[ffmpeg] Creating overlay image');
    const overlayCanvas = await createOverlayCanvas(
      1920,
      1080, // 16:9 aspect for output
      cameraImage,
      cameraName,
      cameraSpecs,
      lensImage,
      lensName,
      lensSpecs,
      logoImage,
      creatorName,
      locationName,
      watermark,
      cameraBrandLogoUrl,
      lensBrandLogoUrl
    );

    // Convert canvas to blob
    const overlayBlob = await new Promise<Blob>((resolve, reject) => {
      overlayCanvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to create overlay blob'));
        },
        'image/png'
      );
    });

    await ff.writeFile(overlayImageName, await fetchFile(overlayBlob));

    // Process video:
    // 1. Scale video to 1080 width, crop to fill top 58% of 1920 height
    // 2. Create a 1080x1920 base
    // 3. Place scaled video at top
    // 4. Overlay the overlay image on top
    console.log('[ffmpeg] Running FFmpeg encoding');
    const videoHeight = Math.floor(1080 * 0.58); // 626px

    await ff.exec([
      '-i', inputFileName,
      '-i', overlayImageName,
      '-filter_complex',
      `[0:v]scale=1920:-2,crop=1920:${videoHeight}:0:(ih-${videoHeight})/2[vid];` +
      `color=white:1920x1080:d=1[base];` +
      `[base][vid]overlay=0:0[withvid];` +
      `[withvid][1:v]overlay=0:0:format=auto[out]`,
      '-map', '[out]',
      '-map', '0:a?',
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '23',
      '-c:a', 'aac',
      '-shortest',
      '-y',
      outputFileName,
    ]);

    console.log('[ffmpeg] Reading output file');
    const data = await ff.readFile(outputFileName);
    const blob = new Blob([data], { type: 'video/mp4' });

    console.log('[ffmpeg] Cleaning up files');
    try {
      await ff.deleteFile(inputFileName);
      await ff.deleteFile(overlayImageName);
      await ff.deleteFile(outputFileName);
    } catch {
      // Cleanup errors are non-critical
    }

    console.log('[ffmpeg] Video processing complete');
    return blob;
  } catch (error) {
    console.error('[ffmpeg] Processing error:', error);
    throw error;
  }
}
