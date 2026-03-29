import { useState, useEffect } from 'react';

export default function QuickScore({ par, holeNumber, existingScore, onSave }) {
  const [score, setScore] = useState(par);
  const [putts, setPutts] = useState(2);
  const [fairwayHit, setFairwayHit] = useState(null);
  const [saved, setSaved] = useState(false);

  // Reset when hole changes
  useEffect(() => {
    if (existingScore?.score) {
      setScore(existingScore.score);
      setPutts(existingScore.putts ?? 2);
      setFairwayHit(existingScore.fairwayHit);
      setSaved(true);
    } else {
      setScore(par);
      setPutts(2);
      setFairwayHit(null);
      setSaved(false);
    }
  }, [holeNumber, par, existingScore?.score]);

  const handleSave = () => {
    const gir = (score - putts) <= (par - 2);
    onSave({ score, putts, fairwayHit, gir });
    setSaved(true);
  };

  const scoreOptions = [];
  for (let i = Math.max(1, par - 2); i <= par + 5; i++) {
    scoreOptions.push(i);
  }

  const getScoreBtnColor = (val) => {
    const diff = val - par;
    if (diff <= -2) return 'bg-amber-500 text-white';
    if (diff === -1) return 'bg-green-500 text-white';
    if (diff === 0) return 'bg-slate-600 text-white';
    if (diff === 1) return 'bg-red-500 text-white';
    if (diff === 2) return 'bg-red-700 text-white';
    return 'bg-red-900 text-white';
  };

  return (
    <div className="space-y-3">
      {/* Score selector */}
      <div>
        <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Score</div>
        <div className="flex gap-1.5 justify-center">
          {scoreOptions.map((val) => (
            <button
              key={val}
              onClick={() => { setScore(val); setSaved(false); }}
              className={`w-11 h-11 rounded-xl text-sm font-bold transition-all ${
                score === val
                  ? `${getScoreBtnColor(val)} ring-2 ring-white/50 scale-110`
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {val}
            </button>
          ))}
        </div>
      </div>

      {/* Putts + Fairway row */}
      <div className="flex gap-4">
        {/* Putts */}
        <div className="flex-1">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Putts</div>
          <div className="flex gap-1">
            {[0, 1, 2, 3].map((val) => (
              <button
                key={val}
                onClick={() => { setPutts(val); setSaved(false); }}
                className={`flex-1 h-9 rounded-lg text-sm font-bold transition-all ${
                  putts === val
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        {/* Fairway hit (only for par 4+) */}
        {par >= 4 && (
          <div className="w-28">
            <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5">Fairway</div>
            <div className="flex gap-1">
              <button
                onClick={() => { setFairwayHit(true); setSaved(false); }}
                className={`flex-1 h-9 rounded-lg text-xs font-bold transition-all ${
                  fairwayHit === true ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Hit
              </button>
              <button
                onClick={() => { setFairwayHit(false); setSaved(false); }}
                className={`flex-1 h-9 rounded-lg text-xs font-bold transition-all ${
                  fairwayHit === false ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Miss
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Save button */}
      <button
        onClick={handleSave}
        className={`w-full rounded-xl py-3 font-bold text-sm transition-all active:scale-[0.98] ${
          saved
            ? 'bg-slate-700 text-slate-400'
            : 'bg-emerald-600 hover:bg-emerald-500 text-white'
        }`}
      >
        {saved ? 'Saved - Tap to update' : 'Save & Next Hole'}
      </button>
    </div>
  );
}
