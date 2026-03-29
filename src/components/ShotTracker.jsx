import { useState, useEffect } from 'react';
import { DEFAULT_BAG, LIE_TYPES } from '../data/clubs';

export default function ShotTracker({ onRecordShot, onRecordPutt, shotCount, bag }) {
  const [selectedLie, setSelectedLie] = useState('fairway');
  const [showClubs, setShowClubs] = useState(false);
  const [showPuttModal, setShowPuttModal] = useState(false);

  const clubs = bag || DEFAULT_BAG;

  // Auto-set lie to 'tee' on first shot of each hole
  useEffect(() => {
    if (shotCount === 0) setSelectedLie('tee');
    else if (selectedLie === 'tee') setSelectedLie('fairway');
  }, [shotCount]);

  const handleClubSelect = (clubId) => {
    onRecordShot({ club: clubId, lie: selectedLie });
    setShowClubs(false);
  };

  return (
    <div className="space-y-3">
      {/* Main action row */}
      <div className="flex gap-2">
        <button
          onClick={() => setShowClubs(!showClubs)}
          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-3.5 px-6 font-bold text-sm active:scale-95 transition-transform"
        >
          {showClubs ? 'Cancel' : `Shot ${shotCount + 1} — Tap to select club`}
        </button>
      </div>

      {/* Club selector grid */}
      {showClubs && (
        <div className="bg-slate-800 rounded-xl p-3">
          <div className="grid grid-cols-4 gap-1.5">
            {clubs.map((club) => (
              <button
                key={club.id}
                onClick={() => handleClubSelect(club.id)}
                className="py-2.5 px-1 rounded-lg text-xs font-medium bg-slate-700 text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors active:scale-95"
              >
                <div>{club.name}</div>
                {club.avgDistance > 0 && (
                  <div className="text-[9px] text-slate-400 mt-0.5">{club.avgDistance}m</div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lie selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {LIE_TYPES.map((lie) => (
          <button
            key={lie.id}
            onClick={() => setSelectedLie(lie.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              selectedLie === lie.id
                ? 'text-white'
                : 'bg-slate-800 text-slate-400'
            }`}
            style={selectedLie === lie.id ? { background: lie.color } : {}}
          >
            {lie.label}
          </button>
        ))}
      </div>

      {/* Putt / Penalty row */}
      <div className="flex gap-2">
        <button
          onClick={() => setShowPuttModal(true)}
          className="flex-1 bg-teal-700 hover:bg-teal-600 text-white rounded-xl py-2.5 text-sm font-medium"
        >
          Putts & Finish Hole
        </button>
        <button
          onClick={() => onRecordShot({ club: 'penalty', lie: 'penalty', penalty: true })}
          className="bg-red-700 hover:bg-red-600 text-white rounded-xl py-2.5 px-4 text-sm font-medium"
        >
          +1 Penalty
        </button>
      </div>

      {/* Putt modal */}
      {showPuttModal && (
        <div className="fixed inset-0 bg-black/70 z-[2000] flex items-end justify-center" onClick={() => setShowPuttModal(false)}>
          <div className="bg-slate-800 rounded-t-2xl w-full max-w-lg p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-1">How many putts?</h3>
            <p className="text-slate-400 text-xs mb-4">
              {shotCount} shot{shotCount !== 1 ? 's' : ''} taken so far
            </p>
            <div className="grid grid-cols-5 gap-3 mb-4">
              {[0, 1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    onRecordPutt(n);
                    setShowPuttModal(false);
                    setShowClubs(false);
                  }}
                  className="bg-slate-700 hover:bg-emerald-600 text-white rounded-xl py-5 text-2xl font-bold transition-colors active:scale-95"
                >
                  {n}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowPuttModal(false)}
              className="w-full bg-slate-700 text-slate-300 rounded-xl py-3 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
