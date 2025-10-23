// SRS SM2 simplificado
export const GRADE = { AGAIN:0, HARD:1, GOOD:2 };

export function schedule(card, grade){
  const ts = Date.now();
  let ease = card.ease ?? 2.5;
  let interval = card.interval ?? 0;
  let reps = card.reps ?? 0;
  let lapses = card.lapses ?? 0;

  if(grade===GRADE.AGAIN){
    lapses += 1;
    reps = Math.max(0, reps-1);
    interval = 0;
    ease = Math.max(1.3, ease - 0.2);
  }else{
    reps += 1;
    if(interval===0) interval = 1;
    else if(interval===1) interval = 6;
    else interval = Math.round(interval * ease);
    if(grade===GRADE.HARD) ease = Math.max(1.3, ease - 0.05);
    if(grade===GRADE.GOOD) ease = ease + 0.01;
  }
  const nextReview = ts + interval*24*60*60*1000;
  return { ...card, ease, interval, reps, lapses, nextReview, updatedAt: ts };
}
