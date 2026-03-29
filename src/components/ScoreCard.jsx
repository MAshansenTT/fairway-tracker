import { getScoreColor } from '../utils/scoring';

export default function ScoreCard({ course, holes, currentHole, onHoleSelect }) {
  const front9 = course.holes.slice(0, 9);
  const back9 = course.holes.slice(9, 18);

  const frontScore = front9.reduce((s, h) => s + (holes[h.number - 1]?.score || 0), 0);
  const backScore = back9.reduce((s, h) => s + (holes[h.number - 1]?.score || 0), 0);
  const frontPar = front9.reduce((s, h) => s + h.par, 0);
  const backPar = back9.reduce((s, h) => s + h.par, 0);

  return (
    <div className="overflow-x-auto">
      <NineHoles
        label="OUT"
        courseHoles={front9}
        holes={holes}
        totalScore={frontScore}
        totalPar={frontPar}
        currentHole={currentHole}
        onHoleSelect={onHoleSelect}
      />
      <NineHoles
        label="IN"
        courseHoles={back9}
        holes={holes}
        totalScore={backScore}
        totalPar={backPar}
        currentHole={currentHole}
        onHoleSelect={onHoleSelect}
      />
      <div className="flex justify-center gap-4 mt-3 text-sm">
        <span className="text-slate-400">Total: <strong className="text-white">{frontScore + backScore || '-'}</strong></span>
        <span className="text-slate-400">Par: <strong className="text-white">{frontPar + backPar}</strong></span>
        {(frontScore + backScore) > 0 && (
          <span className={frontScore + backScore - frontPar - backPar > 0 ? 'text-red-400' : frontScore + backScore - frontPar - backPar < 0 ? 'text-green-400' : 'text-slate-300'}>
            {frontScore + backScore - frontPar - backPar > 0 ? '+' : ''}{frontScore + backScore - frontPar - backPar}
          </span>
        )}
      </div>
    </div>
  );
}

function NineHoles({ label, courseHoles, holes, totalScore, totalPar, currentHole, onHoleSelect }) {
  return (
    <div className="mb-3">
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${courseHoles.length + 1}, 1fr)` }}>
        {/* Hole numbers */}
        {courseHoles.map((h) => (
          <div key={`num-${h.number}`} className="text-[10px] text-slate-500 text-center font-medium">
            {h.number}
          </div>
        ))}
        <div className="text-[10px] text-slate-400 text-center font-bold">{label}</div>

        {/* Par row */}
        {courseHoles.map((h) => (
          <div key={`par-${h.number}`} className="text-[10px] text-slate-500 text-center">
            {h.par}
          </div>
        ))}
        <div className="text-[10px] text-slate-400 text-center font-bold">{totalPar}</div>

        {/* Score row */}
        {courseHoles.map((h) => {
          const holeData = holes[h.number - 1];
          const score = holeData?.score;
          const isActive = currentHole === h.number;
          return (
            <button
              key={`score-${h.number}`}
              onClick={() => onHoleSelect?.(h.number)}
              className={`score-cell rounded text-xs font-bold h-7 flex items-center justify-center ${
                getScoreColor(score, h.par)
              } ${isActive ? 'ring-2 ring-emerald-400' : ''}`}
            >
              {score || '-'}
            </button>
          );
        })}
        <div className="rounded text-xs font-bold h-7 flex items-center justify-center bg-slate-600 text-white">
          {totalScore || '-'}
        </div>
      </div>
    </div>
  );
}
