import { useEffect, useState } from 'react';
import type {
  EditResult,
  ImageEdits,
  MediaItem,
} from '../../../shared/ipc-contract';
import { mediaUrl } from '../../../shared/media-url';
import { AdjustmentSliders, type Adjustments } from './AdjustmentSliders';
import { CropOverlay } from './CropOverlay';
import {
  centredCrop,
  displayedCropToUpright,
  isUnchanged,
  previewFilter,
  rotateLeft,
  rotateRight,
  rotatedSize,
  type Rect,
  type RotateDegrees,
} from './editorMath';
import { secondaryButtonClass, toggledButtonClass } from './editorStyles';
import { ImagePreview } from './ImagePreview';
import { SaveBar } from './SaveBar';

interface ImageEditorProps {
  item: MediaItem;
  onCancel: () => void;
  onSaved: (result: EditResult) => void;
  onSavingChange: (isSaving: boolean) => void;
}

type AspectName = 'Free' | '1:1' | '4:3' | '16:9' | 'Original';
const aspectNames: AspectName[] = ['Free', '1:1', '4:3', '16:9', 'Original'];
const neutralAdjustments: Adjustments = {
  brightness: 1,
  contrast: 1,
  saturation: 1,
};

function aspectRatio(
  name: AspectName,
  imageWidth: number,
  imageHeight: number,
) {
  switch (name) {
    case '1:1':
      return 1;
    case '4:3':
      return 4 / 3;
    case '16:9':
      return 16 / 9;
    case 'Original':
      return imageWidth / imageHeight;
    default:
      return null;
  }
}

export function ImageEditor({
  item,
  onCancel,
  onSaved,
  onSavingChange,
}: ImageEditorProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [rotateDegrees, setRotateDegrees] = useState<RotateDegrees>(0);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);
  const [adjustments, setAdjustments] = useState(neutralAdjustments);
  const [crop, setCrop] = useState<Rect | null>(null);
  const [aspect, setAspect] = useState<AspectName>('Free');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loading = new Image();
    loading.onload = () => setImage(loading);
    loading.onerror = () => setError('The photo could not be loaded.');
    loading.src = mediaUrl('original', item.path);
  }, [item.path]);

  if (!image) {
    return (
      <div className="grid flex-1 place-items-center">
        {error ? (
          <p role="alert" className="text-sm text-rose-500">
            {error}
          </p>
        ) : null}
        {error && (
          <button
            type="button"
            className={secondaryButtonClass}
            onClick={onCancel}
          >
            Close
          </button>
        )}
      </div>
    );
  }

  const displayed = rotatedSize(
    { width: image.naturalWidth, height: image.naturalHeight },
    rotateDegrees,
  );
  const ratio = aspectRatio(aspect, displayed.width, displayed.height);

  const changeGeometry = (change: () => void) => {
    change();
    setCrop(null);
    setAspect('Free');
  };
  const chooseAspect = (name: AspectName) => {
    setAspect(name);
    const nextRatio = aspectRatio(name, displayed.width, displayed.height);
    setCrop(
      nextRatio === null
        ? {
            left: displayed.width * 0.1,
            top: displayed.height * 0.1,
            width: displayed.width * 0.8,
            height: displayed.height * 0.8,
          }
        : centredCrop(displayed, nextRatio),
    );
  };
  const reset = () => {
    setRotateDegrees(0);
    setFlipHorizontal(false);
    setFlipVertical(false);
    setAdjustments(neutralAdjustments);
    setCrop(null);
    setAspect('Free');
  };

  const edits: ImageEdits = {
    rotateDegrees,
    flipHorizontal,
    flipVertical,
    crop: crop
      ? displayedCropToUpright(
          crop,
          { width: image.naturalWidth, height: image.naturalHeight },
          rotateDegrees,
          flipHorizontal,
          flipVertical,
        )
      : null,
    ...adjustments,
  };

  const save = async () => {
    setIsSaving(true);
    onSavingChange(true);
    setError(null);
    try {
      onSaved(await window.fotovio.editing.applyImageEdits(item.path, edits));
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Saving failed.',
      );
      setIsSaving(false);
      onSavingChange(false);
    }
  };

  return (
    <>
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 p-4">
          <ImagePreview
            image={image}
            rotateDegrees={rotateDegrees}
            flipHorizontal={flipHorizontal}
            flipVertical={flipVertical}
            filter={previewFilter(edits)}
          >
            {(screenWidth) =>
              crop && (
                <CropOverlay
                  crop={crop}
                  imageSize={displayed}
                  screenWidth={screenWidth}
                  ratio={ratio}
                  onChange={setCrop}
                />
              )
            }
          </ImagePreview>
        </div>
        <div className="flex w-64 shrink-0 flex-col gap-5 overflow-y-auto border-l border-zinc-800 p-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() =>
                changeGeometry(() =>
                  setRotateDegrees(rotateLeft(rotateDegrees)),
                )
              }
            >
              Rotate left
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() =>
                changeGeometry(() =>
                  setRotateDegrees(rotateRight(rotateDegrees)),
                )
              }
            >
              Rotate right
            </button>
            <button
              type="button"
              aria-pressed={flipHorizontal}
              className={
                flipHorizontal ? toggledButtonClass : secondaryButtonClass
              }
              onClick={() =>
                changeGeometry(() => setFlipHorizontal(!flipHorizontal))
              }
            >
              Flip horizontal
            </button>
            <button
              type="button"
              aria-pressed={flipVertical}
              className={
                flipVertical ? toggledButtonClass : secondaryButtonClass
              }
              onClick={() =>
                changeGeometry(() => setFlipVertical(!flipVertical))
              }
            >
              Flip vertical
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-zinc-300">Crop</span>
            <div className="flex flex-wrap gap-2">
              {aspectNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={crop !== null && aspect === name}
                  className={
                    crop !== null && aspect === name
                      ? toggledButtonClass
                      : secondaryButtonClass
                  }
                  onClick={() => chooseAspect(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <AdjustmentSliders values={adjustments} onChange={setAdjustments} />
          <button
            type="button"
            className={secondaryButtonClass}
            disabled={isUnchanged(edits)}
            onClick={reset}
          >
            Reset all
          </button>
        </div>
      </div>
      <SaveBar
        isSaving={isSaving}
        canSave={!isUnchanged(edits)}
        error={error}
        onCancel={onCancel}
        onSave={() => void save()}
      />
    </>
  );
}
