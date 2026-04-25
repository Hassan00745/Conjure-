import { useState, useEffect } from 'react';
import { getApps, deleteApp, formatDate } from '../utils/history.js';

export default function AppHistory({ onRestore, onClose }) {
  const [apps, setApps] = useState([]);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    setApps(getApps());
  }, []);

  const handleDelete = (id, e) => {
    e.stopPropagation();
    deleteApp(id);
    setApps(getApps());
    if (preview?.id === id) setPreview(null);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-[#0e0e1a] border-l border-white/8 z-50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <div>
            <h2 className="text-sm font-semibold text-white">App History</h2>
            <p className="text-xs text-gray-500 mt-0.5">{apps.length} apps saved locally</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            ✕
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {apps.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full pb-16 text-center px-6">
              <div className="text-4xl mb-3">📂</div>
              <p className="text-gray-400 text-sm font-medium mb-1">No apps saved yet</p>
              <p className="text-gray-600 text-xs">
                Your generated apps will appear here so you can revisit them anytime.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {apps.map((app) => (
                <li
                  key={app.id}
                  className="group px-5 py-4 hover:bg-white/3 cursor-pointer transition-colors"
                  onClick={() => setPreview(app)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {app.meta?.title ?? 'Untitled App'}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">
                        {app.prompt}
                      </p>
                      <p className="text-xs text-gray-600 mt-1.5">
                        {formatDate(app.savedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRestore(app);
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded text-xs font-medium bg-violet-600 hover:bg-violet-500 text-white transition-colors"
                      >
                        Restore
                      </button>
                      <button
                        onClick={(e) => handleDelete(app.id, e)}
                        className="w-6 h-6 flex items-center justify-center rounded text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-all text-xs"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Mini preview panel */}
        {preview && (
          <div className="border-t border-white/5 bg-[#0a0a0f]">
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="text-xs font-medium text-gray-400 truncate">
                {preview.meta?.title ?? 'Preview'}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    onRestore(preview);
                    onClose();
                  }}
                  className="px-3 py-1 rounded text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors"
                >
                  Restore
                </button>
                <button
                  onClick={() => setPreview(null)}
                  className="text-gray-500 hover:text-gray-300 text-xs transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="mx-4 mb-4 rounded-lg overflow-hidden border border-white/8" style={{ height: 200 }}>
              <iframe
                srcDoc={preview.html}
                sandbox="allow-scripts"
                title="Preview"
                className="w-full h-full border-0 pointer-events-none"
                style={{ transform: 'scale(0.5)', transformOrigin: 'top left', width: '200%', height: '200%' }}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
