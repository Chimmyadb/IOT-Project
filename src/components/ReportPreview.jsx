import { FaTimes } from "react-icons/fa";

export default function ReportPreview({ url, title, onClose }) {
  if (!url) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white w-full max-w-4xl h-[80vh] rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-bold">{title || 'Report Preview'}</h3>
          <div className="flex items-center gap-3">
            <button onClick={() => window.open(url, '_blank')} className="bg-cyan-600 text-white px-3 py-1 rounded-md text-sm">
              Open in new tab
            </button>
            <button onClick={onClose} className="text-gray-600 hover:text-gray-900">
              <FaTimes />
            </button>
          </div>
        </div>

        <div className="w-full h-full">
          <iframe src={url} title={title || 'Preview'} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
