// components/AvatarEditor.tsx
'use client';

import { useState, useRef, type ComponentRef } from 'react';
import AvatarEditor from 'react-avatar-editor';
import { Icon } from './Icon';

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (image: Blob) => void;
  image: File | null;
};

export function AvatarCropEditor({ open, onClose, onSave, image }: Props) {
  const editorRef = useRef<ComponentRef<typeof AvatarEditor>>(null);
  const [scale, setScale] = useState(1.2);

  const handleSave = () => {
    if (editorRef.current) {
      const canvas = editorRef.current.getImage();
      canvas.toBlob((blob: Blob | null) => {
        if (blob) {
          onSave(blob);
        }
        onClose();
      }, 'image/png');
    }
  };

  if (!open || !image) return null;

  return (
    <dialog className="modal modal-open">
      <div className="modal-box">
        <h3 className="font-bold text-lg">Crop your new profile picture</h3>
        <div className="py-4 flex flex-col items-center">
          <div className="overflow-hidden rounded-box">
            <AvatarEditor
              ref={editorRef}
              image={image}
              width={250}
              height={250}
              border={50}
              borderRadius={125}
              color={[0, 0, 0, 0.6]}
              scale={scale}
              rotate={0}
            />
          </div>
          <div className="flex items-center gap-2 mt-4 w-full">
            <Icon name="zoomOut" />
            <input
              type="range"
              min="1"
              max="2"
              step="0.01"
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="range range-sm"
            />
            <Icon name="zoomIn" />
          </div>
        </div>
        <div className="modal-action">
          <button className="btn btn-primary" onClick={handleSave}>
            Save Avatar
          </button>
          <button className="btn" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={onClose}>close</button>
      </form>
    </dialog>
  );
}
