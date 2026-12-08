import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const SupportAttachmentInput = ({ file, onChange }) => {
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const selected = event.target.files?.[0] || null;
    event.target.value = "";
    setError("");
    if (!selected) return;
    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      onChange(null);
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      setError("Images must be 2 MB or smaller.");
      onChange(null);
      return;
    }
    onChange(selected);
  };

  return (
    <div>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-800 transition hover:bg-orange-100">
        <ImagePlus size={17} />
        Add screenshot
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={handleChange}
        />
      </label>
      <p className="mt-1 text-xs text-gray-500">JPG, PNG, or WebP; up to 2 MB.</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      {file && (
        <div className="mt-3 flex max-w-sm items-center gap-3 rounded-xl border border-gray-200 bg-white p-2">
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-700">
            {file.name}
          </span>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Remove attachment"
            className="rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-red-600"
          >
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
};

export default SupportAttachmentInput;
