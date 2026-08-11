"use client";

import { useEffect, useRef } from "react";
import { applicationCopy } from "@/lib/copy/applications";

type Props = {
  name?: string;
  value: string;
  onChange: (dataUrl: string) => void;
  label?: string;
  error?: string;
};

function paintTypedSignature(canvas: HTMLCanvasElement, name: string) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 310;
  const height = 114;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  if (!name.trim()) return;
  context.fillStyle = "#1a1a1a";
  context.font = "28px Georgia, 'Times New Roman', serif";
  context.textBaseline = "middle";
  context.fillText(name.trim(), 16, height / 2, width - 32);
}

export function SignaturePad({
  name = "signatureDataUrl",
  value,
  onChange,
  label = applicationCopy.form.signatureLabel,
  error,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const stroked = useRef(false);
  const typedRef = useRef("");
  const errorId = "signature-error";
  const hintId = "signature-hint";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 310;
    const height = 114;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    context.scale(ratio, ratio);
    context.lineWidth = 2;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#1a1a1a";
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    if (value) {
      const image = new Image();
      image.onload = () => {
        context.drawImage(image, 0, 0, width, height);
        stroked.current = true;
      };
      image.src = value;
    }
  }, []);

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function start(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    typedRef.current = "";
    drawing.current = true;
    canvas.setPointerCapture(event.pointerId);
    const { x, y } = point(event);
    context.beginPath();
    context.moveTo(x, y);
  }

  function move(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const { x, y } = point(event);
    context.lineTo(x, y);
    context.stroke();
    stroked.current = true;
  }

  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (!canvas || !stroked.current) return;
    onChange(canvas.toDataURL("image/png"));
  }

  function applyTypedName(nameValue: string) {
    typedRef.current = nameValue;
    const canvas = canvasRef.current;
    if (!canvas) return;
    paintTypedSignature(canvas, nameValue);
    stroked.current = nameValue.trim().length > 1;
    onChange(stroked.current ? canvas.toDataURL("image/png") : "");
  }

  function clear() {
    typedRef.current = "";
    const typed = document.getElementById(name) as HTMLInputElement | null;
    if (typed) typed.value = "";
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    const ratio = window.devicePixelRatio || 1;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.clientWidth || 310, 114);
    stroked.current = false;
    onChange("");
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-medium" htmlFor={name}>
          {label}
        </label>
        <button type="button" className="btn btn-ghost btn-xs" onClick={clear}>
          {applicationCopy.form.signatureClear}
        </button>
      </div>
      <input
        id={name}
        type="text"
        autoComplete="name"
        className={`input input-bordered w-full max-w-[310px] ${error ? "input-error" : ""}`}
        placeholder={applicationCopy.form.signaturePlaceholder}
        aria-invalid={!!error}
        aria-describedby={`${hintId}${error ? ` ${errorId}` : ""}`}
        onChange={(e) => applyTypedName(e.target.value)}
      />
      <canvas
        id="signature-pad"
        ref={canvasRef}
        role="img"
        aria-label={applicationCopy.form.signatureDrawn}
        tabIndex={0}
        className="h-[114px] w-full max-w-[310px] cursor-crosshair rounded-box border border-base-300 bg-base-100 touch-none"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerLeave={end}
      />
      <input type="hidden" name={name} value={value} />
      <p id={hintId} className="text-xs text-base-content/70">
        {applicationCopy.form.signatureHint}
      </p>
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
