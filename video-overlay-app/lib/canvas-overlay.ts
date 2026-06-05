export async function createOverlayCanvas(
  width: number,
  height: number,
  cameraImageUrl: string,
  cameraName: string,
  cameraSpecs: string,
  lensImageUrl: string,
  lensName: string,
  lensSpecs: string,
  logoUrl: string,
  creatorName: string = '',
  locationName: string = '',
  watermark: string = '',
  cameraBrandLogoUrl: string = '',
  lensBrandLogoUrl: string = ''
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // The top 58% is transparent (video shows through), bottom 42% is white overlay
  const videoSectionHeight = Math.floor(height * 0.58);
  const overlaySectionHeight = height - videoSectionHeight;

  // Clear entire canvas (transparent for video area)
  ctx.clearRect(0, 0, width, height);

  // Fill bottom section with white
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, videoSectionHeight, width, overlaySectionHeight);

  // Load images
  const [cameraImg, lensImg] = await Promise.all([
    loadImageWithTransparency(cameraImageUrl),
    loadImageWithTransparency(lensImageUrl),
  ]);

  // Optionally load logo (not used for error if it fails)
  let logoImg: HTMLImageElement | null = null;
  try {
    logoImg = await loadImage(logoUrl);
  } catch {
    console.log('[overlay] Could not load logo, continuing without it');
  }

  // Load brand logos
  let cameraBrandImg: HTMLImageElement | null = null;
  let lensBrandImg: HTMLImageElement | null = null;
  try {
    if (cameraBrandLogoUrl) {
      cameraBrandImg = await loadImage(cameraBrandLogoUrl);
    }
  } catch {
    console.log('[overlay] Could not load camera brand logo');
  }
  try {
    if (lensBrandLogoUrl) {
      lensBrandImg = await loadImage(lensBrandLogoUrl);
    }
  } catch {
    console.log('[overlay] Could not load lens brand logo');
  }

  // --- Draw creator name on the video area (top-left) ---
  if (creatorName) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 40px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 8;
    ctx.fillText(creatorName.toUpperCase(), 60, 80);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  }

  // --- Draw location name on the video area (top-right) ---
  if (locationName) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 28px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 8;
    ctx.fillText(locationName.toUpperCase(), width - 60, 80);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  }

  // --- Grid layout for bottom section ---
  // Two columns, each taking half the width
  const colWidth = width / 2;
  const padding = 60;

  // Row 1: Brand logos
  const logoSize = 48;
  const logoRowY = videoSectionHeight + 30;

  // Camera brand logo (left column)
  if (cameraBrandImg) {
    const logoCameraX = (colWidth - logoSize) / 2;
    ctx.drawImage(cameraBrandImg, logoCameraX, logoRowY, logoSize, logoSize);
  }

  // Lens brand logo (right column)
  if (lensBrandImg) {
    const logoLensX = colWidth + (colWidth - logoSize) / 2;
    ctx.drawImage(lensBrandImg, logoLensX, logoRowY, logoSize, logoSize);
  }

  // Row 2: Brand names + specs
  const textRowY = logoRowY + logoSize + 15;

  // Camera brand name (left column, centered)
  ctx.fillStyle = '#000000';
  ctx.font = '800 42px Inter, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cameraName.toUpperCase(), colWidth / 2, textRowY);

  // Camera specs
  ctx.fillStyle = '#555555';
  ctx.font = '400 24px Inter, -apple-system, sans-serif';
  ctx.fillText(cameraSpecs, colWidth / 2, textRowY + 38);

  // Lens brand name (right column, centered)
  ctx.fillStyle = '#000000';
  ctx.font = '800 42px Inter, -apple-system, sans-serif';
  ctx.fillText(lensName.toUpperCase(), colWidth + colWidth / 2, textRowY);

  // Lens specs
  ctx.fillStyle = '#555555';
  ctx.font = '400 24px Inter, -apple-system, sans-serif';
  ctx.fillText(lensSpecs, colWidth + colWidth / 2, textRowY + 38);

  // Row 3: Camera and lens images
  const imageRowY = textRowY + 60;
  const imageAreaHeight = overlaySectionHeight - (imageRowY - videoSectionHeight) - (watermark ? 80 : 30);
  const imageMaxWidth = colWidth - padding * 2;

  // Camera image (left column, centered)
  const cameraAspect = cameraImg.width / cameraImg.height;
  let cameraDrawHeight = Math.min(imageAreaHeight, imageMaxWidth / cameraAspect);
  let cameraDrawWidth = cameraDrawHeight * cameraAspect;
  if (cameraDrawWidth > imageMaxWidth) {
    cameraDrawWidth = imageMaxWidth;
    cameraDrawHeight = cameraDrawWidth / cameraAspect;
  }
  const cameraDrawX = (colWidth - cameraDrawWidth) / 2;
  const cameraDrawY = imageRowY + (imageAreaHeight - cameraDrawHeight) / 2;
  ctx.drawImage(cameraImg, cameraDrawX, cameraDrawY, cameraDrawWidth, cameraDrawHeight);

  // Lens image (right column, centered)
  const lensAspect = lensImg.width / lensImg.height;
  let lensDrawHeight = Math.min(imageAreaHeight, imageMaxWidth / lensAspect);
  let lensDrawWidth = lensDrawHeight * lensAspect;
  if (lensDrawWidth > imageMaxWidth) {
    lensDrawWidth = imageMaxWidth;
    lensDrawHeight = lensDrawWidth / lensAspect;
  }
  const lensDrawX = colWidth + (colWidth - lensDrawWidth) / 2;
  const lensDrawY = imageRowY + (imageAreaHeight - lensDrawHeight) / 2;
  ctx.drawImage(lensImg, lensDrawX, lensDrawY, lensDrawWidth, lensDrawHeight);

  // Row 4: Watermark (bottom center)
  if (watermark) {
    ctx.fillStyle = '#000000';
    ctx.font = '700 28px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(watermark, width / 2, height - 35);
  }

  return canvas;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function loadImageWithTransparency(src: string, threshold: number = 220): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Draw the image
      ctx.drawImage(img, 0, 0);

      // Get image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Process pixels: make white/light colors transparent
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Check if pixel is light/white (all channels above threshold)
        if (r > threshold && g > threshold && b > threshold) {
          // Make it transparent
          data[i + 3] = 0;
        }
      }

      // Put the modified data back
      ctx.putImageData(imageData, 0, 0);

      resolve(canvas);
    };

    img.onerror = () => {
      reject(new Error(`Failed to load image: ${src}`));
    };

    img.src = src;
  });
}
