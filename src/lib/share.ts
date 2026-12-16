import type { GameSession } from '../types/game';
import { getCategoryMeta } from '../data/categories';

export function buildSpoilerFreeShareText(session: GameSession, publicUrl?: string): string {
  const totalRounds = session.rounds.length;
  const correctCount = session.rounds.filter((r) => r.outcome === 'correct').length;
  const accuracy = totalRounds > 0 ? Math.round((correctCount / totalRounds) * 100) : 0;
  const firstClueSolves = session.rounds.filter(
    (r) => r.outcome === 'correct' && r.cluesRevealed === 1,
  ).length;

  const modeLabel =
    session.mode === 'daily'
      ? `Daily Challenge (${session.dailyDateKey ?? ''})`
      : session.mode === 'speed'
        ? 'Speed Heist'
        : session.mode === 'survival'
          ? 'Survival Heist'
          : `Practice (${getCategoryMeta(session.category).name})`;

  const clueGrid = session.rounds
    .map((r) => {
      if (r.outcome !== 'correct') return '⬛';
      if (r.cluesRevealed === 1) return '🟨';
      if (r.cluesRevealed === 2) return '🟩';
      if (r.cluesRevealed === 3) return '🟦';
      return '🟪';
    })
    .join('');

  const lines = [
    `CLUE HEIST — ${modeLabel}`,
    `Score: ${session.totalScore}/${session.mode === 'survival' ? totalRounds * 100 : session.maxPossibleScore}`,
    `Accuracy: ${accuracy}% (${correctCount}/${totalRounds})`,
    `First-clue solves: ${firstClueSolves}/${totalRounds}`,
    clueGrid,
    'Can you beat my score?',
  ];

  const url = publicUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  if (url) {
    lines.push(url);
  }

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function downloadResultCardPng(session: GameSession): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Background
    ctx.fillStyle = '#111425';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Card frame
    ctx.fillStyle = '#191D30';
    ctx.strokeStyle = '#34394F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(48, 48, 984, 544, 28);
    ctx.fill();
    ctx.stroke();

    // Title
    ctx.fillStyle = '#FFD54A';
    ctx.font = 'bold 44px system-ui, -apple-system, sans-serif';
    ctx.fillText('CLUE HEIST', 96, 130);

    ctx.fillStyle = '#A1A6BB';
    ctx.font = '24px system-ui, -apple-system, sans-serif';
    ctx.fillText('Know More. Risk More. Win More.', 96, 172);

    const totalRounds = session.rounds.length;
    const correctCount = session.rounds.filter((r) => r.outcome === 'correct').length;
    const accuracy = totalRounds > 0 ? Math.round((correctCount / totalRounds) * 100) : 0;
    const firstClue = session.rounds.filter(
      (r) => r.outcome === 'correct' && r.cluesRevealed === 1,
    ).length;

    // Big Score
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 96px ui-monospace, monospace';
    ctx.fillText(`${session.totalScore}`, 96, 315);

    ctx.fillStyle = '#A1A6BB';
    ctx.font = '32px ui-monospace, monospace';
    const maxScore = session.mode === 'survival' ? totalRounds * 100 : session.maxPossibleScore;
    ctx.fillText(`/ ${maxScore} PTS`, 96, 365);

    // Stats boxes
    const stats = [
      { label: 'ACCURACY', value: `${accuracy}%` },
      { label: 'FIRST-CLUE SOLVES', value: `${firstClue}/${totalRounds}` },
      { label: 'BEST STREAK', value: `${session.bestStreakInSession}` },
    ];
    stats.forEach((st, idx) => {
      const x = 96 + idx * 300;
      ctx.fillStyle = '#22263B';
      ctx.beginPath();
      ctx.roundRect(x, 425, 270, 115, 16);
      ctx.fill();

      ctx.fillStyle = '#A1A6BB';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillText(st.label, x + 24, 465);

      ctx.fillStyle = '#FFD54A';
      ctx.font = 'bold 38px ui-monospace, monospace';
      ctx.fillText(st.value, x + 24, 515);
    });

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `clue-heist-${session.mode}-${session.dailyDateKey ?? 'result'}.png`;
    link.href = dataUrl;
    link.click();
    return true;
  } catch {
    return false;
  }
}
