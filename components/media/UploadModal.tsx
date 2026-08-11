// components/media/UploadModal.tsx
'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export function UploadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const inputFileRef = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!inputFileRef.current?.files) {
      setError('No file selected.');
      return;
    }

    const file = inputFileRef.current.files[0];
    if (!file) {
      setError('No file selected.');
      return;
    }
    // Pre-flight checks mirror the server rules for faster feedback.
    if (file.size > 25 * 1024 * 1024) {
      setError('File is too large (25 MB max).');
      return;
    }
    if (!alt.trim()) {
      setError('Alt text is required.');
      return;
    }

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('alt', alt);

    try {
      const response = await fetch(
        `/api/media/upload`,
        {
          method: 'POST',
          body: formData,
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Upload failed: ${text}`);
      }

      router.refresh();
      handleClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    if (uploading) return;
    if (inputFileRef.current) inputFileRef.current.value = '';
    setAlt('');
    setError(null);
    setUploading(false);
    onClose();
  };

  return (
    <dialog className="modal" open={open}>
      <div className="modal-box">
        <h3 className="font-bold text-lg">Upload New Media</h3>
        <form onSubmit={handleUpload}>
          <div className="py-4 space-y-4">
            <input
              type="file"
              ref={inputFileRef}
              required
              accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf"
              className="file-input file-input-bordered w-full"
            />
            <input
              type="text"
              placeholder="Alt text (required for accessibility)"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              className="input input-bordered w-full"
              required
            />
            {error && <div className="text-error text-sm">{error}</div>}
          </div>
          <div className="modal-action">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="loading loading-spinner"></span>
                  Uploading...
                </>
              ) : (
                'Upload and Save'
              )}
            </button>
            <button type="button" className="btn" onClick={handleClose} disabled={uploading}>
              Cancel
            </button>
          </div>
        </form>
      </div>
       <form method="dialog" className="modal-backdrop">
        <button onClick={handleClose} disabled={uploading}>close</button>
      </form>
    </dialog>
  );
}
