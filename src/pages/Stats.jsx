import { useState, useEffect } from 'react';
import { getAllRounds } from '../utils/db';
import { calculateStats } from '../utils/scoring';

export default function Stats() {
  const [rounds, setRounds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllRounds().then((r) => {
      setRounds(r.filter((round) => round.status === 'completed'));
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-500">Loading...</div>;
  }

  const allStats = rounds.map((r) => calculateStats(r));

  const avg = (arr, key) => {
    const vals = arr.map((s) => s[key]).filter(Boolean);
    return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '-';
  };

  const avgScore = avg(allStats, 'totalScore');
  const avgPutts = avg(allStats, 'totalPutts');
  const avgFIR = avg(allStats, 'fairwayPct');
  const avgGIR = avg(allStats, 'girPct');
  const avgPPH = allStats.length
    ? (allStats.reduce((s, st) => s + parseFloat(st.puttsPerHole), 0) / allStats.length).toFixed(1)
    : '-';

  // Best round
  const best = allStats.length
    ? allStats.reduce((b, s) => (s.totalScore < b.totalScore ? s : b))
    : null;
  const bestRound = best ? rounds[allStats.indexOf(best)] : null;

  // Scoring trend (last 10 rounds)
  const recentRounds = rounds.slice(0, 10).reverse();
  const maxScore = Math.max(...recentRounds.map((r) => r.holes.reduce((s, h) => s + (h.score || 0), 0)), 1);

  // Handicap estimate (simple: average of best 8 of last 20 differentials)
  const differentials = rounds.slice(0, 20).map((r) => {
    const score = r.holes.reduce((s, h) => s + (h.score || 0), 0);
    return ((score - (r.courseRating || 72)) * 113) / (r.slopeRating || 113);
  }).sort((a, b) => a - b);
  const handicapDiffs = differentials.slice(0, Math.max(1, Math.ceil(differentials.length * 0.4)));
  const handicap = handicapDiffs.length
    ? (handicapDiffs.reduce((a, b) => a + b, 0) / handicapDiffs.length).toFixed(1)
    : '-';

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <div className="px-4 pt-12 pb-4">
        <h1 className="text-2xl font-bold text-white">Statistics</h1>
        <p className="text-slate-400 text-sm mt-1">{rounds.length} completed rounds</p>
      </div>

      {rounds.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-sm">
          Complete a round to see your stats
        </div>
      ) : (
        <div className="px-4 space-y-6">
          {/* Handicap */}
          <div className="bg-gradient-to-br from-emerald-900/50 to-slate-800/50 rounded-2xl p-6 text-center border border-emerald-700/30">
            <div className="text-[10px] text-emerald-400 uppercase tracking-wider">Est. Handicap Index</div>
            <div className="text-5xl font-bold text-white mt-2">{handicap}</div>
          </div>

          {/* Key averages */}
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Avg Score" value={avgScore} />
            <StatCard label="Avg Putts" value={avgPutts} sub={`${avgPPH}/hole`} />
            <StatCard label="Fairways" value={`${avgFIR}%`} />
            <StatCard label="Greens (GIR)" value={`${avgGIR}%`} />
          </div>

          {/* Scoring trend */}
          {recentRounds.length > 1 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Scoring Trend
              </h2>
              <div className="bg-slate-800/60 rounded-xl p-4">
                <div className="flex items-end gap-1 h-24">
                  {recentRounds.map((r, i) => {
                    const score = r.holes.reduce((s, h) => s + (h.score || 0), 0);
                    const par = r.holes.reduce((s, h) => s + h.par, 0);
                    const height = Math.max(10, (score / maxScore) * 100);
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-[9px] text-slate-400">{score}</span>
                        <div
                          className={`w-full rounded-t ${score <= par ? 'bg-green-500' : score <= par + 5 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ height: `${height}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Best round */}
          {bestRound && (
            <div>
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Best Round
              </h2>
              <div className="bg-slate-800/60 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-white font-semibold text-sm">{bestRound.courseName}</div>
                    <div className="text-slate-500 text-xs">
                      {new Date(bestRound.date).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-green-400">{best.totalScore}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub }) {
  return (
    <div className="bg-slate-800/60 rounded-xl p-4 text-center">
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
}
