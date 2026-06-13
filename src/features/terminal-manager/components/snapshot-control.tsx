import { Save, Upload } from 'lucide-react';
import React, { useRef } from 'react';

import { Button } from "@/components/ui/button";
import { ObjectiveFrame } from '@/features/modules/lab/components/lab-frame';

interface SnapshotControlProps {
  onSaveState: () => void;
  onLoadState: (buffer: ArrayBuffer) => void;
}

export const SnapshotControl: React.FC<SnapshotControlProps> = ({ onSaveState, onLoadState }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLoadStateClick = () => fileInputRef.current?.click();

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      onLoadState(buffer);
    } catch (err) {
      console.error('Error reading file:', err);
      alert('Could not read the state file.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <ObjectiveFrame className="p-4 bg-background/50">
      <div className="flex flex-col h-full">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-widest mb-4">
          Snapshot Control
        </h3>
        
        <input
          aria-label="Load State"
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".bin"
          onChange={handleFileChange}
        />

        <div className="flex flex-col gap-3">
          <Button
            onClick={onSaveState}
            variant="secondary"
            className="w-full flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4 text-primary" /> Save State
          </Button>
          <Button
            onClick={handleLoadStateClick}
            variant="secondary"
            className="w-full flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4 text-primary" /> Load State
          </Button>
        </div>
      </div>
    </ObjectiveFrame>
  );
};
