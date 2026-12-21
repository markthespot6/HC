export function segmentCost(len, h, b, scenario, profile) {
  
  const time = len / profile.speed;
  
  const s = scaleExposure(h, b, scenario);            // scale by earthquake strength
  
  if (s.h >= scenario.blockH) return { cost: Infinity, blocked: true, ... };
  
  const bEff = Math.min(scenario.bCap, s.b * profile.bMul);
  
  const penalty = 1 + scenario.lambda * profile.lambdaMul * Math.pow(s.h, scenario.p);
 
  return { cost: (time * penalty) / (1 - bEff), ... };
}
