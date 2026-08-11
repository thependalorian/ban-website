// components/MediaPicker.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MediaLibraryDialog } from './media/MediaLibraryDialog';
import { Icon } from './Icon';

export type PickedMedia = {
  id: string;
  url: string;
  alt?: string | null;
  altText?: string | null;
};

type Props = {
  value?: PickedMedia | null;
  onChange: (m: PickedMedia | null) => void;
  label?: string;
  kind?: string;
};

export function MediaPicker({ value, onChange, label = 'Image' }: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleSelect = (item: PickedMedia) => {
    onChange(item);
    setPickerOpen(false);
  };

  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium">{label}</span>
      <div className="relative h-40 w-full overflow-hidden rounded-box border border-base-300 bg-base-200">
        {value?.url ? (
          <>
            <Image src={value.url} alt={value.alt || ''} fill className="object-cover" unoptimized />
            <button
              type="button"
              onClick={() => onChange(null)}
              className="btn btn-circle btn-xs absolute right-2 top-2 bg-base-100/80"
              aria-label="Remove image"
            >
              <Icon name="x" size={12} />
            </button>
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-base-content/50">
            No image selected
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setPickerOpen(true)}
        >
          {value ? 'Change' : 'Choose from library'}
        </button>
      </div>

      <MediaLibraryDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handleSelect}
      />
    </div>
  );
}