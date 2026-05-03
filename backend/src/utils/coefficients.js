const COEFFICIENTS = {
  env: 0.054,
  soc: 0.101,
  gov: 0.051,
};

const INDICATORS = [
  { id: "E1", name: "Carbon policy", category: "Environmental" },
  { id: "E2", name: "Env reporting", category: "Environmental" },
  { id: "E3", name: "Green finance", category: "Environmental" },
  { id: "E4", name: "Digital banking", category: "Environmental" },
  { id: "S1", name: "CSR spend", category: "Social" },
  { id: "S2", name: "Fin inclusion", category: "Social" },
  { id: "S3", name: "Employee welfare", category: "Social" },
  { id: "S4", name: "Gender diversity", category: "Social" },
  { id: "G1", name: "Board independence", category: "Governance" },
  { id: "G2", name: "ESG reporting", category: "Governance" },
  { id: "G3", name: "Audit committee", category: "Governance" },
  { id: "G4", name: "Anti-corruption", category: "Governance" },
];

const TREND_DATA = [
  { year: '2018', env: 3.1, soc: 3.9, gov: 3.3, roa: 2.15 },
  { year: '2019', env: 3.3, soc: 4.0, gov: 3.5, roa: 1.95 },
  { year: '2020', env: 3.5, soc: 4.0, gov: 3.6, roa: 1.53 },
  { year: '2021', env: 4.0, soc: 4.0, gov: 3.8, roa: 1.82 },
  { year: '2022', env: 4.0, soc: 4.0, gov: 4.0, roa: 1.95 },
  { year: '2023', env: 4.0, soc: 4.0, gov: 4.0, roa: 2.01 },
  { year: '2024', env: 4.0, soc: 4.0, gov: 4.0, roa: 2.06 },
];

module.exports = { COEFFICIENTS, INDICATORS, TREND_DATA };