import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourse } from '../data/courses';

export default function RoundSetup() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const course = getCourse(courseId);

  const [tee, setTee] = useState('white');
  const [mode, setMode] = useState('quick'); // 'quick' | 'detailed'
  const [players, setPlayers] = useState([{ name: 'Me', isMe: true }]);
  const [newPlayer, setNewPlayer] = useState('');

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        Course not found
      </div>
    );
  }

  const teeOptions = Object.keys(course.holes[0]?.tees || {});
  const totalYardage = course.holes.reduce((s, h) => s + (h.tees[tee] || 0), 0);

  const addPlayer = () => {
    if (newPlayer.trim()) {
      setPlayers([...players, { name: newPlayer.trim(), isMe: false }]);
      setNewPlayer('');
    }
  };

  const removePlayer = (index) => {
    if (!players[index].isMe) {
      setPlayers(players.filter((_, i) => i !== index));
    }
  };

  const startRound = () => {
    const roundId = `round-${Date.now()}`;
    const round = {
      id: roundId,
      courseId: course.id,
      courseName: course.name,
      date: new Date().toISOString(),
      tee,
      mode,
      players: players.map((p) => p.name),
      holes: course.holes.map((h) => ({
        number: h.number,
        par: h.par,
        distance: h.tees[tee] || 0,
        score: null,
        putts: null,
        fairwayHit: null,
        gir: null,
        penalties: 0,
        shots: [],
      })),
      status: 'in_progress',
      courseRating: course.rating,
      slopeRating: course.slope,
    };

    sessionStorage.setItem('activeRound', JSON.stringify(round));
    navigate(`/play/${roundId}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <div className="bg-gradient-to-b from-emerald-900 to-slate-950 px-4 pt-12 pb-6">
        <button onClick={() => navigate('/')} className="text-emerald-300 text-sm mb-3 block">
          &larr; Back
        </button>
        <h1 className="text-xl font-bold text-white">{course.name}</h1>
        <p className="text-emerald-300 text-xs mt-1">{course.location}</p>
      </div>

      <div className="px-4 space-y-6">
        {/* Scoring mode */}
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Scoring Mode
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setMode('quick')}
              className={`rounded-xl p-4 text-left transition-all border ${
                mode === 'quick'
                  ? 'bg-emerald-900/40 border-emerald-500 ring-1 ring-emerald-500'
                  : 'bg-slate-800/60 border-slate-700/50'
              }`}
            >
              <div className="text-white font-semibold text-sm">Quick Score</div>
              <div className="text-slate-400 text-[11px] mt-1">
                Enter score, putts &amp; fairways after each hole
              </div>
            </button>
            <button
              onClick={() => setMode('detailed')}
              className={`rounded-xl p-4 text-left transition-all border ${
                mode === 'detailed'
                  ? 'bg-emerald-900/40 border-emerald-500 ring-1 ring-emerald-500'
                  : 'bg-slate-800/60 border-slate-700/50'
              }`}
            >
              <div className="text-white font-semibold text-sm">Shot Tracker</div>
              <div className="text-slate-400 text-[11px] mt-1">
                GPS track every shot with club selection
              </div>
            </button>
          </div>
        </div>

        {/* Tee selection */}
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Select Tees
          </h2>
          <div className="flex gap-2">
            {teeOptions.map((t) => {
              const colors = {
                blue: 'bg-blue-600',
                white: 'bg-white text-slate-900',
                red: 'bg-red-600',
                black: 'bg-slate-900 border border-slate-600',
                gold: 'bg-yellow-500 text-slate-900',
              };
              return (
                <button
                  key={t}
                  onClick={() => setTee(t)}
                  className={`px-5 py-3 rounded-xl text-sm font-medium capitalize transition-all ${
                    colors[t] || 'bg-slate-700'
                  } ${tee === t ? 'ring-2 ring-emerald-400 scale-105' : 'opacity-60'}`}
                >
                  {t}
                </button>
              );
            })}
          </div>
          <p className="text-slate-500 text-xs mt-2">Total: {totalYardage}m</p>
        </div>

        {/* Players */}
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Players
          </h2>
          <div className="space-y-2 mb-3">
            {players.map((p, i) => (
              <div key={i} className="flex items-center justify-between bg-slate-800 rounded-xl px-4 py-3">
                <span className="text-white text-sm">{p.name}</span>
                {!p.isMe && (
                  <button onClick={() => removePlayer(i)} className="text-slate-500 text-xs">
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add player..."
              value={newPlayer}
              onChange={(e) => setNewPlayer(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              onClick={addPlayer}
              className="bg-slate-700 text-white rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              Add
            </button>
          </div>
        </div>

        {/* Start button */}
        <button
          onClick={startRound}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-4 font-bold text-lg active:scale-[0.98] transition-transform mt-8"
        >
          Start Round
        </button>
      </div>
    </div>
  );
}
