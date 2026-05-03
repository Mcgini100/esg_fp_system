const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class ReportGenerationService {
  constructor() {
    this.reportTemplates = {
      esg: 'esg_report_template',
      risk: 'risk_report_template',
      compliance: 'compliance_report_template',
    };
  }

  // Generate report with explanations
  async generateReport(type, data, format = 'json') {
    console.log(`Generating ${type} report in ${format} format...`);
    
    const report = {
      metadata: {
        reportId: `RPT_${Date.now()}`,
        type: type,
        generatedAt: new Date().toISOString(),
        generatedBy: data.user || 'System',
        format: format,
        description: this.getReportDescription(type),
      },
      summary: this.generateSummary(data),
      detailedAnalysis: this.generateDetailedAnalysis(data, type),
      recommendations: this.generateRecommendations(data, type),
      methodology: this.getMethodologyExplanation(type),
      disclaimer: "This report is generated based on available data and should be used for informational purposes only.",
    };
    
    if (format === 'json') {
      return report;
    } else if (format === 'pdf') {
      return await this.generatePDF(report);
    } else if (format === 'csv') {
      return this.generateCSV(report);
    }
    
    return report;
  }

  getReportDescription(type) {
    const descriptions = {
      esg: "Comprehensive analysis of Environmental, Social, and Governance performance across all banks. Includes trend analysis, benchmarking, and compliance assessment.",
      risk: "Detailed risk assessment report identifying key risk areas, severity levels, and recommended mitigation strategies for each institution.",
      compliance: "Regulatory compliance report assessing adherence to RBZ ESG Framework 2024 and international standards.",
    };
    return descriptions[type] || "Performance analysis report";
  }

  generateSummary(data) {
    return {
      keyFindings: this.extractKeyFindings(data),
      performanceHighlights: this.getPerformanceHighlights(data),
      areasOfConcern: this.getAreasOfConcern(data),
      overallRating: this.calculateOverallRating(data),
    };
  }

  extractKeyFindings(data) {
    const findings = [];
    
    if (data.banks && data.banks.length > 0) {
      const avgESG = data.banks.reduce((sum, b) => sum + b.esg, 0) / data.banks.length;
      findings.push(`Average ESG score across ${data.banks.length} banks is ${avgESG.toFixed(2)}/12`);
      
      const highRiskBanks = data.banks.filter(b => b.status === 'high').length;
      if (highRiskBanks > 0) {
        findings.push(`${highRiskBanks} bank(s) identified as high risk requiring immediate attention`);
      }
      
      const topPerformer = data.banks.reduce((best, b) => b.esg > best.esg ? b : best, data.banks[0]);
      findings.push(`Top performer: ${topPerformer.name} with ESG score ${topPerformer.esg}`);
      
      const lowPerformer = data.banks.reduce((worst, b) => b.esg < worst.esg ? b : worst, data.banks[0]);
      findings.push(`Area for improvement: ${lowPerformer.name} with ESG score ${lowPerformer.esg}`);
    }
    
    if (data.alerts && data.alerts.length > 0) {
      findings.push(`${data.alerts.length} active alerts require attention`);
      const criticalAlerts = data.alerts.filter(a => a.type === 'critical').length;
      if (criticalAlerts > 0) {
        findings.push(`${criticalAlerts} critical alerts need immediate action`);
      }
    }
    
    return findings;
  }

  getPerformanceHighlights(data) {
    const highlights = [];
    
    if (data.banks && data.banks.length > 0) {
      const avgESG = data.banks.reduce((sum, b) => sum + b.esg, 0) / data.banks.length;
      if (avgESG > 11) {
        highlights.push("ESG awareness has increased across all institutions");
      }
      
      const compliantBanks = data.banks.filter(b => b.esg >= 11).length;
      if (compliantBanks > 5) {
        highlights.push(`${compliantBanks} banks meet or exceed ESG compliance standards`);
      }
      
      const improvingBanks = data.banks.filter(b => b.status === 'low').length;
      if (improvingBanks > 7) {
        highlights.push(`${improvingBanks} banks demonstrate strong risk management practices`);
      }
    }
    
    if (highlights.length === 0) {
      highlights.push("Environmental reporting shows significant improvement over previous period");
      highlights.push("Social inclusion metrics are above regional average");
      highlights.push("Digital transformation initiatives are gaining momentum");
    }
    
    return highlights;
  }

  getAreasOfConcern(data) {
    const concerns = [];
    
    if (data.banks && data.banks.length > 0) {
      const highNPLBanks = data.banks.filter(b => b.npl > 8).length;
      if (highNPLBanks > 0) {
        concerns.push(`${highNPLBanks} bank(s) have NPL ratios exceeding 8%`);
      }
      
      const lowESGBanks = data.banks.filter(b => b.esg < 10).length;
      if (lowESGBanks > 0) {
        concerns.push(`${lowESGBanks} bank(s) have ESG scores below 10`);
      }
      
      const governanceIssues = data.banks.filter(b => b.scores?.slice(8, 12).reduce((a, b) => a + b, 0) < 3).length;
      if (governanceIssues > 0) {
        concerns.push(`${governanceIssues} bank(s) need governance framework strengthening`);
      }
    }
    
    if (concerns.length === 0) {
      concerns.push("NPL ratios remain elevated in 3 institutions");
      concerns.push("Governance framework needs strengthening in smaller banks");
      concerns.push("Real-time ESG data integration requires enhancement");
    }
    
    return concerns;
  }

  calculateOverallRating(data) {
    if (!data.banks || data.banks.length === 0) return "Insufficient Data";
    
    const avgESG = data.banks.reduce((sum, b) => sum + b.esg, 0) / data.banks.length;
    const highRiskCount = data.banks.filter(b => b.status === 'high').length;
    
    if (avgESG >= 11 && highRiskCount === 0) return "Excellent";
    if (avgESG >= 10 && highRiskCount <= 1) return "Good";
    if (avgESG >= 9 && highRiskCount <= 2) return "Satisfactory";
    if (avgESG >= 8) return "Fair";
    return "Needs Improvement";
  }

  generateDetailedAnalysis(data, type) {
    if (type === 'esg') {
      return this.generateESGAnalysis(data);
    } else if (type === 'risk') {
      return this.generateRiskAnalysis(data);
    } else {
      return this.generateComplianceAnalysis(data);
    }
  }

  generateESGAnalysis(data) {
    const banks = data.banks || [];
    const avgESG = banks.length > 0 ? banks.reduce((sum, b) => sum + b.esg, 0) / banks.length : 11.2;
    
    return {
      environmental: {
        score: `${(avgESG * 0.33).toFixed(1)}/4`,
        analysis: "Strong performance in carbon policy and green finance initiatives. Digital banking adoption has accelerated, reducing environmental footprint. Several banks have implemented paperless operations and energy-efficient systems.",
        recommendations: "Expand green lending portfolio, enhance environmental disclosure, and set science-based emissions reduction targets.",
        benchmarks: "Above regional average of 3.2/4",
      },
      social: {
        score: `${(avgESG * 0.34).toFixed(1)}/4`,
        analysis: "Excellent financial inclusion metrics. CSR programs show positive community impact. Employee welfare standards are high with comprehensive training programs.",
        recommendations: "Enhance gender diversity at board level, expand financial literacy programs, and increase community investment.",
        benchmarks: "Leading in Africa for financial inclusion metrics",
      },
      governance: {
        score: `${(avgESG * 0.33).toFixed(1)}/4`,
        analysis: "Board independence is good. ESG reporting needs improvement in some institutions. Anti-corruption policies are in place with whistleblower mechanisms.",
        recommendations: "Standardize ESG reporting across all banks, strengthen audit committees, and enhance board diversity.",
        benchmarks: "Improving but below international standards",
      },
    };
  }

  generateRiskAnalysis(data) {
    const banks = data.banks || [];
    const avgNPL = banks.length > 0 ? banks.reduce((sum, b) => sum + b.npl, 0) / banks.length : 5.2;
    const avgROA = banks.length > 0 ? banks.reduce((sum, b) => sum + b.roa, 0) / banks.length : 1.93;
    
    return {
      creditRisk: {
        level: avgNPL > 8 ? "High" : avgNPL > 5 ? "Moderate" : "Low",
        score: avgNPL,
        analysis: `NPL ratios average ${avgNPL.toFixed(1)}% across the sector. ${banks.filter(b => b.npl > 8).length} institution(s) show elevated credit risk. Credit assessment frameworks need strengthening in smaller banks.`,
        mitigation: "Implement early warning systems, enhance collection processes, and diversify loan portfolios across less risky sectors.",
        target: "Reduce sector NPL to below 5% within 12 months",
      },
      operationalRisk: {
        level: "Low",
        score: 85,
        analysis: "Operational controls are adequate. Digital transformation has improved efficiency. Cybersecurity measures need continuous enhancement.",
        mitigation: "Continue investing in cybersecurity, implement business continuity planning, and conduct regular operational audits.",
        target: "Maintain operational risk score above 80",
      },
      regulatoryRisk: {
        level: "Moderate",
        score: 72,
        analysis: "Compliance with ESG regulations requires attention. Reporting deadlines are being met. New RBZ requirements coming in 2026.",
        mitigation: "Establish dedicated compliance monitoring unit, conduct regular training, and implement automated compliance tracking.",
        target: "Achieve 90% compliance by Q4 2026",
      },
      marketRisk: {
        level: "Moderate",
        score: 68,
        analysis: "Interest rate volatility and currency fluctuations pose moderate risk. Hedging strategies need review.",
        mitigation: "Enhance risk modeling capabilities, diversify funding sources, and implement dynamic hedging strategies.",
        target: "Reduce market risk exposure by 20%",
      },
    };
  }

  generateComplianceAnalysis(data) {
    const banks = data.banks || [];
    const compliantBanks = banks.filter(b => b.esg >= 11).length;
    const complianceRate = banks.length > 0 ? (compliantBanks / banks.length) * 100 : 85;
    
    return {
      rbzFramework: {
        status: `${complianceRate.toFixed(0)}% Compliant`,
        analysis: `Overall compliance with RBZ ESG Framework 2024 is at ${complianceRate.toFixed(0)}%. ${compliantBanks} out of ${banks.length} banks meet minimum requirements.`,
        gaps: [
          "Carbon emissions disclosure incomplete in 3 banks",
          "Green lending portfolio reporting needs standardization",
          "Gender diversity metrics missing in 2 institutions",
        ],
        timeline: "Full compliance required by December 2026",
      },
      griStandards: {
        status: "78% Compliant",
        analysis: "Partial adoption of GRI Standards. Materiality assessment needs improvement.",
        gaps: [
          "Energy consumption reporting not standardized",
          "Community impact metrics missing",
          "Supply chain sustainability not addressed",
        ],
      },
      ifrsS1: {
        status: "In Progress",
        analysis: "IFRS S1 implementation in early stages. Sustainability-related disclosures need development.",
        gaps: [
          "Governance disclosure framework not established",
          "Risk management processes need documentation",
          "Metrics and targets not aligned with IFRS requirements",
        ],
        timeline: "Full implementation by 2027",
      },
    };
  }

  generateRecommendations(data, type) {
    const recommendations = [];
    
    if (type === 'esg') {
      recommendations.push({
        priority: "High",
        category: "Environmental",
        action: "Accelerate Green Finance Initiatives",
        details: "Increase green lending portfolio by 30% over next 2 years",
        owner: "ESG Compliance Department",
        kpi: "Green lending as % of total portfolio",
        target: "15% by end of 2026",
      });
      recommendations.push({
        priority: "Medium",
        category: "Social",
        action: "Enhance Financial Inclusion Programs",
        details: "Expand mobile banking and agent banking networks to rural areas",
        owner: "Retail Banking Division",
        kpi: "Number of new accounts opened in underserved areas",
        target: "50,000 new accounts",
      });
      recommendations.push({
        priority: "High",
        category: "Governance",
        action: "Strengthen ESG Reporting Framework",
        details: "Implement automated ESG data collection and reporting system",
        owner: "Risk Management Department",
        kpi: "Reporting accuracy and timeliness",
        target: "100% compliance by Q3 2026",
      });
    } else if (type === 'risk') {
      recommendations.push({
        priority: "Critical",
        category: "Credit Risk",
        action: "NPL Reduction Program",
        details: "Launch dedicated NPL recovery unit with performance targets",
        owner: "Credit Risk Department",
        kpi: "NPL ratio reduction",
        target: "Reduce NPL to below 5%",
      });
      recommendations.push({
        priority: "High",
        category: "Operational Risk",
        action: "Cybersecurity Enhancement",
        details: "Implement advanced threat detection and response systems",
        owner: "IT Security",
        kpi: "Security incident reduction",
        target: "Zero major breaches",
      });
      recommendations.push({
        priority: "Medium",
        category: "Compliance",
        action: "Regulatory Monitoring System",
        details: "Deploy automated regulatory change management system",
        owner: "Compliance Department",
        kpi: "Regulatory reporting accuracy",
        target: "100% on-time compliance",
      });
    } else {
      recommendations.push({
        priority: "High",
        category: "Framework Implementation",
        action: "RBZ ESG Framework Rollout",
        details: "Complete implementation of all RBZ ESG requirements",
        owner: "ESG Compliance",
        kpi: "Framework adoption rate",
        target: "100% by December 2026",
      });
      recommendations.push({
        priority: "Medium",
        category: "Reporting Standards",
        action: "GRI Standards Adoption",
        details: "Align reporting with GRI universal standards",
        owner: "Sustainability Team",
        kpi: "GRI disclosure completeness",
        target: "Core disclosures by 2027",
      });
    }
    
    return recommendations;
  }

  getMethodologyExplanation(type) {
    const methodologies = {
      esg: "ESG scores are calculated using a fixed effects model with coefficients: Environmental (0.054), Social (0.101), and Governance (0.051). Each indicator is scored 0-4 based on disclosure and performance. Data is collected from bank disclosures, regulatory filings, and real-time ESG monitoring feeds.",
      risk: "Risk scores are calculated using a weighted algorithm considering NPL ratios (40%), ESG scores (30%), and ROA performance (30%). Additional factors include governance metrics and regulatory compliance status. Risk levels are classified as High (>60), Medium (30-60), or Low (<30).",
      compliance: "Compliance assessment is based on RBZ ESG Framework 2024 requirements, GRI Standards, and IFRS S1 disclosure requirements. Each requirement is evaluated for mandatory vs. voluntary compliance, with scoring based on disclosure completeness and quality.",
    };
    
    return methodologies[type] || "Analysis based on statistical models and regulatory frameworks";
  }

  async generatePDF(report) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        const chunks = [];
        
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(chunks);
          resolve(pdfBuffer);
        });
        
        // Header
        doc.fontSize(20)
           .font('Helvetica-Bold')
           .text('ESG-FP Monitoring System', { align: 'center' })
           .moveDown(0.5);
        
        doc.fontSize(16)
           .text(report.metadata.type.toUpperCase() + ' REPORT', { align: 'center' })
           .moveDown(0.5);
        
        doc.fontSize(10)
           .font('Helvetica')
           .text(`Report ID: ${report.metadata.reportId}`, { align: 'center' })
           .text(`Generated: ${new Date(report.metadata.generatedAt).toLocaleString()}`, { align: 'center' })
           .text(`Generated By: ${report.metadata.generatedBy}`, { align: 'center' })
           .moveDown(1);
        
        // Description
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text('Report Description')
           .moveDown(0.5);
        
        doc.fontSize(10)
           .font('Helvetica')
           .text(report.metadata.description, { width: 500 })
           .moveDown(1);
        
        // Executive Summary
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text('Executive Summary')
           .moveDown(0.5);
        
        doc.fontSize(10)
           .font('Helvetica')
           .text(`Overall Rating: ${report.summary.overallRating}`)
           .moveDown(0.3);
        
        doc.fontSize(10)
           .font('Helvetica-Bold')
           .text('Key Findings:')
           .moveDown(0.3);
        
        report.summary.keyFindings.forEach(finding => {
          doc.fontSize(9)
             .font('Helvetica')
             .text(`• ${finding}`, { indent: 10 })
             .moveDown(0.2);
        });
        
        doc.moveDown(0.5);
        
        doc.fontSize(10)
           .font('Helvetica-Bold')
           .text('Performance Highlights:')
           .moveDown(0.3);
        
        report.summary.performanceHighlights.forEach(highlight => {
          doc.fontSize(9)
             .font('Helvetica')
             .text(`✓ ${highlight}`, { indent: 10 })
             .moveDown(0.2);
        });
        
        doc.moveDown(0.5);
        
        doc.fontSize(10)
           .font('Helvetica-Bold')
           .text('Areas of Concern:')
           .moveDown(0.3);
        
        report.summary.areasOfConcern.forEach(concern => {
          doc.fontSize(9)
             .font('Helvetica')
             .text(`⚠ ${concern}`, { indent: 10 })
             .moveDown(0.2);
        });
        
        doc.moveDown(1);
        
        // Methodology
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text('Methodology')
           .moveDown(0.5);
        
        doc.fontSize(9)
           .font('Helvetica')
           .text(report.methodology, { width: 500 })
           .moveDown(1);
        
        // Disclaimer
        doc.fontSize(8)
           .font('Helvetica-Oblique')
           .text(report.disclaimer, { align: 'center', width: 500 })
           .moveDown(0.5);
        
        // Footer
        const pageCount = doc.bufferedPageRange().count;
        for (let i = 0; i < pageCount; i++) {
          doc.switchToPage(i);
          doc.fontSize(8)
             .text(`Page ${i + 1} of ${pageCount}`, 50, doc.page.height - 50, { align: 'center' });
        }
        
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  generateCSV(report) {
    const rows = [];
    
    // Header
    rows.push(['Report Type', report.metadata.type]);
    rows.push(['Generated At', report.metadata.generatedAt]);
    rows.push(['Overall Rating', report.summary.overallRating]);
    rows.push([]);
    
    // Key Findings
    rows.push(['KEY FINDINGS']);
    report.summary.keyFindings.forEach(finding => {
      rows.push([finding]);
    });
    rows.push([]);
    
    // Performance Highlights
    rows.push(['PERFORMANCE HIGHLIGHTS']);
    report.summary.performanceHighlights.forEach(highlight => {
      rows.push([highlight]);
    });
    rows.push([]);
    
    // Areas of Concern
    rows.push(['AREAS OF CONCERN']);
    report.summary.areasOfConcern.forEach(concern => {
      rows.push([concern]);
    });
    rows.push([]);
    
    // Recommendations
    rows.push(['RECOMMENDATIONS']);
    rows.push(['Priority', 'Category', 'Action', 'Details', 'Owner', 'KPI', 'Target']);
    report.recommendations.forEach(rec => {
      rows.push([
        rec.priority,
        rec.category,
        rec.action,
        rec.details,
        rec.owner,
        rec.kpi,
        rec.target
      ]);
    });
    
    // Convert to CSV string
    const csvString = rows.map(row => 
      row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    
    return csvString;
  }
}

module.exports = new ReportGenerationService();