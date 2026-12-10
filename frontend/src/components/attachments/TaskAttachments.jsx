import { useRef, useState } from "react";
import api from "../../apiClient";

const TaskAttachments = ({ taskId, attachments = [], onUploaded }) => {
  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!files.length) {
      setError("Select at least one image.");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    setError("");
    setIsUploading(true);

    try {
      const { data } = await api.post(
        `api/tasks/${taskId}/attachments`,
        formData
      );
      onUploaded(data.task);
      setFiles([]);
      fileInputRef.current.value = "";
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? "Unable to upload images."
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="mt-8 border-t border-slate-200 pt-6">
      <h2 className="text-lg font-semibold text-[#203b5e]">Attachments</h2>
      <form className="mt-4 flex flex-wrap items-center gap-3" onSubmit={handleUpload}>
        <input
          ref={fileInputRef}
          accept="image/jpeg,image/png,image/webp,image/gif"
          aria-label="Choose images to attach"
          className="max-w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-[#315a89]"
          multiple
          onChange={(event) => {
            setFiles(Array.from(event.target.files ?? []));
            setError("");
          }}
          type="file"
        />
        <button
          className="rounded-md bg-[#203b5e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#315a89] disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isUploading || files.length === 0}
          type="submit"
        >
          {isUploading ? "Uploading..." : "Upload images"}
        </button>
        <p className="w-full text-xs text-slate-500">
          Up to 5 images per upload, 5 MB each.
        </p>
      </form>

      {error && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      {attachments.length ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {attachments.map((attachment) => (
            <a
              key={attachment.publicId}
              className="overflow-hidden rounded-lg border border-slate-200"
              href={attachment.url}
              rel="noreferrer"
              target="_blank"
            >
              <img
                alt={attachment.originalName}
                className="aspect-square w-full object-cover"
                loading="lazy"
                src={attachment.url}
              />
              <span className="block truncate px-2 py-1.5 text-xs text-slate-600">
                {attachment.originalName}
              </span>
            </a>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">No images attached yet.</p>
      )}
    </section>
  );
};

export default TaskAttachments;
