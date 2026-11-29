
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import Cropper from "react-easy-crop";

import {
  X,
  ZoomIn,
  LoaderCircle,
} from "lucide-react";

import getCroppedImage from "./getCroppedImage";

export default function AvatarEditor({
  onUpload,
  onSuccess,
  children,
}) {
  const fileInputRef = useRef(null);

  const [selectedImage, setSelectedImage] = useState(null);

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (selectedImage) {
        URL.revokeObjectURL(selectedImage);
      }
    };
  }, [selectedImage]);

  const openFilePicker = () => {
    if (loading) return;

    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    const imageUrl = URL.createObjectURL(file);

    setSelectedImage(imageUrl);

    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);

    event.target.value = "";
  };

  const handleCropComplete = (_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const closeEditor = () => {
    if (loading) return;

    setSelectedImage(null);
    setCroppedAreaPixels(null);
    setZoom(1);
    setError("");
  };

  const handleSave = async () => {
    if (!selectedImage || !croppedAreaPixels || loading) return;

    setLoading(true);
    setError("");

    try {
      const croppedBlob = await getCroppedImage(
        selectedImage,
        croppedAreaPixels
      );

      const croppedFile = new File(
        [croppedBlob],
        `avatar-${Date.now()}.jpg`,
        {
          type: "image/jpeg",
        }
      );

      const formData = new FormData();

      formData.append("avatar", croppedFile);

      const result = await onUpload(formData);

      if (!result?.success) {
        throw new Error(
          result?.message || "Avatar upload failed."
        );
      }

      onSuccess?.(result.avatar);

      setSelectedImage(null);
      setCroppedAreaPixels(null);
      setZoom(1);

      // Refresh only after successful upload
      window.location.reload();

    } catch (err) {
      console.error("AVATAR UPLOAD ERROR:", err);

      setError(
        err.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Custom Trigger */}
      {typeof children === "function"
        ? children({
            openFilePicker,
            loading,
          })
        : children}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Crop Modal */}
      {selectedImage &&
        createPortal(
          <div
            className="
              fixed inset-0 z-[9999]
              flex items-center justify-center
              bg-black/80 backdrop-blur-md
              p-3 sm:p-4
            "
          >
            <div
              className="
                w-[min(100%,28rem)]
                max-h-[calc(100dvh-24px)]
                overflow-y-auto
                rounded-3xl
                border border-white/10
                bg-[#0a101b]
                shadow-2xl
              "
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 p-4 sm:p-5">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-white sm:text-lg">
                    Adjust Profile Picture
                  </h2>

                  <p className="mt-1 text-xs text-white/40">
                    Drag and zoom to adjust your image
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={loading}
                  className="
                    ml-3 shrink-0 rounded-full p-2
                    text-white/50 transition
                    hover:bg-white/10 hover:text-white
                    disabled:opacity-40
                  "
                >
                  <X size={20} />
                </button>
              </div>

              {/* Responsive Crop Area */}
              <div
                className="
                  relative w-full
                  h-[min(70vw,320px)]
                  min-h-[220px]
                  bg-black
                  sm:h-80
                "
              >
                <Cropper
                  image={selectedImage}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={handleCropComplete}
                />
              </div>

              {/* Controls */}
              <div className="space-y-4 p-4 sm:space-y-5 sm:p-5">

                {/* Zoom */}
                <div>
                  <div className="mb-3 flex items-center justify-between text-xs text-white/50">
                    <span className="flex items-center gap-2">
                      <ZoomIn size={15} />
                      Zoom
                    </span>

                    <span>{zoom.toFixed(1)}x</span>
                  </div>

                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.1}
                    value={zoom}
                    onChange={(event) =>
                      setZoom(Number(event.target.value))
                    }
                    disabled={loading}
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </div>

                {/* Error */}
                {error && (
                  <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {error}
                  </p>
                )}

                {/* Actions */}
                <div className="flex gap-3">

                  <button
                    type="button"
                    onClick={closeEditor}
                    disabled={loading}
                    className="
                      flex-1 rounded-xl
                      border border-white/10
                      py-3 text-sm text-white/60
                      transition hover:bg-white/5
                      disabled:opacity-40
                    "
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={loading || !croppedAreaPixels}
                    className="
                      flex flex-1 items-center
                      justify-center gap-2
                      rounded-xl bg-blue-600
                      py-3 text-sm font-medium text-white
                      transition hover:bg-blue-500
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {loading ? (
                      <>
                        <LoaderCircle
                          size={17}
                          className="animate-spin"
                        />
                        Uploading...
                      </>
                    ) : (
                      "Save Picture"
                    )}
                  </button>

                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
