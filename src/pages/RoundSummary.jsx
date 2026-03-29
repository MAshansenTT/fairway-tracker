import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRound } from '../utils/db';
import { getCourse } from '../data/courses';
import { calculateStats, getScoreLabel, getScoreColor } from '../utils/scoring';
import ScoreCard from '../components/ScoreCard';

export default function RoundSummary() {
  const { roundId } = useParams();
  const navigate = useNavigate();
  const [round, setRound] = useState(null);

  useEffect(() => {
    getRound(roundId).then((r) => {
      if (r) setRound(r);
    });
  }, [roundId]);

  if (!round) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  const course = getCourse(round.courseId);
  const stats = calculateStats(round);
  const date = new Date(round.date).toLocaleDateString('en-AU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Score distribution
  const distribution = { eagle: 0, birdie: 0, par: 0, bogey: 0, double: 0, worse: 0 };
  round.holes.forEach((h) => {
    if (!h.score) return;
    const diff = h.score - h.par;
    if (diff <= -2) distribution.eagle++;
    else if (diff === -1) distribution.birdie++;
    else if (diff === 0) distribution.par++;
    else if (diff === 1) distribution.bogey++;
    else if (diff === 2) distribution.double++;
    else distribution.worse++;
  });

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-b from-emerald-900 to-slate-950 px-4 pt-12 pb-8 text-center">
        <p className="text-emerald-300 text-xs mb-1">{date}</p>
        <h1 className="text-xl font-bold text-white">{round.courseName}</h1>

        <div className="mt-6">
          <div className="text-6xl font-bold text-white">{stats.totalScore}</div>
          <div className={`text-lg font-semibold mt-1 ${stats.scoreToPar > 0 ? 'text-red-400' : stats.scoreToPar < 0 ? 'text-green-400' : 'text-slate-300'}`}>
            {stats.scoreToPar > 0 ? '+' : ''}{stats.scoreToPar} ({stats.holesPlayed} holes)
          </div>
        </div>
      </div>

      <div className="px-4 space-y-6">
        {/* Key stats */}
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Putts" value={stats.totalPutts} sub={`${stats.puttsPerHole}/hole`} />
          <StatBox label="Fairways" value={`${stats.fairwaysHit}/${stats.fairwaysPossible}`} sub={`${stats.fairwayPct}%`} />
          <StatBox label="GIR" value={`${stats.greensHit}/${stats.greensPossible}`} sub={`${stats.girPct}%`} />
          <StatBox label="Penalties" value={stats.penalties} sub="" />
        </div>

        {/* Score distribution */}
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Score Distribution
          </h2>
          <div className="flex gap-2">
            {[
              { key: 'eagle', label: 'Eagle', color: 'bg-amber-500' },
              { key: 'birdie', label: 'Birdie', color: 'bg-green-500' },
              { key: 'par', label: 'Par', color: 'bg-slate-600' },
              { key: 'bogey', label: 'Bogey', color: 'bg-red-500' },
              { key: 'double', label: 'Dbl+', color: 'bg-red-700' },
            ].map((d) => (
              <div key={d.key} className="flex-1 text-center">
                <div className={`${d.color} rounded-lg py-3 text-white font-bold text-lg`}>
                  {distribution[d.key] + (d.key === 'double' ? distribution.worse : 0)}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">{d.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scorecard */}
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Scorecard
          </h2>
          {course && <ScoreCard course={course} holes={round.holes} />}
        </div>

        {/* Hole by hole detail */}
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Hole Details
          </h2>
          <div className="space-y-1.5">
            {round.holes.map((hole) => (
              <div key={hole.number} className="bg-slate-800/60 rounded-lg px-3 py-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-slate-500 text-xs w-5">#{hole.number}</span>
                  <span className="text-slate-400 text-xs">P{hole.par}</span>
                  <span className="text-slate-600 text-xs">{hole.distance}m</span>
                </div>
                <div className="flex items-center gap-3">
                  {hole.fairwayHit !== null && hole.par >= 4 && (
                    <span className={`text-[10px] ${hole.fairwayHit ? 'text-green-400' : 'text-red-400'}`}>
                      {hole.fairwayHit ? 'FIR' : 'Miss'}
                    </span>
                  )}
                  {hole.gir !== null && (
                    <span className={`text-[10px] ${hole.gir ? 'text-green-400' : 'text-red-400'}`}>
                      {hole.gir ? 'GIR' : ''}
                    </span>
                  )}
                  {hole.putts !== null && (
                    <span className="text-slate-500 text-xs">{hole.putts}P</span>
                  )}
                  {hole.score ? (
                    <span className={`inline-block w-8 text-center py-0.5 rounded text-xs font-bold ${getScoreColor(hole.score, hole.par)}`}>
                      {hole.score}
                    </span>
                  ) : (
                    <span className="text-slate-600 text-xs w-8 text-center">-</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={() => navigate('/rounds')}
            className="flex-1 bg-slate-800 text-white rounded-xl py-3 text-sm font-medium"
          >
            All Rounds
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-emerald-600 text-white rounded-xl py-3 text-sm font-bold"
          >
            New Round
          </button>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, sub }) {
  return (
    <div className="bg-slate-800/60 rounded-xl p-4 text-center">
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
}
