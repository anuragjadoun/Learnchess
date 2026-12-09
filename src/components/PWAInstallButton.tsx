import React, { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ fullWidth?: boolean; iconOnly?: boolean }> = ({
  fullWidth = false,
  iconOnly = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable' || outcome === 'dismissed') {
        setShowGuide(true);
      }
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install App"
        title="Install App"
        className={`btn-chess-primary flex items-center justify-center gap-1.5 rounded-lg whitespace-nowrap shrink-0 ${
          iconOnly
            ? 'w-9 h-9 p-0'
            : fullWidth
            ? 'w-full px-4 py-2.5 text-sm'
            : 'px-3 py-1.5 text-xs'
        }`}
      >
        <Download className="w-4 h-4" />
        {!iconOnly && <span>Install App</span>}
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-xl bg-[#262421] border border-white/15 p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#81B64C]/20 text-[#81B64C] flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Install WoodBoard Chess</h3>
                  <p className="text-xs text-[#BAB6B0]">Play bots, puzzles &amp; lessons anytime</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-[#C8C5C0]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-xs text-[#E2DFDA] bg-[#302E2B] rounded-xl p-3.5 border border-white/10">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#81B64C]">1.</span>
                  <span>
                    Tap <strong className="text-white inline-flex items-center gap-1">Share <Share className="w-3 h-3 inline" /></strong> in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#81B64C]">2.</span>
                  <span>Scroll down and select <strong className="text-white">Add to Home Screen</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#81B64C]">3.</span>
                  <span>Tap <strong className="text-white">Add</strong> to launch full-screen like a native app.</span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs text-[#E2DFDA] bg-[#302E2B] rounded-xl p-3.5 border border-white/10">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#81B64C]">1.</span>
                  <span>Open your menu (<strong className="text-white">⋮</strong>) or address bar install icon.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#81B64C]">2.</span>
                  <span>Select <strong className="text-white">Install app</strong> or <strong className="text-white">Add to Home screen</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#81B64C]">3.</span>
                  <span>Play AI Bots, Lessons, and Hotspot matches anytime!</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-xl bg-[#383531] hover:bg-[#44403B] text-xs font-semibold text-white transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 md:bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl bg-[#262421] border border-amber-500/40 px-3 py-1.5 text-xs font-medium text-amber-200">
      <WifiOff className="w-3.5 h-3.5 text-amber-400" />
      <span>Offline Hotspot &amp; Bots Active</span>
    </div>
  );
};
