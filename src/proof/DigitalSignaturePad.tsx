import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, PenTool, RotateCcw } from 'lucide-react';

interface DigitalSignaturePadProps {
  label?: string;
  signerName: string;
  onSignerNameChange: (name: string) => void;
  signerRole?: string;
  onSignerRoleChange?: (role: string) => void;
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
}

export const DigitalSignaturePad: React.FC<DigitalSignaturePadProps> = ({
  label = 'Digital Signature Capture (Touch or Mouse)',
  signerName,
  onSignerNameChange,
  signerRole,
  onSignerRoleChange,
  value,
  onChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const hasStrokeRef = useRef(Boolean(value));
  const [signed, setSigned] = useState(Boolean(value));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#fff5dc';
  }, []);

  useEffect(() => {
    if (!value) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      hasStrokeRef.current = false;
      setSigned(false);
    }
  }, [value]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    hasStrokeRef.current = true;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    if (canvas && hasStrokeRef.current) {
      setSigned(true);
      onChange(canvas.toDataURL('image/png'));
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    hasStrokeRef.current = false;
    setSigned(false);
    onChange(undefined);
  };

  return (
    <div className="p-3.5 rounded-2xl bg-black/40 border border-white/15 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-bold text-[#f6d48f] flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5" />
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-2">
          {signed && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
              <CheckCircle2 className="w-3 h-3" /> Captured
            </span>
          )}
          <button
            type="button"
            onClick={handleClear}
            className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/18 text-[10px] font-semibold text-white inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input
          type="text"
          value={signerName}
          onChange={(e) => onSignerNameChange(e.target.value)}
          placeholder="Signer full name (e.g., Headmaster / Inspector)"
          aria-label="Signer full name"
          className="px-2.5 py-1.5 rounded-xl bg-black/50 border border-white/18 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#f6d48f]"
        />
        {onSignerRoleChange && (
          <input
            type="text"
            value={signerRole || ''}
            onChange={(e) => onSignerRoleChange(e.target.value)}
            placeholder="Designation (e.g., School HM / Store In-Charge)"
            aria-label="Signer designation"
            className="px-2.5 py-1.5 rounded-xl bg-black/50 border border-white/18 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#f6d48f]"
          />
        )}
      </div>

      <div className="relative rounded-xl overflow-hidden bg-[#12100d] border border-dashed border-[#f6d48f]/40">
        <canvas
          ref={canvasRef}
          width={520}
          height={130}
          aria-label="Signature drawing pad"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-[110px] touch-none cursor-crosshair block"
        />
        {!signed && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-white/35">
            Sign here with finger, stylus, or mouse
          </div>
        )}
      </div>
    </div>
  );
};
