export function advanceRunners(bases, hitBases) {
  const next=[false,false,false];let runs=0;
  for(let i=2;i>=0;i--) if(bases[i]) {let destination=i+hitBases;if(destination>=3)runs++;else next[destination]=true;}
  if(hitBases>=4) runs++;
  else next[hitBases-1]=true;
  return {bases:next,runs};
}
export function scorePitch({balls,strikes},result) {
  if(result==='ball')return balls===3?{walk:true,balls:0,strikes:0}:{balls:balls+1,strikes};
  if(result==='strike')return strikes===2?{strikeout:true,balls:0,strikes:0}:{balls,strikes:strikes+1};
  if(result==='foul')return {balls,strikes:Math.min(2,strikes+1)};
  return {balls,strikes};
}
export function walkRunners(bases){let b=[...bases],runs=0;if(b[0]){if(b[1]){if(b[2])runs++;b[2]=true;}b[1]=true;}b[0]=true;return {bases:b,runs};}
export function inningAfterThirdOut(inning,half){return half==='top'?{inning,half:'bottom'}:{inning:inning+1,half:'top'};}

// score is [home, away]. Evaluate only after runs or at an inning boundary.
export function gameHasEnded({inning,half,score,scheduled=3,halfComplete=false}) {
  if(inning<scheduled)return false;
  if(half==='top')return halfComplete&&score[0]>score[1];
  return score[0]>score[1]||(halfComplete&&score[0]!==score[1]);
}
