const Bank = require('../models/Bank');
const Alert = require('../models/Alert');
const { COEFFICIENTS, INDICATORS, TREND_DATA } = require('../utils/coefficients');
const { calculateBankMetrics, calculateRiskScore } = require('../utils/calculations');
const ExcelJS = require('exceljs');

// @desc    Generate ESG Performance Report
// @route   POST /api/reports/esg-performance
const generateESGPerformanceReport = async (req, res) => {
  try {
    const { format = 'json', dateRange = 'current' } = req.body;
    
    const banks = await Bank.find({});
    const alerts = await Alert.find({ resolved: false });
    
    const avgESG = banks.length > 0 ? banks.reduce((acc, b) => acc + b.esg, 0) / banks.length : 0;
    
    const reportData = {
      title: 'ESG Performance Report',
      generatedAt: new Date().toISOString(),
      dateRange,
      summary: {
        totalBanks: banks.length,
        averageESG: avgESG.toFixed(2),
        totalAssets: banks.reduce((acc, b) => acc + b.assets, 0),
        compliantBanks: banks.filter(b => b.esg >= 11).length,
        highRiskBanks: banks.filter(b => b.status === 'high').length,
      },
      banks: banks.map(b => ({
        name: b.name,
        esgScore: b.esg,
        roa: b.roa,
        npl: b.npl,
        status: b.status,
        assets: b.assets,
      })),
    };
    
    if (format === 'csv') {
      const csvRows = [];
      const headers = ['Bank', 'ESG Score', 'ROA %', 'NPL %', 'Status', 'Assets (USD M)'];
      csvRows.push(headers.join(','));
      
      reportData.banks.forEach(bank => {
        const row = [
          `"${bank.name}"`,
          bank.esgScore,
          bank.roa,
          bank.npl,
          bank.status,
          bank.assets,
        ];
        csvRows.push(row.join(','));
      });
      
      const csv = csvRows.join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=esg-report-${Date.now()}.csv`);
      return res.send(csv);
    }
    
    if (format === 'xlsx') {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('ESG Panel Data');
      
      // Define Columns
      // Define Columns
      worksheet.columns = [
        { header: 'Year', key: 'year', width: 10 },
        { header: 'Bank', key: 'bank', width: 30 },
        { header: 'ROA (%)', key: 'roa', width: 12 },
        { header: 'ROE (%)', key: 'roe', width: 12 },
        { header: 'PAT (USD M)', key: 'pat', width: 15 },
        { header: 'Bank Size -Ln(Assets)', key: 'bankSize', width: 22 },
        { header: 'Total Assets (USD M)', key: 'assets', width: 22 },
        { header: 'Total Equity (USD M)', key: 'equity', width: 22 },
        { header: 'LIQ (%)', key: 'liq', width: 12 },
        { header: 'ENV Score (0-4)', key: 'env', width: 18 },
        { header: 'SOC Score (0-4)', key: 'soc', width: 18 },
        { header: 'GOV Score (0-4)', key: 'gov', width: 18 },
        { header: 'ESG Total (0-12)', key: 'esgTotal', width: 18 },
        { header: 'NPL (%)', key: 'npl', width: 12 },
        { header: 'CAR (%)', key: 'car', width: 12 },
        { header: 'Inflation (%)', key: 'inflation', width: 15 },
        { header: 'Exchange Rate (ZWL/USD)', key: 'exchangeRate', width: 25 },
      ];

      // Add a super header row for categories before the main headers
      worksheet.spliceRows(1, 0, [
        'IDENTIFICATION', '', 'DEPENDENT VARIABLES', '', '', 'CONTROLS (SIZE)', '', '', '', 'ESG INDEPENDENT VARIABLES', '', '', '', 'CONTROLS (RISK)', '', 'MACRO CONTROLS'
      ]);
      worksheet.mergeCells('A1:B1'); // IDENTIFICATION
      worksheet.mergeCells('C1:E1'); // DEPENDENT VARIABLES (ROA, ROE, PAT)
      worksheet.mergeCells('F1:I1'); // CONTROLS (SIZE) (Bank Size, Assets, Equity, LIQ)
      worksheet.mergeCells('J1:M1'); // ESG INDEPENDENT VARIABLES (ENV, SOC, GOV, ESG Total)
      worksheet.mergeCells('N1:O1'); // CONTROLS (RISK) (NPL, CAR)
      worksheet.mergeCells('P1:Q1'); // MACRO CONTROLS (Inflation, Exchange Rate)

      // Style Super Headers
      const superHeaderRow = worksheet.getRow(1);
      superHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      superHeaderRow.alignment = { horizontal: 'center', vertical: 'middle' };
      superHeaderRow.height = 25;
      
      worksheet.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } }; // Dark blue
      worksheet.getCell('C1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC00000' } }; // Dark red
      worksheet.getCell('F1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFED7D31' } }; // Orange
      worksheet.getCell('J1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF548235' } }; // Dark green
      worksheet.getCell('N1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8064A2' } }; // Purple
      worksheet.getCell('P1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F81BD' } }; // Light blue

      // Style Main Headers
      const headerRow = worksheet.getRow(2);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
      headerRow.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      headerRow.height = 30;
      
      const setHeaderStyle = (col, color) => {
        const cell = worksheet.getCell(`${col}2`);
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };
      };

      ['A', 'B'].forEach(col => setHeaderStyle(col, 'FF2F75B5')); // Blue
      ['C', 'D', 'E'].forEach(col => setHeaderStyle(col, 'FFC00000')); // Red
      ['F', 'G', 'H', 'I'].forEach(col => setHeaderStyle(col, 'FFED7D31')); // Orange
      ['J', 'K', 'L', 'M'].forEach(col => setHeaderStyle(col, 'FF70AD47')); // Green
      ['N', 'O'].forEach(col => setHeaderStyle(col, 'FF8064A2')); // Purple
      ['P', 'Q'].forEach(col => setHeaderStyle(col, 'FF4F81BD')); // Light blue

      // Macro variables mock data mapping (2018-2026) for Zimbabwe
      const macroData = {
        2018: { inflation: 10.6, exchangeRate: 1.0 },
        2019: { inflation: 255.3, exchangeRate: 16.7 },
        2020: { inflation: 557.2, exchangeRate: 81.3 },
        2021: { inflation: 98.5, exchangeRate: 108.6 },
        2022: { inflation: 104.7, exchangeRate: 684.3 },
        2023: { inflation: 314.5, exchangeRate: 5903.4 },
        2024: { inflation: 45.2, exchangeRate: 15400.0 },
        2025: { inflation: 35.0, exchangeRate: 22000.0 }, // Projected
        2026: { inflation: 25.0, exchangeRate: 35000.0 }, // Projected
      };

      // Add Data Rows (2018-2026)
      for (let year = 2018; year <= 2026; year++) {
        banks.forEach(bank => {
          // Calculate sub-scores from the 12-element scores array
          let env = 0, soc = 0, gov = 0;
          if (bank.scores && bank.scores.length === 12) {
            env = bank.scores.slice(0, 4).reduce((a, b) => a + b, 0);
            soc = bank.scores.slice(4, 8).reduce((a, b) => a + b, 0);
            gov = bank.scores.slice(8, 12).reduce((a, b) => a + b, 0);
          }

          // Mock Data Generation based on bank's base stats and year variation
          // Random variation between -0.05 and +0.05
          const variation = () => 1 + (Math.random() * 0.1 - 0.05);
          
          // Apply slight growth or variation year over year
          const yearDiff = year - 2024; // 2024 is assumed as the "base" year for the current data
          const trendFactor = 1 + (yearDiff * 0.02); // 2% general trend per year
          
          // Generate realistic mock values
          const assetsMock = bank.assets * trendFactor * variation();
          const equityMock = assetsMock * (0.10 + Math.random() * 0.05); // Equity is roughly 10-15% of assets
          const roaMock = bank.roa * variation();
          const roeMock = bank.roe * variation();
          const patMock = equityMock * (roeMock / 100); // PAT = Equity * ROE
          const carMock = 15 + Math.random() * 8; // CAR is typically 15-23%
          const nplMock = bank.npl * variation();
          
          // New variables
          const bankSizeMock = Math.log(assetsMock); // Ln(Assets)
          const liqMock = 20 + Math.random() * 20; // LIQ between 20-40%

          const row = worksheet.addRow({
            year: year,
            bank: bank.name,
            roa: parseFloat(roaMock.toFixed(2)),
            roe: parseFloat(roeMock.toFixed(2)),
            pat: parseFloat(patMock.toFixed(2)),
            bankSize: parseFloat(bankSizeMock.toFixed(2)),
            assets: parseFloat(assetsMock.toFixed(2)),
            equity: parseFloat(equityMock.toFixed(2)),
            liq: parseFloat(liqMock.toFixed(2)),
            env: env, // Assuming ESG scores are relatively static or just use base for now
            soc: soc,
            gov: gov,
            esgTotal: bank.esg,
            npl: parseFloat(nplMock.toFixed(2)),
            car: parseFloat(carMock.toFixed(2)),
            inflation: macroData[year].inflation,
            exchangeRate: macroData[year].exchangeRate
          });
          
          row.alignment = { horizontal: 'center' };
          row.getCell('bank').alignment = { horizontal: 'left' }; // Bank name left aligned
        });
      }

      // Send Response
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=Zimbabwe_Banks_ESG_Panel_${Date.now()}.xlsx`);
      
      await workbook.xlsx.write(res);
      return res.end();
    }
    
    res.json({ success: true, data: reportData });
  } catch (error) {
    console.error('Error generating ESG report:', error);
    res.status(500).json({ success: false, error: 'Failed to generate report' });
  }
};

