export function getScoreLabel(score, par) {
  const diff = score - par;
  if (diff <= -2) return 'Eagle';
  if (diff === -1) return 'Birdie';
  if (diff === 0) return 'Par';
  if (diff === 1) return 'Bogey';
  if (diff === 2) return 'Double';
  return `+${diff}`;
}

export function getScoreColor(score, par) {
  if (!score) return 'bg-slate-700 text-slate-400';
  const diff = score - par;
  if (diff <= -2) return 'bg-amber-500 text-white';
  if (diff === -1) return 'bg-green-500 text-white';
  if (diff === 0) return 'bg-slate-600 text-white';
  if (diff === 1) return 'bg-red-500 text-white';
  if (diff === 2) return 'bg-red-700 text-white';
  return 'bg-red-900 text-white';
}

export function getScoreTextColor(score, par) {
  if (!score) return 'text-slate-500';
  const diff = score - par;
  if (diff <= -2) return 'text-amber-400';
  if (diff === -1) return 'text-green-400';
  if (diff === 0) return 'text-slate-300';
  if (diff === 1) return 'text-red-400';
  return 'text-red-500';
}

export function calculateStats(round) {
  const holes = round.holes || [];
  let totalScore = 0, totalPar = 0, totalPutts = 0;
  let fairwaysHit = 0, fairwaysPossible = 0;
  let greensHit = 0, greensPossible = 0;
  let penalties = 0;
  let holesPlayed = 0;

  holes.forEach((hole) => {
    if (!hole.score) return;
    holesPlayed++;
    totalScore += hole.score;
    totalPar += hole.par;
    totalPutts += hole.putts || 0;
    penalties += hole.penalties || 0;

    if (hole.par >= 4) {
      fairwaysPossible++;
      if (hole.fairwayHit) fairwaysHit++;
    }

    greensPossible++;
    if (hole.gir) greensHit++;
  });

  return {
    totalScore,
    totalPar,
    scoreToPar: totalScore - totalPar,
    totalPutts,
    fairwaysHit,
    fairwaysPossible,
    fairwayPct: fairwaysPossible ? Math.round((fairwaysHit / fairwaysPossible) * 100) : 0,
    greensHit,
    greensPossible,
    girPct: greensPossible ? Math.round((greensHit / greensPossible) * 100) : 0,
    penalties,
    holesPlayed,
    puttsPerHole: holesPlayed ? (totalPutts / holesPlayed).toFixed(1) : '0.0',
  };
}

export function calculateHandicapDifferential(adjustedGrossScore, courseRating, slopeRating) {
  return ((adjustedGrossScore - courseRating) * 113) / slopeRating;
}
