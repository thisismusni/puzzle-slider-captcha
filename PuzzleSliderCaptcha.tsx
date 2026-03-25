"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Modal, Text, Title } from "rizzui";
import {
  PiArrowsLeftRight,
  PiCheck,
  PiX,
  PiArrowClockwise,
} from "react-icons/pi";
import type { PuzzleSliderCaptchaProps, CaptchaStatus } from "./types";

const CANVAS_WIDTH = 320;
const CANVAS_HEIGHT = 180;
const PUZZLE_SIZE = 50;
const TOLERANCE = 5;

function randomColor(): string {
  const r = Math.floor(Math.random() * 200 + 55);
  const g = Math.floor(Math.random() * 200 + 55);
  const b = Math.floor(Math.random() * 200 + 55);
  return `rgb(${r}, ${g}, ${b})`;
}

function generateBackground(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  gradient.addColorStop(0, randomColor());
  gradient.addColorStop(0.5, randomColor());
  gradient.addColorStop(1, randomColor());
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  for (let i = 0; i < 15; i++) {
    ctx.beginPath();
    const x = Math.random() * CANVAS_WIDTH;
    const y = Math.random() * CANVAS_HEIGHT;
    const radius = Math.random() * 40 + 10;

    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = randomColor();
    ctx.globalAlpha = 0.3 + Math.random() * 0.4;
    ctx.fill();
  }

  for (let i = 0; i < 8; i++) {
    const x = Math.random() * CANVAS_WIDTH;
    const y = Math.random() * CANVAS_HEIGHT;
    const w = Math.random() * 60 + 20;
    const h = Math.random() * 40 + 15;

    ctx.fillStyle = randomColor();
    ctx.globalAlpha = 0.2 + Math.random() * 0.3;
    ctx.fillRect(x, y, w, h);
  }

  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.strokeStyle = randomColor();
    ctx.lineWidth = Math.random() * 3 + 1;
    ctx.globalAlpha = 0.4 + Math.random() * 0.4;

    const startY = Math.random() * CANVAS_HEIGHT;
    ctx.moveTo(0, startY);

    for (let x = 0; x <= CANVAS_WIDTH; x += 10) {
      const y = startY + Math.sin(x * 0.05 + i) * 20;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}

function drawPuzzlePiece(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  operation: "clip" | "fill" | "stroke",
) {
  const size = PUZZLE_SIZE;
  const tabSize = size / 4;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + size / 2 - tabSize / 2, y);
  ctx.arc(x + size / 2, y, tabSize / 2, Math.PI, 0, false);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x + size, y + size / 2 - tabSize / 2);
  ctx.arc(
    x + size,
    y + size / 2,
    tabSize / 2,
    -Math.PI / 2,
    Math.PI / 2,
    false,
  );
  ctx.lineTo(x + size, y + size);
  ctx.lineTo(x, y + size);
  ctx.closePath();

  if (operation === "clip") {
    ctx.clip();
  } else if (operation === "fill") {
    ctx.fill();
  } else if (operation === "stroke") {
    ctx.stroke();
  }
}

