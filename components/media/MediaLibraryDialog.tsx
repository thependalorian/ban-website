// components/media/MediaLibraryDialog.tsx
'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { UploadModal } from './UploadModal';
import { Icon } from '@/components/Icon';
import type { PickedMedia } from '@/components/MediaPicker';

type MediaItem = { id: string; url: string; altText: string | null };

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (m: PickedMedia) => void;
};

export function MediaLibraryDialog({ open, onClose, onSelect }: Props) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchMedia = (page = 1) => {
    setLoading(true);
    fetch(`/api/media?type=image&limit=12&page=${page}`)
      .then((res) => res.json())
      .then((data) => {
        setItems(data.items ?? []);
        setTotalPages(data.totalPages ?? 1);
        setCurrentPage(data.page ?? 1);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (open) {
      fetchMedia(1);
    }
  }, [open]);

  const handleSelect = (item: MediaItem) => {
    onSelect({ id: item.id, url: item.url, altText: item.altText });
    onClose();
  };

  const handleUploadComplete = () => {
    setUploadModalOpen(false);
    fetchMedia(currentPage);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    fetchMedia(page);
  };

  if (!open) return null;

  return (
    <>
      <dialog className="modal modal-open">
        <div className="modal-box max-w-4xl">
          <h3 className="font-bold text-lg">Choose an image</h3>
          <div className="flex justify-end mb-4">
            <button className="btn btn-secondary btn-sm" onClick={() => setUploadModalOpen(true)}>
              <Icon name="upload" className="h-4 w-4" />
              Upload New
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-96">
              <span className="loading loading-spinner loading-lg"></span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-96 overflow-y-auto p-1">
              {items.map(item => (
                <div
                  key={item.id}
                  className="card card-compact bg-base-200 cursor-pointer hover:shadow-xl transition-shadow"
                  onClick={() => handleSelect(item)}
                >
                  <figure>
                    <Image
                      src={item.url}
                      alt={item.altText || ''}
                      width={200}
                      height={150}
                      className="object-cover h-32 w-full"
                      unoptimized
                    />
                  </figure>
                  <div className="card-body p-2">
                    <p className="text-xs truncate" title={item.altText || ''}>{item.altText}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="join mt-6 flex justify-center">
              <button
                className="join-item btn btn-sm"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                «
              </button>
              <button className="join-item btn btn-sm">{`Page ${currentPage} of ${totalPages}`}</button>
              <button
                className="join-item btn btn-sm"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                »
              </button>
            </div>
          )}


          <div className="modal-action">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button onClick={onClose}>close</button>
        </form>
      </dialog>

      {/* Nested Upload Modal */}
      <UploadModal open={uploadModalOpen} onClose={handleUploadComplete} />
    </>
  );
}
