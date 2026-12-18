// File: src/utils/imageUtils.js

/* Shrinks a phone photo to a JPEG (max 1024px on the long side, 0.65 quality)
   and returns it as a bare base64 string, so uploads stay ~100-200 KB and fast. */
export function compressImageToBase64(file, maxSide = 1024, quality = 0.65){
  return new Promise(function(resolve, reject){
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = function(){
      URL.revokeObjectURL(url);
      const longest = Math.max(img.width || 1, img.height || 1);
      const scale = Math.min(1, maxSide / longest);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if(!ctx){
        canvas.width = 0;
        canvas.height = 0;
        reject(new Error('Could not initialize image canvas'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      canvas.width = 0;
      canvas.height = 0;
      const commaIdx = dataUrl.indexOf(',');
      resolve({
        base64: commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : dataUrl,
        mimeType: 'image/jpeg'
      });
    };
    img.onerror = function(){
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image'));
    };
    img.src = url;
  });
}
