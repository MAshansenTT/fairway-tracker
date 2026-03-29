import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllRounds, deleteRound } from '../utils/db';
import { getScoreColor } from '../utils/scoring';

export default function Rounds() {
  const [rounds, setRounds] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getAllRounds().then((r) => {
      setRounds(r);
      setLoading(false);
    });
  }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (confirm('Delete this round?')) {
      await deleteRound(id);
      setRounds((r) => r.filter((round) => round.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <div className="px-4 pt-12 pb-4">
        <h1 className="text-2xl font-bold text-white">Round History</h1>
        <p className="text-slate-400 text-sm mt-1">{rounds.length} rounds played</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : rounds.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500 text-sm mb-4">No rounds yet</p>
          <button
            onClick={() => navigate('/')}
            className="bg-emerald-600 text-white rounded-xl px-6 py-3 text-sm font-medium"
          >
            Play a Round
          </button>
        </div>
      ) : (
        <div className="px-4 space-y-2">
          {rounds.map((round) => {
            const playedHoles = round.holes.filter((h) => h.score);
            const totalScore = playedHoles.reduce((s, h) => s + h.score, 0);
            const totalPar = playedHoles.reduce((s, h) => s + h.par, 0);
            const holesPlayed = playedHoles.length;
            const diff = totalScore - totalPar;
            const date = new Date(round.date).toLocaleDateString('en-AU', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <button
                key={round.id}
                onClick={() => navigate(`/summary/${round.id}`)}
                className="w-full bg-slate-800/80 border border-slate-700/50 rounded-xl p-4 text-left active:scale-[0.98] transition-transform"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-white font-semibold text-sm">{round.courseName}</div>
                    <div className="text-slate-500 text-xs mt-0.5">{date}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {totalScore > 0 && (
                      <>
                        <span className="text-white font-bold text-lg">{totalScore}</span>
                        <span className={`text-sm font-medium ${diff > 0 ? 'text-red-400' : diff < 0 ? 'text-green-400' : 'text-slate-400'}`}>
                          {diff > 0 ? '+' : ''}{diff}
                        </span>
                      </>
                    )}
                    <button
                      onClick={(e) => handleDelete(e, round.id)}
                      className="text-slate-600 hover:text-red-400 text-xs ml-2 p-1"
                    >
                      &times;
                    </button>
                  </div>
                </div>
                <div className="flex gap-3 mt-2 text-[10px] text-slate-500">
                  <span>{holesPlayed} holes</span>
                  <span>{round.tee} tees</span>
                  {round.holes.reduce((s, h) => s + (h.putts || 0), 0) > 0 && (
                    <span>{round.holes.reduce((s, h) => s + (h.putts || 0), 0)} putts</span>
                  )}
                </div>

                {/* Mini scorecard */}
                <div className="flex gap-0.5 mt-2">
                  {round.holes.map((h) => (
                    <div
                      key={h.number}
                      className={`w-2 h-2 rounded-full ${h.score ? getScoreColor(h.score, h.par).split(' ')[0] : 'bg-slate-700'}`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
