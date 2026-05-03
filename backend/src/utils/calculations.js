const { COEFFICIENTS } = require('./coefficients');

const calculateESGContribution = (env, soc, gov) => {
  return (COEFFICIENTS.env * env + COEFFICIENTS.soc * soc + COEFFICIENTS.gov * gov).toFixed(3);
};

const calculateProfitAttribution = (beta, gain, assets) => {
  return ((beta * gain) / 100 * assets).toFixed(2);
};

const calculateBankMetrics = (bank) => {
  const env = bank.scores.slice(0, 4).reduce((a, b) => a + b, 0);
  const soc = bank.scores.slice(4, 8).reduce((a, b) => a + b, 0);
  const gov = bank.scores.slice(8, 12).reduce((a, b) => a + b, 0);
  
  const esgRoa = (COEFFICIENTS.env * env + COEFFICIENTS.soc * soc + COEFFICIENTS.gov * gov).toFixed(3);
  const profit = (esgRoa / 100 * bank.assets).toFixed(1);
  
  return { env, soc, gov, esgRoa, profit };
};

const calculateRiskScore = (bank) => {
  let score = 0;
  if (bank.npl > 8) score += 40;
  else if (bank.npl > 5) score += 20;
  else if (bank.npl > 3) score += 10;
  
  if (bank.esg < 10) score += 30;
  else if (bank.esg < 11) score += 15;
  
  if (bank.roa < 1.5) score += 30;
  else if (bank.roa < 2) score += 15;
  
  return score;
};

module.exports = {
  calculateESGContribution,
  calculateProfitAttribution,
  calculateBankMetrics,
  calculateRiskScore,
};