export default function PuzzleSliderCaptcha({
  isOpen,
  onClose,
  onSuccess,
}: PuzzleSliderCaptchaProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const puzzleCanvasRef = useRef<HTMLCanvasElement>(null);
  const [sliderValue, setSliderValue] = useState(0);
  const [targetX, setTargetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<CaptchaStatus>("idle");
  const [imageLoaded, setImageLoaded] = useState(false);

  const generatePuzzle = useCallback(() => {
    const newTargetX = Math.floor(
      Math.random() * (CANVAS_WIDTH - PUZZLE_SIZE * 2 - 50) + PUZZLE_SIZE + 50,
    );
    const targetY = Math.floor(
      Math.random() * (CANVAS_HEIGHT - PUZZLE_SIZE - 20) + 10,
    );
    setTargetX(newTargetX);
    setSliderValue(0);
    setStatus("idle");
    return { x: newTargetX, y: targetY };
  }, []);

  const drawCaptcha = useCallback(() => {
    const bgCanvas = bgCanvasRef.current;
    const puzzleCanvas = puzzleCanvasRef.current;
    if (!bgCanvas || !puzzleCanvas) return false;

    const bgCtx = bgCanvas.getContext("2d");
    const puzzleCtx = puzzleCanvas.getContext("2d");
    if (!bgCtx || !puzzleCtx) return false;

    const { x: puzzleX, y: puzzleY } = generatePuzzle();

    generateBackground(bgCtx);

    const puzzlePieceImageData = bgCtx.getImageData(
      puzzleX,
      0,
      PUZZLE_SIZE + 20,
      CANVAS_HEIGHT,
    );

    bgCtx.save();
    bgCtx.globalAlpha = 0.7;
    bgCtx.fillStyle = "#000";
    drawPuzzlePiece(bgCtx, puzzleX, puzzleY, "fill");
    bgCtx.restore();
    bgCtx.save();
    bgCtx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    bgCtx.lineWidth = 2;
    drawPuzzlePiece(bgCtx, puzzleX, puzzleY, "fill");
    bgCtx.stroke();
    bgCtx.restore();
    puzzleCtx.clearRect(0, 0, PUZZLE_SIZE + 20, CANVAS_HEIGHT);

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = PUZZLE_SIZE + 20;
    tempCanvas.height = CANVAS_HEIGHT;
    const tempCtx = tempCanvas.getContext("2d");

    if (tempCtx) {
      tempCtx.putImageData(puzzlePieceImageData, 0, 0);

      const maskCanvas = document.createElement("canvas");
      maskCanvas.width = PUZZLE_SIZE + 20;
      maskCanvas.height = CANVAS_HEIGHT;
      const maskCtx = maskCanvas.getContext("2d");

      if (maskCtx) {
        maskCtx.fillStyle = "#fff";
        drawPuzzlePiece(maskCtx, 0, puzzleY, "fill");

        tempCtx.globalCompositeOperation = "destination-in";
        tempCtx.drawImage(maskCanvas, 0, 0);
        tempCtx.globalCompositeOperation = "source-over";
      }

      puzzleCtx.drawImage(tempCanvas, 0, 0);

      puzzleCtx.save();
      puzzleCtx.strokeStyle = "rgba(255, 255, 255, 0.95)";
      puzzleCtx.lineWidth = 2.5;
      drawPuzzlePiece(puzzleCtx, 0, puzzleY, "stroke");
      puzzleCtx.restore();
    }

    setImageLoaded(true);
    return true;
  }, [generatePuzzle]);

  useEffect(() => {
    if (!isOpen) return;

    setImageLoaded(false);
    setSliderValue(0);
    setStatus("idle");

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 20;
    const timers: NodeJS.Timeout[] = [];

    const tryDraw = () => {
      if (cancelled) return;
      attempts++;

      const bgCanvas = bgCanvasRef.current;
      const puzzleCanvas = puzzleCanvasRef.current;

      if (bgCanvas && puzzleCanvas) {
        drawCaptcha();
      } else if (attempts < maxAttempts) {
        const timer = setTimeout(tryDraw, 50);
        timers.push(timer);
      }
    };

    // Start trying after a small delay
    const initialTimer = setTimeout(tryDraw, 50);
    timers.push(initialTimer);

    return () => {
      cancelled = true;
      timers.forEach((t) => clearTimeout(t));
    };
  }, [isOpen, drawCaptcha]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status !== "idle") return;
    setSliderValue(Number(e.target.value));
  };

  const handleSliderRelease = () => {
    if (status !== "idle") return;
    setIsDragging(false);

    const difference = Math.abs(sliderValue - targetX);
    if (difference <= TOLERANCE) {
      setStatus("success");
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 800);
    } else {
      setStatus("error");
      setTimeout(() => {
        setSliderValue(0);
        setStatus("idle");
      }, 500);
    }
  };

  const handleRefresh = () => {
    setImageLoaded(false);
    setTimeout(() => {
      drawCaptcha();
    }, 50);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      customSize="360px"
      className="z-[10000]"
    >
      <div className="p-4">
        <div className="mb-4 flex items-center justify-between">
          <Title as="h5" className="text-gray-800">
            Security Verification
          </Title>
          <button onClick={onClose} className="rounded p-1 hover:bg-gray-100">
            <PiX className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <Text className="mb-3 text-sm text-gray-600">
          Slide the slider to complete the puzzle
        </Text>

        {/* Canvas Container */}
        <div
          className="relative mb-4 overflow-hidden rounded-lg border border-gray-200"
          style={{ width: `${CANVAS_WIDTH}px`, height: `${CANVAS_HEIGHT}px` }}
        >
          {!imageLoaded && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-100">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#49a785] border-t-transparent"></div>
            </div>
          )}
          <canvas
            ref={bgCanvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block"
          />
          <canvas
            ref={puzzleCanvasRef}
            width={PUZZLE_SIZE + 20}
            height={CANVAS_HEIGHT}
            className="pointer-events-none absolute left-0 top-0"
            style={{
              transform: `translateX(${sliderValue}px)`,
            }}
          />
        </div>

        {/* Slider */}
        <div className="relative mb-4">
          <div
            className={`relative h-8 rounded-lg border-2 transition-colors ${
              status === "success"
                ? "border-green-500 bg-green-50"
                : status === "error"
                  ? "border-red-500 bg-red-50"
                  : "border-gray-200 bg-gray-100"
            }`}
            style={{ width: `${CANVAS_WIDTH}px` }}
          >
            <div
              className={`absolute left-0 top-0 h-full rounded-l-lg ${
                status === "success"
                  ? "bg-green-500"
                  : status === "error"
                    ? "bg-red-500"
                    : "bg-[#49a785]"
              }`}
              style={{
                width: `${sliderValue + 37}px`,
              }}
            />
            <div
              className={`pointer-events-none absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md shadow-md ${
                status === "success"
                  ? "bg-green-500"
                  : status === "error"
                    ? "bg-red-500"
                    : isDragging
                      ? "bg-[#3d8c70]"
                      : "bg-[#49a785]"
              }`}
              style={{
                transform: `translateX(${sliderValue}px) translateY(-50%)`,
              }}
            >
              {status === "success" ? (
                <PiCheck className="h-5 w-5 text-white" />
              ) : status === "error" ? (
                <PiX className="h-5 w-5 text-white" />
              ) : (
                <PiArrowsLeftRight className="h-5 w-5 text-white" />
              )}
            </div>
            {sliderValue === 0 && status === "idle" && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <Text className="text-xs text-gray-400">
                  Slide to the right →
                </Text>
              </div>
            )}
            <input
              type="range"
              min="0"
              max={CANVAS_WIDTH - PUZZLE_SIZE}
              value={sliderValue}
              onChange={handleSliderChange}
              onMouseDown={() => setIsDragging(true)}
              onMouseUp={handleSliderRelease}
              onTouchStart={() => setIsDragging(true)}
              onTouchEnd={handleSliderRelease}
              disabled={status !== "idle" || !imageLoaded}
              className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
              style={{ margin: 0 }}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            variant="text"
            size="sm"
            onClick={handleRefresh}
            disabled={status !== "idle" || !imageLoaded}
            className="text-gray-500 hover:text-gray-700"
          >
            <PiArrowClockwise className="mr-1 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>
    </Modal>
  );
}
