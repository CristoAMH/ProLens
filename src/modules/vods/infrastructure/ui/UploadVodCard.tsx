"use client";

import { useState, useRef, useCallback } from "react";
import { uploadVodAction } from "@/modules/vods/infrastructure/actions/uploadVod.action";
import type { ActionResult, VodResponse } from "@/modules/vods/infrastructure/actions/uploadVod.action";

/** Allowed video extensions for client-side validation */
const ACCEPTED_VIDEO_TYPES = ".mp4,.webm,.mov,.avi,.mkv";
const MAX_FILE_SIZE_MB = 500;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/**
 * UploadVodCard — Client component for uploading VOD files.
 * Features drag-and-drop, file validation, progress indication, and price input.
 */
export function UploadVodCard() {
  const [file, setFile] = useState<File | null>(null);
  const [price, setPrice] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ActionResult<VodResponse> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((f: File): string | null => {
    const validTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
      "video/x-msvideo",
      "video/x-matroska",
    ];
    if (!validTypes.includes(f.type)) {
      return `Invalid file type. Please upload MP4, WebM, MOV, AVI, or MKV.`;
    }
    if (f.size > MAX_FILE_SIZE_BYTES) {
      return `File too large (${Math.round(f.size / (1024 * 1024))} MB). Maximum size is ${MAX_FILE_SIZE_MB} MB.`;
    }
    return null;
  }, []);

  const handleFileSelect = useCallback(
    (f: File) => {
      const error = validateFile(f);
      if (error) {
        setResult({ success: false, error });
        return;
      }
      setFile(f);
      setResult(null);
    },
    [validateFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) {
        handleFileSelect(droppedFile);
      }
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) {
        handleFileSelect(selectedFile);
      }
    },
    [handleFileSelect]
  );

  const handleSubmit = useCallback(async () => {
    if (!file) return;

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setResult({ success: false, error: "Please enter a valid price." });
      return;
    }

    setIsUploading(true);
    setProgress(0);
    setResult(null);

    // Simulate visual progress (real progress would need XHR)
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 300);

    try {
      const formData = new FormData();
      formData.append("video", file);
      formData.append("price", parsedPrice.toString());

      const actionResult = await uploadVodAction(formData);
      clearInterval(progressInterval);
      setProgress(100);
      setResult(actionResult);

      if (actionResult.success) {
        // Redirigir a Stripe Checkout si está disponible
        if (actionResult.data.checkoutUrl) {
          window.location.href = actionResult.data.checkoutUrl;
          return;
        }

        // Reset form on success if no url
        setTimeout(() => {
          setFile(null);
          setPrice("");
          setProgress(0);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        }, 2000);
      }
    } catch {
      clearInterval(progressInterval);
      setResult({
        success: false,
        error: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsUploading(false);
    }
  }, [file, price]);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:border-border-hover animate-slide-up">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 border border-primary/25">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="text-primary"
          >
            <path
              d="M21 15V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V15"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M17 8L12 3L7 8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 3V15"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Upload VOD</h2>
          <p className="text-sm text-muted-foreground">
            Submit your gameplay for coaching review
          </p>
        </div>
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative mb-5 flex cursor-pointer flex-col items-center justify-center
          rounded-xl border-2 border-dashed p-8 transition-all duration-300
          ${
            isDragging
              ? "border-primary bg-primary/5 scale-[1.01]"
              : file
                ? "border-success/50 bg-success/5"
                : "border-border hover:border-border-hover hover:bg-card-hover"
          }
        `}
        role="button"
        tabIndex={0}
        aria-label="Drop video file here or click to browse"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_VIDEO_TYPES}
          onChange={handleInputChange}
          className="hidden"
          id="vod-file-input"
        />

        {file ? (
          /* File selected state */
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/15">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                className="text-success"
              >
                <path
                  d="M20 6L9 17L4 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-foreground">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatFileSize(file.size)}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                setResult(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="mt-1 text-xs text-muted-foreground underline hover:text-foreground transition-colors"
            >
              Change file
            </button>
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-card border border-border">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                className="text-muted-foreground"
              >
                <path
                  d="M15 10L19.5528 7.72361C20.2177 7.39116 21 7.87465 21 8.61803V15.382C21 16.1253 20.2177 16.6088 19.5528 16.2764L15 14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x="3"
                  y="6"
                  width="12"
                  height="12"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Drop your gameplay video here
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                MP4, WebM, MOV, AVI, MKV — Max {MAX_FILE_SIZE_MB} MB
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Price Input */}
      <div className="mb-5">
        <label
          htmlFor="vod-price-input"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          Review Price (USD)
        </label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            $
          </span>
          <input
            id="vod-price-input"
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="29.99"
            disabled={isUploading}
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 pl-7 text-sm text-foreground placeholder:text-muted outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary/30 disabled:opacity-50"
          />
        </div>
      </div>

      {/* Progress Bar */}
      {isUploading && (
        <div className="mb-5 animate-fade-in">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Uploading...</span>
            <span className="font-mono text-primary">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Result Feedback */}
      {result && (
        <div
          className={`mb-5 rounded-lg border p-3 text-sm animate-fade-in ${
            result.success
              ? "border-success/30 bg-success/5 text-success"
              : "border-error/30 bg-error/5 text-error"
          }`}
        >
          <div className="flex items-start gap-2">
            {result.success ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                className="mt-0.5 shrink-0"
              >
                <path
                  d="M20 6L9 17L4 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                className="mt-0.5 shrink-0"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M12 8V12M12 16H12.01"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
            <span>
              {result.success
                ? "VOD uploaded successfully! Your review request is pending payment."
                : result.error}
            </span>
          </div>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={!file || !price || isUploading}
        className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/20 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:active:scale-100"
      >
        {isUploading ? "Uploading..." : "Submit for Review"}
      </button>
    </div>
  );
}
