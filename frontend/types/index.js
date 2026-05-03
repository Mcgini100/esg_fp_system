// Bank type definition
export const BankShape = {
  _id: String,
  name: String,
  esg: Number,
  roa: Number,
  roe: Number,
  npl: Number,
  status: String,
  scores: Array,
  assets: Number,
  createdAt: Date,
  updatedAt: Date,
};

// Alert type definition
export const AlertShape = {
  _id: String,
  type: String,
  title: String,
  description: String,
  bank: String,
  resolved: Boolean,
  createdAt: Date,
  updatedAt: Date,
};

// Simulation parameters
export const SimulationParams = {
  env: Number,
  soc: Number,
  gov: Number,
  assets: Number,
  gain: Number,
  beta: Number,
};

// Simulation result
export const SimulationResult = {
  contribution: String,
  profit: String,
  coefficients: {
    env: Number,
    soc: Number,
    gov: Number,
  },
};