const Bank = require('../models/Bank');

// Risk explanations and mitigation strategies database
const riskExplanations = {
  npl: {
    high: {
      explanation: "Non-Performing Loans (NPL) ratio exceeds 8%, indicating significant credit quality deterioration. This suggests that more than 8% of the bank's loan portfolio is not generating interest income and may result in principal losses.",
      impact: "High NPL ratios reduce profitability, increase provisioning requirements, and may lead to regulatory intervention. Each 1% increase in NPL typically reduces ROA by 0.15-0.20%.",
      mitigationStrategies: [
        "Immediate: Restructure problematic loans and enhance collection efforts",
        "Short-term: Implement stricter credit assessment criteria for new loans",
        "Medium-term: Diversify loan portfolio across less risky sectors",
        "Long-term: Develop early warning system for potential defaults",
        "Establish dedicated NPL recovery unit with performance targets"
      ],
      priority: "Critical",
      estimatedRecoveryTime: "3-6 months",
    },
    medium: {
      explanation: "NPL ratio between 5-8% indicates elevated credit risk requiring attention. The bank is experiencing higher than average default rates that need monitoring.",
      impact: "Moderate impact on profitability. May require increased provisions and affect capital adequacy ratios.",
      mitigationStrategies: [
        "Review and strengthen credit underwriting standards",
        "Enhance monitoring of watch-list accounts",
        "Implement automated payment reminders for delinquent customers",
        "Provide additional training to credit officers",
        "Conduct portfolio stress testing quarterly"
      ],
      priority: "High",
      estimatedRecoveryTime: "2-4 months",
    },
    low: {
      explanation: "NPL ratio is within acceptable range, indicating good credit portfolio quality.",
      impact: "Minimal impact on bank performance.",
      mitigationStrategies: [
        "Maintain current credit policies",
        "Regular portfolio reviews to sustain quality",
        "Monitor early warning indicators"
      ],
      priority: "Normal",
    }
  },
  esg: {
    high: {
      explanation: "ESG score below 10 indicates significant gaps in environmental, social, or governance practices. This exposes the bank to regulatory, reputational, and operational risks.",
      impact: "Poor ESG performance can lead to regulatory fines, loss of customers, difficulty attracting investors, and potential exclusion from green financing opportunities.",
      mitigationStrategies: [
        "Immediate: Establish ESG committee with board oversight",
        "Short-term: Develop ESG policy framework and reporting mechanisms",
        "Medium-term: Implement green financing products and social impact programs",
        "Long-term: Integrate ESG into core business strategy",
        "Engage external ESG consultants for gap assessment"
      ],
      priority: "High",
      estimatedRecoveryTime: "6-12 months",
    },
    medium: {
      explanation: "ESG score between 10-11 indicates partial compliance with ESG standards. Improvement needed in specific areas.",
      impact: "Moderate risk of regulatory scrutiny and competitive disadvantage.",
      mitigationStrategies: [
        "Address specific low-scoring indicators",
        "Enhance ESG disclosure and reporting",
        "Train staff on ESG requirements",
        "Set measurable ESG improvement targets"
      ],
      priority: "Medium",
      estimatedRecoveryTime: "3-6 months",
    }
  },
  roa: {
    high: {
      explanation: "Return on Assets (ROA) below 1.5% indicates significant profitability challenges. The bank is not generating adequate returns from its asset base.",
      impact: "Low profitability affects capital generation, shareholder returns, and long-term sustainability.",
      mitigationStrategies: [
        "Immediate: Review and optimize operating expenses",
        "Short-term: Identify and eliminate non-performing assets",
        "Medium-term: Diversify revenue streams (fee income, digital banking)",
        "Long-term: Strategic review of business model",
        "Implement cost-to-income ratio reduction program"
      ],
      priority: "Critical",
      estimatedRecoveryTime: "4-8 months",
    },
    medium: {
      explanation: "ROA between 1.5-2.0% indicates below-industry profitability requiring attention.",
      impact: "Moderate impact on competitiveness and growth capacity.",
      mitigationStrategies: [
        "Optimize interest margin through better pricing",
        "Reduce operational costs through automation",
        "Enhance cross-selling and customer retention",
        "Review and renegotiate supplier contracts"
      ],
      priority: "Medium",
      estimatedRecoveryTime: "2-4 months",
    }
  }
};

// Calculate risk score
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

