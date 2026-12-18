import React, { useCallback, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { Check, Crop, Image as ImageIcon, Trash2, Upload, X } from 'lucide-react';
import { auth, isFirebaseConfigured, storage } from '../../firebase';
import { ensureDirectImgur } from '../../hooks/useSiteSettings';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  aspect?: number;
  label?: string;
}

async function createCroppedBlob(
  imageSrc: string,
  pixelCrop: Area
): Promise<Blob> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', (err) => reject(err));
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
  });

  const canvas = document.createElement('canvas');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas crop produced empty blob'));
      },
      'image/jpeg',
      0.92
    );
  });
}

export default function ImageUpload({
  value,
  onChange,
  folder = 'general',
  aspect = 1,
  label = 'Upload Image',
}: ImageUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [freeCrop, setFreeCrop] = useState(false);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewSrc(String(reader.result));
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const uploadBlob = async (blob: Blob, fileName: string) => {
    if (!isFirebaseConfigured || !storage) {
      // Fallback: generate local data URL when Firebase Storage is not yet provisioned
      const reader = new FileReader();
      reader.onload = () => {
        onChange(String(reader.result));
        setPreviewSrc(null);
        setSelectedFile(null);
      };
      reader.readAsDataURL(blob);
      return;
    }

    setUploading(true);
    setProgress(0);
    setUploadError('');
    try {
      const userId = auth?.currentUser?.uid || 'admin';
      const storageRef = ref(
        storage,
        `uploads/${userId}/images/${folder}/${Date.now()}_${fileName}`
      );
      const task = uploadBytesResumable(storageRef, blob);

      await new Promise<void>((resolve, reject) => {
        task.on(
          'state_changed',
          (snapshot) => {
            const pct = Math.round(
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100
            );
            setProgress(pct);
          },
          (err) => reject(err),
          async () => {
            const url = await getDownloadURL(task.snapshot.ref);
            onChange(url);
            resolve();
          }
        );
      });
      setPreviewSrc(null);
      setSelectedFile(null);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to upload image.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCropped = async () => {
    if (!previewSrc || !croppedAreaPixels) return;
    try {
      const blob = await createCroppedBlob(previewSrc, croppedAreaPixels);
      const cleanName = (selectedFile?.name || 'cropped.jpg').replace(
        /\.[^.]+$/,
        '.jpg'
      );
      await uploadBlob(blob, cleanName);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Image cropping failed.'
      );
    }
  };

  const handleSkipOriginal = async () => {
    if (!selectedFile) return;
    await uploadBlob(selectedFile, selectedFile.name);
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider">
        {label}
      </label>

      {value ? (
        <div className="relative group w-full h-44 rounded-xl overflow-hidden border border-stone-200 bg-stone-50">
          <img
            src={value}
            alt="Preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg shadow-md opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer"
            title="Remove image"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="w-full h-32 rounded-xl border-2 border-dashed border-stone-200 bg-stone-50 flex flex-col items-center justify-center text-stone-400 gap-1.5">
          <ImageIcon className="w-6 h-6" />
          <span className="text-xs">No image selected</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        <label className="inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer shrink-0 transition-colors">
          <Upload className="w-3.5 h-3.5" />
          Choose File
          <input
            type="file"
            accept="image/*"
            onChange={handleFilePick}
            className="hidden"
          />
        </label>

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(ensureDirectImgur(e.target.value))}
          placeholder="OR paste image URL (Imgur links auto-convert)"
          className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-lime-500"
        />
      </div>

      {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

      {previewSrc && (
        <div className="fixed inset-0 z-[100] bg-stone-950/90 flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 bg-stone-900 border-b border-stone-800 text-white">
            <div className="flex items-center gap-3">
              <Crop className="w-5 h-5 text-lime-400" />
              <span className="font-bold text-sm">Crop &amp; Upload Image</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFreeCrop((prev) => !prev)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  freeCrop
                    ? 'bg-lime-500 text-stone-950'
                    : 'bg-stone-800 text-stone-200'
                }`}
              >
                {freeCrop ? 'Free Crop' : 'Standard Ratio'}
              </button>
              <button
                type="button"
                onClick={handleSkipOriginal}
                disabled={uploading}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer"
              >
                Skip &amp; Use Original
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewSrc(null);
                  setSelectedFile(null);
                }}
                disabled={uploading}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCropped}
                disabled={uploading}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-lime-500 hover:bg-lime-400 text-stone-950 cursor-pointer flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                {uploading ? `Uploading ${progress}%` : 'Save & Close'}
              </button>
            </div>
          </div>

          <div className="relative flex-1 bg-stone-950">
            <Cropper
              image={previewSrc}
              crop={crop}
              zoom={zoom}
              aspect={freeCrop ? undefined : aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>

          <div className="px-6 py-4 bg-stone-900 border-t border-stone-800 flex items-center justify-center gap-4 text-white">
            <span className="text-xs font-semibold text-stone-400">Zoom</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-64 accent-lime-500"
            />
            <span className="text-xs font-mono tabular-nums text-lime-400">
              {zoom.toFixed(1)}x
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
