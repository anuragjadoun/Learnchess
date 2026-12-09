import React, { useMemo, useState } from 'react';
import { Check, Volume2, VolumeX, X } from 'lucide-react';
import { AVATARS, AvatarCategory } from '../data/avatars';
import { UserProfile } from '../types/chess';
import { AvatarSVG } from './AvatarSVG';

interface ProfileModalProps {
  profile: UserProfile;
  isFirstLaunch?: boolean;
  onSave: (updated: UserProfile) => void;
  onClose: () => void;
}

const CATEGORIES: ('All' | AvatarCategory)[] = [
  'All',
  'Royal',
  'Cyber',
  'Shadow',
  'Anime',
  'Knight',
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  isFirstLaunch = false,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(profile.displayName);
  const [avatarId, setAvatarId] = useState(profile.avatarId);
  const [soundEnabled, setSoundEnabled] = useState(profile.soundEnabled);
  const [showCoordinates, setShowCoordinates] = useState(profile.showCoordinates);
  const [category, setCategory] = useState<'All' | AvatarCategory>('All');

  const filteredAvatars = useMemo(
    () => (category === 'All' ? AVATARS : AVATARS.filter((a) => a.category === category)),
    [category]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...profile,
      displayName: name.trim() || 'Chess Player',
      avatarId,
      soundEnabled,
      showCoordinates,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-xl bg-[#262421] border border-white/15 overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="text-lg font-bold text-white">
              {isFirstLaunch ? 'Welcome to WoodBoard Chess' : 'Player Profile & Avatar'}
            </h2>
            <p className="text-xs text-[#BAB6B0]">
              64 Squares. Pure Strategy. Pick your name and callsign.
            </p>
          </div>
          {!isFirstLaunch && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 text-[#C8C5C0]"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-5 space-y-5 overflow-y-auto overscroll-contain flex-1">
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#302E2B] border border-white/10 rounded-xl p-4">
            <AvatarSVG avatarId={avatarId} size={68} className="ring-2 ring-[#81B64C]" />
            <div className="flex-1 w-full space-y-1.5">
              <label className="block text-xs font-semibold text-[#BAB6B0]">Display Name</label>
              <input
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your chess name..."
                className="w-full bg-[#262421] border border-white/15 focus:border-[#81B64C] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white outline-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#BAB6B0]">
                Choose Your Avatar ({AVATARS.length} Styles)
              </span>
              <div className="flex flex-wrap gap-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                      category === cat
                        ? 'bg-[#81B64C] text-white'
                        : 'bg-[#302E2B] text-[#BAB6B0] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 max-h-60 overflow-y-auto overscroll-contain pr-1">
              {filteredAvatars.map((av) => {
                const selected = av.id === avatarId;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    title={`${av.name} · ${av.callsign}`}
                    className={`relative rounded-xl p-1.5 flex flex-col items-center gap-1 transition-colors ${
                      selected
                        ? 'bg-[#81B64C]/25 ring-2 ring-[#81B64C]'
                        : 'bg-[#302E2B] hover:bg-[#3A3733]'
                    }`}
                  >
                    <AvatarSVG avatarId={av.id} size={46} />
                    <span className="text-[10px] font-semibold text-white truncate w-full text-center">
                      {av.callsign}
                    </span>
                    {selected && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#81B64C] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#302E2B] border border-white/10 text-xs font-semibold text-white"
            >
              <span className="flex items-center gap-2">
                {soundEnabled ? <Volume2 className="w-4 h-4 text-[#81B64C]" /> : <VolumeX className="w-4 h-4 text-[#9E9B96]" />}
                Board Sound Effects
              </span>
              <span className={soundEnabled ? 'text-[#81B64C]' : 'text-[#9E9B96]'}>
                {soundEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowCoordinates((c) => !c)}
              className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#302E2B] border border-white/10 text-xs font-semibold text-white"
            >
              <span>Board Coordinates (a-h, 1-8)</span>
              <span className={showCoordinates ? 'text-[#81B64C]' : 'text-[#9E9B96]'}>
                {showCoordinates ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-white/10 flex items-center justify-end gap-2.5 bg-[#262421]">
          {!isFirstLaunch && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#383531] hover:bg-[#44403B] text-xs font-semibold text-white"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="btn-chess-primary px-6 py-2.5 rounded-xl text-xs"
          >
            {isFirstLaunch ? 'Start Playing' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};
