import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import HoleMap from '../components/HoleMap';
import ShotTracker from '../components/ShotTracker';
import QuickScore from '../components/QuickScore';
import ScoreCard from '../components/ScoreCard';
import { useGPS } from '../hooks/useGPS';
import { getCourse } from '../data/courses';
import { saveRound } from '../utils/db';
import { getScoreColor, getScoreLabel } from '../utils/scoring';

export default function LiveRound() {
  const { roundId } = useParams();
  const navigate = useNavigate();
  const [round, setRound] = useState(null);
  const [currentHole, setCurrentHole] = useState(1);
  const [view, setView] = useState('map'); // 'map' | 'scorecard'
  const [showFinish, setShowFinish] = useState(false);

  const isQuickMode = round?.mode === 'quick';
  const { position, accuracy } = useGPS(!isQuickMode);

  useEffect(() => {
    const stored = sessionStorage.getItem('activeRound');
    if (stored) {
      setRound(JSON.parse(stored));
    }
  }, [roundId]);

  const course = round ? getCourse(round.courseId) : null;
  const holeData = round?.holes?.[currentHole - 1];
  const courseHole = course?.holes?.[currentHole - 1];

  const updateRound = useCallback(
    (updater) => {
      setRound((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        sessionStorage.setItem('activeRound', JSON.stringify(next));
        return next;
      });
    },
    []
  );

  // --- Detailed mode handlers ---
  const recordShot = useCallback(
    ({ club, lie, penalty }) => {
      updateRound((prev) => {
        const holes = [...prev.holes];
        const hole = { ...holes[currentHole - 1] };
        const shots = [...(hole.shots || [])];

        shots.push({
          number: shots.length + 1,
          club,
          lie,
          penalty: !!penalty,
          position: position ? [...position] : null,
          timestamp: new Date().toISOString(),
        });

        hole.shots = shots;
        if (penalty) hole.penalties = (hole.penalties || 0) + 1;

        if (shots.length === 2 && hole.par >= 4 && lie === 'fairway') {
          hole.fairwayHit = true;
        } else if (shots.length === 2 && hole.par >= 4 && lie !== 'fairway' && !penalty) {
          hole.fairwayHit = false;
        }

        holes[currentHole - 1] = hole;
        return { ...prev, holes };
      });
    },
    [currentHole, position, updateRound]
  );

  const recordPutt = useCallback(
    (putts) => {
      updateRound((prev) => {
        const holes = [...prev.holes];
        const hole = { ...holes[currentHole - 1] };
        const nonPuttShots = (hole.shots || []).filter((s) => !s.penalty).length;
        hole.putts = putts;
        hole.score = nonPuttShots + putts + (hole.penalties || 0);
        const shotsToGreen = nonPuttShots;
        hole.gir = shotsToGreen <= hole.par - 2;
        holes[currentHole - 1] = hole;
        return { ...prev, holes };
      });

      if (currentHole < 18) {
        setTimeout(() => setCurrentHole((h) => h + 1), 800);
      }
    },
    [currentHole, updateRound]
  );

  // --- Quick mode handler ---
  const recordQuickScore = useCallback(
    ({ score, putts, fairwayHit, gir }) => {
      updateRound((prev) => {
        const holes = [...prev.holes];
        const hole = { ...holes[currentHole - 1] };
        hole.score = score;
        hole.putts = putts;
        hole.fairwayHit = fairwayHit;
        hole.gir = gir;
        holes[currentHole - 1] = hole;
        return { ...prev, holes };
      });

      if (currentHole < 18) {
        setTimeout(() => setCurrentHole((h) => h + 1), 600);
      }
    },
    [currentHole, updateRound]
  );

  const finishRound = async () => {
    const finalRound = { ...round, status: 'completed', completedAt: new Date().toISOString() };
    await saveRound(finalRound);
    sessionStorage.removeItem('activeRound');
    navigate(`/summary/${round.id}`);
  };

  if (!round || !course) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <p>Loading round...</p>
      </div>
    );
  }

  const playedHoles = round.holes.filter((h) => h.score);
  const totalScore = playedHoles.reduce((s, h) => s + h.score, 0);
  const totalPar = playedHoles.reduce((s, h) => s + h.par, 0);
  const holesCompleted = playedHoles.length;

  return (
    <div className="h-screen flex flex-col bg-slate-950">
      {/* Top bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-slate-900 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-emerald-400 font-bold text-sm">H{currentHole}</span>
          <span className="text-slate-500 text-xs">Par {courseHole?.par}</span>
          <span className="text-slate-600 text-xs">{holeData?.distance}m</span>
        </div>
        <div className="flex items-center gap-3">
          {totalScore > 0 && (
            <span className={`text-sm font-bold ${totalScore - totalPar > 0 ? 'text-red-400' : totalScore - totalPar < 0 ? 'text-green-400' : 'text-slate-300'}`}>
              {totalScore - totalPar > 0 ? '+' : ''}{totalScore - totalPar} ({holesCompleted})
            </span>
          )}
          {!isQuickMode && accuracy && (
            <span className="text-[10px] text-slate-600">GPS {accuracy}m</span>
          )}
        </div>
      </div>

      {/* Hole navigation */}
      <div className="flex items-center shrink-0 bg-slate-900/50 overflow-x-auto">
        {course.holes.map((h) => {
          const hd = round.holes[h.number - 1];
          return (
            <button
              key={h.number}
              onClick={() => setCurrentHole(h.number)}
              className={`flex-shrink-0 w-10 h-10 flex items-center justify-center text-xs font-bold transition-colors ${
                currentHole === h.number
                  ? 'bg-emerald-600 text-white'
                  : hd?.score
                  ? getScoreColor(hd.score, h.par)
                  : 'text-slate-500 hover:bg-slate-800'
              }`}
            >
              {hd?.score || h.number}
            </button>
          );
        })}
      </div>

      {/* View toggle */}
      <div className="flex shrink-0 bg-slate-900/30">
        <button
          onClick={() => setView('map')}
          className={`flex-1 py-2 text-xs font-medium ${view === 'map' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-500'}`}
        >
          {isQuickMode ? 'Hole' : 'Map'}
        </button>
        <button
          onClick={() => setView('scorecard')}
          className={`flex-1 py-2 text-xs font-medium ${view === 'scorecard' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-500'}`}
        >
          Scorecard
        </button>
      </div>

      {/* Main content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {view === 'map' ? (
          isQuickMode ? (
            <div className="h-full flex flex-col items-center justify-center p-6 text-center">
              <div className="text-7xl font-bold text-white mb-2">
                {holeData?.score || '-'}
              </div>
              {holeData?.score ? (
                <div className={`text-lg font-semibold ${getScoreColor(holeData.score, courseHole.par)} px-4 py-1 rounded-full`}>
                  {getScoreLabel(holeData.score, courseHole.par)}
                </div>
              ) : (
                <div className="text-slate-500 text-sm">Enter your score below</div>
              )}
              <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-slate-500 text-[10px] uppercase">Par</div>
                  <div className="text-white text-2xl font-bold">{courseHole?.par}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-[10px] uppercase">Distance</div>
                  <div className="text-white text-2xl font-bold">{holeData?.distance}m</div>
                </div>
                <div>
                  <div className="text-slate-500 text-[10px] uppercase">Index</div>
                  <div className="text-white text-2xl font-bold">{courseHole?.index}</div>
                </div>
              </div>
              {/* Quick stats summary */}
              {holesCompleted > 0 && (
                <div className="mt-8 bg-slate-800/60 rounded-xl px-6 py-3 inline-flex gap-6">
                  <div className="text-center">
                    <div className="text-white font-bold">{totalScore}</div>
                    <div className="text-slate-500 text-[10px]">Score</div>
                  </div>
                  <div className="text-center">
                    <div className={`font-bold ${totalScore - totalPar > 0 ? 'text-red-400' : totalScore - totalPar < 0 ? 'text-green-400' : 'text-slate-300'}`}>
                      {totalScore - totalPar > 0 ? '+' : ''}{totalScore - totalPar}
                    </div>
                    <div className="text-slate-500 text-[10px]">To Par</div>
                  </div>
                  <div className="text-center">
                    <div className="text-white font-bold">{playedHoles.reduce((s, h) => s + (h.putts || 0), 0)}</div>
                    <div className="text-slate-500 text-[10px]">Putts</div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <HoleMap
              hole={courseHole}
              shots={holeData?.shots || []}
              playerPosition={position}
            />
          )
        ) : (
          <div className="p-3 overflow-y-auto h-full">
            <ScoreCard
              course={course}
              holes={round.holes}
              currentHole={currentHole}
              onHoleSelect={setCurrentHole}
            />
          </div>
        )}
      </div>

      {/* Score display for current hole (detailed mode) */}
      {!isQuickMode && holeData?.score && (
        <div className="shrink-0 text-center py-2 bg-slate-900/80">
          <span className={`inline-block px-4 py-1 rounded-full text-sm font-bold ${getScoreColor(holeData.score, courseHole.par)}`}>
            {holeData.score} - {getScoreLabel(holeData.score, courseHole.par)}
          </span>
        </div>
      )}

      {/* Input area */}
      <div className="shrink-0 p-3 bg-slate-900 border-t border-slate-800">
        {isQuickMode ? (
          <QuickScore
            par={courseHole?.par}
            holeNumber={currentHole}
            existingScore={holeData}
            onSave={recordQuickScore}
          />
        ) : (
          <ShotTracker
            onRecordShot={recordShot}
            onRecordPutt={recordPutt}
            shotCount={holeData?.shots?.length || 0}
          />
        )}

        <button
          onClick={() => setShowFinish(true)}
          className="w-full mt-3 bg-slate-800 text-slate-400 rounded-xl py-2 text-xs"
        >
          Finish Round
        </button>
      </div>

      {/* Finish confirmation */}
      {showFinish && (
        <div className="fixed inset-0 bg-black/70 z-[2000] flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold text-white mb-2">Finish Round?</h3>
            <p className="text-slate-400 text-sm mb-1">
              {holesCompleted} of 18 holes completed
            </p>
            {totalScore > 0 && (
              <p className="text-slate-400 text-sm mb-4">
                Score: {totalScore} ({totalScore - totalPar > 0 ? '+' : ''}{totalScore - totalPar})
              </p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowFinish(false)}
                className="flex-1 bg-slate-700 text-white rounded-xl py-3 text-sm font-medium"
              >
                Continue
              </button>
              <button
                onClick={finishRound}
                className="flex-1 bg-emerald-600 text-white rounded-xl py-3 text-sm font-bold"
              >
                Finish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
