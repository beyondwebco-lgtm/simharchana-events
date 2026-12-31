"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, RotateCcw, Trash2 } from "lucide-react";
import { localEventsStore } from "@/lib/eventsRepository";
import { clearAllStoredImages, getStoredImageStats } from "@/lib/imageStore";

export function AdminSettings() {
  const [imageStats, setImageStats] = useState<{
    count: number;
    totalBytes: number;
  }>({ count: 0, totalBytes: 0 });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const loadStats = () => {
    getStoredImageStats()
      .then(setImageStats)
      .catch(() => {});
  };

  useEffect(() => {
    loadStats();
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 KB";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleResetDemo = async () => {
    setError("");
    setNotice("");
    try {
      await clearAllStoredImages().catch(() => {});
      localEventsStore.resetDemoData();
      loadStats();
      setNotice("Demo categories and events have been restored in this browser.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset data.");
    }
  };

  const handleClearAll = async () => {
    setError("");
    setNotice("");
    try {
      await clearAllStoredImages().catch(() => {});
      localEventsStore.clearAllData();
      loadStats();
      setConfirmClear(false);
      setNotice("All locally stored categories, events, and uploaded images have been cleared.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not clear data.");
      setConfirmClear(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-normal text-charcoal">
          Settings &amp; Storage
        </h2>
        <p className="mt-1 text-sm font-light text-warm-grey">
          Manage local prototype data and review production readiness notes.
        </p>
      </div>

      {error && (
        <div className="border border-red-800/30 bg-red-50 p-4 text-xs text-red-950">
          {error}
        </div>
      )}

      {notice && (
        <div className="border border-antique-gold/50 bg-cream px-4 py-3 text-xs text-charcoal">
          {notice}
        </div>
      )}

      {/* Storage Notice */}
      <div className="border border-antique-gold/45 bg-white p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-antique-gold-dark" />
          <div>
            <h3 className="font-serif text-xl text-charcoal">
              Prototype Storage Limitations
            </h3>
            <p className="mt-2 text-sm font-light leading-relaxed text-warm-grey">
              All changes made in this portal are saved only inside{" "}
              <strong className="font-medium text-charcoal">this browser</strong>{" "}
              using <code className="text-charcoal">localStorage</code> (for
              categories and events) and{" "}
              <code className="text-charcoal">IndexedDB</code> (for uploaded
              photos). Browser storage has size limits, may be cleared at any
              time, is not a permanent backup, and is not visible to other
              visitors or devices.
            </p>
            <p className="mt-3 text-xs text-warm-grey">
              Uploaded images currently stored in IndexedDB:{" "}
              <strong className="text-charcoal">
                {imageStats.count} {imageStats.count === 1 ? "file" : "files"} (
                {formatBytes(imageStats.totalBytes)})
              </strong>
            </p>
          </div>
        </div>
      </div>

      {/* Data actions */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="border border-hairline bg-white p-6">
          <h3 className="font-serif text-xl text-charcoal">Reset Demo Data</h3>
          <p className="mt-2 text-sm font-light text-warm-grey">
            Restore the initial sample categories and demo events. Any uploaded
            prototype photos will be cleared.
          </p>
          <button
            type="button"
            onClick={handleResetDemo}
            className="mt-5 inline-flex items-center gap-2 border border-charcoal px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-charcoal uppercase hover:border-antique-gold hover:bg-antique-gold hover:text-soft-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to Demo Data</span>
          </button>
        </div>

        <div className="border border-hairline bg-white p-6">
          <h3 className="font-serif text-xl text-charcoal">Clear All Data</h3>
          <p className="mt-2 text-sm font-light text-warm-grey">
            Remove all categories, events, and uploaded images from this
            browser so you can test empty states from scratch.
          </p>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="mt-5 inline-flex items-center gap-2 border border-red-800/40 px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-red-800 uppercase hover:bg-red-800 hover:text-soft-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear All Data</span>
          </button>
        </div>
      </div>

      {/* Future Backend Integration Note */}
      <div className="border border-hairline bg-cream p-6">
        <h3 className="font-serif text-xl text-charcoal">
          Before Production Launch
        </h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm font-light text-warm-grey">
          <li>
            Connect a shared database (such as Convex) replacing{" "}
            <code className="text-charcoal">src/lib/eventsRepository.ts</code>.
          </li>
          <li>
            Connect permanent image storage (such as Convex File Storage or
            Cloudflare R2) replacing{" "}
            <code className="text-charcoal">src/lib/imageStore.ts</code>.
          </li>
          <li>
            Add real authentication and server-side authorization before
            exposing <code className="text-charcoal">/admin</code> in
            production.
          </li>
        </ul>
      </div>

      {confirmClear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm clear all data"
        >
          <div className="w-full max-w-md border border-hairline bg-ivory p-6 shadow-2xl">
            <h3 className="font-serif text-2xl text-charcoal">
              Clear All Prototype Data?
            </h3>
            <p className="mt-3 text-sm font-light leading-relaxed text-warm-grey">
              This removes every category, event, and uploaded image stored in
              this browser. You can restore the demo content later using Reset
              to Demo Data.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="border border-hairline px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="bg-red-800 px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-soft-white uppercase hover:bg-red-900"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
