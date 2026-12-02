import { sliderClass } from './editorStyles';

export interface Adjustments {
  brightness: number;
  contrast: number;
  saturation: number;
}

interface AdjustmentSlidersProps {
  values: Adjustments;
  onChange: (values: Adjustments) => void;
}

const sliders: { key: keyof Adjustments; label: string }[] = [
  { key: 'brightness', label: 'Brightness' },
  { key: 'contrast', label: 'Contrast' },
  { key: 'saturation', label: 'Saturation' },
];

export function AdjustmentSliders({
  values,
  onChange,
}: AdjustmentSlidersProps) {
  return (
    <div className="flex flex-col gap-3">
      {sliders.map(({ key, label }) => (
        <label key={key} className="flex flex-col gap-1 text-sm text-zinc-300">
          <span className="flex justify-between">
            {label}
            <span className="text-zinc-500 tabular-nums">
              {values[key].toFixed(2)}
            </span>
          </span>
          <input
            type="range"
            min={0.5}
            max={1.5}
            step={0.01}
            value={values[key]}
            className={sliderClass}
            onChange={(event) =>
              onChange({ ...values, [key]: Number(event.target.value) })
            }
            onDoubleClick={() => onChange({ ...values, [key]: 1 })}
          />
        </label>
      ))}
    </div>
  );
}
