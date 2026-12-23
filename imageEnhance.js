/**
 * Compresses and optionally applies high-contrast "Document Scan" enhancement
 * so handwritten answer sheet photos are sharp for ICAI OCR and fast over Netlify Functions.
 */
export async function processAnswerImage(file, enhanceScan = true) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        const MAX_DIM = 1600;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (enhanceScan) {
          // Subtle brightness + contrast boost for crisp pen ink on paper
          ctx.filter = 'contrast(1.22) brightness(1.04) saturate(0.85)';
        }
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        const base64 = dataUrl.split(',')[1];
        resolve({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name || 'answer-sheet.jpg',
          mimeType: 'image/jpeg',
          base64,
          previewUrl: dataUrl,
          enhanced: enhanceScan,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