// @desc    Analyze bank risk
// @route   GET /api/risk-engine/analyze/:bankId
const analyzeBankRisk = async (req, res) => {
  try {
    const bank = await Bank.findById(req.params.bankId);
    if (!bank) {
      return res.status(404).json({ success: false, error: 'Bank not found' });
    }
    
    const riskScore = calculateRiskScore(bank);
    const nplLevel = bank.npl > 8 ? 'high' : bank.npl > 5 ? 'medium' : 'low';
    const esgLevel = bank.esg < 10 ? 'high' : bank.esg < 11 ? 'medium' : 'low';
    const roaLevel = bank.roa < 1.5 ? 'high' : bank.roa < 2 ? 'medium' : 'low';
    
    const riskAnalysis = {
      bankName: bank.name,
      overallRiskScore: riskScore,
      riskLevel: riskScore > 60 ? 'High' : riskScore > 30 ? 'Medium' : 'Low',
      categories: {
        creditRisk: {
          metric: bank.npl,
          level: nplLevel,
          ...riskExplanations.npl[nplLevel],
        },
        esgRisk: {
          metric: bank.esg,
          level: esgLevel,
          ...riskExplanations.esg[esgLevel],
        },
        profitabilityRisk: {
          metric: bank.roa,
          level: roaLevel,
          ...riskExplanations.roa[roaLevel],
        },
      },
      recommendations: generateRecommendations(bank, riskScore),
    };
    
    res.json({ success: true, data: riskAnalysis });
  } catch (error) {
    console.error('Error analyzing bank risk:', error);
    res.status(500).json({ success: false, error: 'Failed to analyze risk' });
  }
};

// Generate recommendations based on bank data
const generateRecommendations = (bank, riskScore) => {
  const recommendations = [];
  
  if (bank.npl > 8) {
    recommendations.push({
      priority: "Critical",
      action: "NPL Reduction Program",
      details: "Launch immediate NPL recovery initiative with dedicated task force. Implement stricter credit assessment criteria.",
      kpi: "Reduce NPL to below 5% within 6 months",
      owner: "Credit Risk Department",
    });
  } else if (bank.npl > 5) {
    recommendations.push({
      priority: "High",
      action: "Credit Portfolio Review",
      details: "Conduct comprehensive review of credit portfolio and enhance monitoring of watch-list accounts.",
      kpi: "Reduce NPL to below 5% within 4 months",
      owner: "Credit Risk Department",
    });
  }
  
  if (bank.esg < 10) {
    recommendations.push({
      priority: "High",
      action: "ESG Framework Implementation",
      details: "Develop comprehensive ESG policy and reporting framework. Establish ESG committee with board oversight.",
      kpi: "Achieve ESG score above 11 within 12 months",
      owner: "ESG Compliance Department",
    });
  } else if (bank.esg < 11) {
    recommendations.push({
      priority: "Medium",
      action: "ESG Enhancement Program",
      details: "Address specific low-scoring ESG indicators and enhance disclosure practices.",
      kpi: "Improve ESG score to above 11 within 6 months",
      owner: "ESG Compliance Department",
    });
  }
  
  if (bank.roa < 1.5) {
    recommendations.push({
      priority: "High",
      action: "Profitability Enhancement",
      details: "Implement cost optimization strategies and diversify revenue streams. Review and optimize operating expenses.",
      kpi: "Improve ROA to above 2% within 9 months",
      owner: "Finance Department",
    });
  }
  
  if (riskScore > 60) {
    recommendations.push({
      priority: "Critical",
      action: "Comprehensive Risk Review",
      details: "Conduct full risk assessment and develop remediation plan with board oversight.",
      kpi: "Reduce risk score to below 40 within 12 months",
      owner: "Risk Management Department",
    });
  }
  
  return recommendations;
};

// @desc    Get risk summary
// @route   GET /api/risk-engine/summary
const getRiskSummary = async (req, res) => {
  try {
    const banks = await Bank.find({});
    
    const risks = banks.map(bank => {
      const riskScore = calculateRiskScore(bank);
      const nplLevel = bank.npl > 8 ? 'high' : bank.npl > 5 ? 'medium' : 'low';
      const esgLevel = bank.esg < 10 ? 'high' : bank.esg < 11 ? 'medium' : 'low';
      
      return {
        bankId: bank._id,
        bankName: bank.name,
        riskScore,
        riskLevel: riskScore > 60 ? 'High' : riskScore > 30 ? 'Medium' : 'Low',
        primaryRisk: nplLevel === 'high' ? 'Credit Risk' : esgLevel === 'high' ? 'ESG Risk' : 'Operational Risk',
        npl: bank.npl,
        esg: bank.esg,
        roa: bank.roa,
      };
    });
    
    const summary = {
      totalBanks: banks.length,
      highRiskBanks: risks.filter(r => r.riskLevel === 'High').length,
      mediumRiskBanks: risks.filter(r => r.riskLevel === 'Medium').length,
      lowRiskBanks: risks.filter(r => r.riskLevel === 'Low').length,
      averageRiskScore: (risks.reduce((acc, r) => acc + r.riskScore, 0) / banks.length).toFixed(0),
      topRisks: risks.sort((a, b) => b.riskScore - a.riskScore).slice(0, 5),
    };
    
    res.json({ success: true, data: { risks, summary } });
  } catch (error) {
    console.error('Error getting risk summary:', error);
    res.status(500).json({ success: false, error: 'Failed to get risk summary' });
  }
};

module.exports = {
  analyzeBankRisk,
  getRiskSummary,
};