import { RotateCw } from 'lucide-react';
import { defaults, fileSize } from './clientImageCompression';
import type { useClientLogo } from './useClientLogo';

type Editor = ReturnType<typeof useClientLogo>;

export function ClientImageEditor({ editor, circle }: { editor: Editor; circle: boolean }) {
  const { canvas, selection, settings, adjust, output } = editor;
  if (!selection) return null;
  const { file, bitmap } = selection;
  const side = Math.min(bitmap.width, bitmap.height) / settings.zoom;

  return (
    <div className="space-y-4">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid place-items-center rounded-xl bg-slate-100 p-3">
          <canvas ref={canvas} aria-label="Live crop preview"
            className={`aspect-square w-full max-w-64 bg-white shadow-sm ${circle ? 'rounded-full' : ''}`} />
        </div>
        <div className="space-y-3">
          <p className="break-all font-semibold">{file.name}</p>
          <p className="text-slate-600">{bitmap.width} × {bitmap.height} px · {fileSize(file.size)} original
            {output && <> → {fileSize(output.size)} compressed</>}
          </p>
          <label className="block">Zoom · {settings.zoom.toFixed(1)}×
            <input type="range" min="1" max="4" step="0.1" value={settings.zoom}
              className="block w-full accent-brand-600"
              onChange={e => adjust({ ...settings, zoom: Number(e.target.value) })} />
          </label>
          {(['x', 'y'] as const).map(axis => (
            <label key={axis} className="block">Source crop {axis.toUpperCase()}
              <input type="range" min="0" max="100" value={settings[axis]}
                disabled={side === (axis === 'x' ? bitmap.width : bitmap.height)}
                className="block w-full accent-brand-600"
                onChange={e => adjust({ ...settings, [axis]: Number(e.target.value) })} />
            </label>
          ))}
          <div className="flex flex-wrap gap-3 text-brand-700">
            <button type="button" className="flex items-center gap-2 py-2"
              onClick={() => adjust({ ...settings, turns: (settings.turns + 1) % 4 })}>
              <RotateCw size={16} aria-hidden /> Rotate 90°
            </button>
            <button type="button" onClick={() => adjust(defaults)}>Reset adjustments</button>
          </div>
        </div>
      </div>
    </div>
  );
}