// @desc    Generate Risk Assessment Report
// @route   POST /api/reports/risk-assessment
const generateRiskAssessmentReport = async (req, res) => {
  try {
    const { format = 'json' } = req.body;
    
    const banks = await Bank.find({});
    const alerts = await Alert.find({ resolved: false });
    
    const riskAssessment = banks.map(bank => {
      const riskScore = calculateRiskScore(bank);
      const riskLevel = riskScore > 60 ? 'High' : riskScore > 30 ? 'Medium' : 'Low';
      
      return {
        bankName: bank.name,
        riskScore,
        riskLevel,
        npl: bank.npl,
        esg: bank.esg,
        roa: bank.roa,
      };
    });
    
    const reportData = {
      title: 'Risk Assessment Report',
      generatedAt: new Date().toISOString(),
      summary: {
        totalBanks: banks.length,
        highRiskBanks: riskAssessment.filter(r => r.riskLevel === 'High').length,
        mediumRiskBanks: riskAssessment.filter(r => r.riskLevel === 'Medium').length,
        lowRiskBanks: riskAssessment.filter(r => r.riskLevel === 'Low').length,
        activeAlerts: alerts.length,
      },
      riskAssessment,
    };
    
    if (format === 'csv') {
      const csvRows = [];
      const headers = ['Bank', 'Risk Score', 'Risk Level', 'NPL %', 'ESG Score', 'ROA %'];
      csvRows.push(headers.join(','));
      
      riskAssessment.forEach(risk => {
        const row = [
          `"${risk.bankName}"`,
          risk.riskScore,
          risk.riskLevel,
          risk.npl,
          risk.esg,
          risk.roa,
        ];
        csvRows.push(row.join(','));
      });
      
      const csv = csvRows.join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=risk-report-${Date.now()}.csv`);
      return res.send(csv);
    }
    
    res.json({ success: true, data: reportData });
  } catch (error) {
    console.error('Error generating risk report:', error);
    res.status(500).json({ success: false, error: 'Failed to generate risk report' });
  }
};

// @desc    Generate Compliance Report
// @route   POST /api/reports/compliance
const generateComplianceReport = async (req, res) => {
  try {
    const { framework = 'RBZ-ESG-2024', format = 'json' } = req.body;
    
    const banks = await Bank.find({});
    
    const reportData = {
      title: 'Compliance Report',
      framework: framework,
      generatedAt: new Date().toISOString(),
      summary: {
        totalBanks: banks.length,
        fullyCompliant: banks.filter(b => b.esg >= 11).length,
        partiallyCompliant: banks.filter(b => b.esg >= 9 && b.esg < 11).length,
        nonCompliant: banks.filter(b => b.esg < 9).length,
      },
      banks: banks.map(b => ({
        name: b.name,
        esgScore: b.esg,
        complianceStatus: b.esg >= 11 ? 'Compliant' : b.esg >= 9 ? 'Partial' : 'Non-Compliant',
      })),
    };
    
    if (format === 'csv') {
      const csvRows = [];
      const headers = ['Bank', 'ESG Score', 'Compliance Status'];
      csvRows.push(headers.join(','));
      
      reportData.banks.forEach(bank => {
        const row = [
          `"${bank.name}"`,
          bank.esgScore,
          bank.complianceStatus,
        ];
        csvRows.push(row.join(','));
      });
      
      const csv = csvRows.join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=compliance-report-${Date.now()}.csv`);
      return res.send(csv);
    }
    
    res.json({ success: true, data: reportData });
  } catch (error) {
    console.error('Error generating compliance report:', error);
    res.status(500).json({ success: false, error: 'Failed to generate compliance report' });
  }
};

module.exports = {
  generateESGPerformanceReport,
  generateRiskAssessmentReport,
  generateComplianceReport,
};