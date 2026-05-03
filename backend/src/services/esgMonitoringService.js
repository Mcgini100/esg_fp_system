const WebSocket = require('ws');
const Bank = require('../models/Bank');
const Alert = require('../models/Alert');

// Real-time ESG monitoring service
class ESGMonitoringService {
  constructor() {
    this.wsConnections = new Map();
    this.esgEvents = [];
    this.isRunning = false;
  }

  start() {
    this.isRunning = true;
    console.log('ESG Real-time Monitoring Service Started');
    this.simulateRealTimeESGData();
  }

  stop() {
    this.isRunning = false;
    console.log('ESG Real-time Monitoring Service Stopped');
  }

  // Simulate real-time ESG data (in production, connect to actual ESG data provider)
  simulateRealTimeESGData() {
    setInterval(() => {
      if (!this.isRunning) return;
      
      const banks = ['Stanbic Zimbabwe', 'Nedbank Zimbabwe', 'FBC Bank', 'CBZ Holdings'];
      const randomBank = banks[Math.floor(Math.random() * banks.length)];
      
      const esgEvent = {
        id: `esg_${Date.now()}`,
        bank: randomBank,
        timestamp: new Date(),
        indicator: this.getRandomIndicator(),
        score: Math.random() * 4,
        status: Math.random() > 0.7 ? 'alert' : 'normal',
        source: 'ESG Live Feed',
        year: 2026, // 2026 module
      };
      
      this.esgEvents.push(esgEvent);
      this.processESGEvent(esgEvent);
      
      // Notify connected clients
      this.notifyClients(esgEvent);
      
    }, 10000); // Every 10 seconds
  }

  getRandomIndicator() {
    const indicators = ['Carbon Emissions', 'Green Lending', 'Financial Inclusion', 'Board Diversity', 'ESG Reporting'];
    return indicators[Math.floor(Math.random() * indicators.length)];
  }

  async processESGEvent(event) {
    console.log(`Processing ESG Event: ${event.bank} - ${event.indicator} - Score: ${event.score}`);
    
    // Update bank's ESG score in real-time
    const bank = await Bank.findOne({ name: event.bank });
    if (bank) {
      // Update scores based on event
      const indicatorIndex = this.getIndicatorIndex(event.indicator);
      if (indicatorIndex !== -1) {
        bank.scores[indicatorIndex] = event.score > 2 ? 1 : 0;
        bank.esg = bank.scores.reduce((a, b) => a + b, 0);
        bank.lastUpdated = new Date();
        await bank.save();
        
        console.log(`Updated ${event.bank} ESG score to ${bank.esg}`);
      }
      
      // Create alert if needed
      if (event.status === 'alert') {
        await Alert.create({
          type: 'warning',
          title: `Real-time ESG Alert: ${event.bank}`,
          description: `Significant change detected in ${event.indicator} indicator. Current score: ${event.score.toFixed(2)}/4`,
          bank: event.bank,
          createdAt: new Date(),
        });
      }
    }
  }

  getIndicatorIndex(indicatorName) {
    const indicatorMap = {
      'Carbon Emissions': 0,
      'Green Lending': 2,
      'Financial Inclusion': 5,
      'Board Diversity': 7,
      'ESG Reporting': 9,
    };
    return indicatorMap[indicatorName] || -1;
  }

  notifyClients(event) {
    // WebSocket notification to connected clients
    if (this.wsConnections.size > 0) {
      this.wsConnections.forEach((ws, clientId) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'esg_update',
            data: event,
          }));
        }
      });
    }
  }

  addClient(clientId, ws) {
    this.wsConnections.set(clientId, ws);
    console.log(`Client ${clientId} connected to ESG monitoring`);
  }

  removeClient(clientId) {
    this.wsConnections.delete(clientId);
    console.log(`Client ${clientId} disconnected from ESG monitoring`);
  }

  getHistoricalData(year) {
    // Get historical ESG data (mock data for 2025, 2026)
    const historicalData = {
      2025: {
        averageESG: 11.2,
        totalBanks: 10,
        topPerformer: 'Stanbic Zimbabwe',
        trends: [11.0, 11.1, 11.2, 11.3, 11.4],
      },
      2026: {
        averageESG: 11.5,
        totalBanks: 10,
        topPerformer: 'Nedbank Zimbabwe',
        trends: [11.3, 11.4, 11.5, 11.6, 11.7],
        projections: [11.8, 12.0, 12.2],
      },
    };
    
    return historicalData[year] || null;
  }

  async getRealTimeMetrics() {
    const banks = await Bank.find({});
    const alerts = await Alert.find({ resolved: false, createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } });
    
    return {
      timestamp: new Date(),
      totalBanks: banks.length,
      averageESG: (banks.reduce((acc, b) => acc + b.esg, 0) / banks.length).toFixed(2),
      activeAlerts: alerts.length,
      recentEvents: this.esgEvents.slice(-10),
      realtimeStatus: this.isRunning ? 'active' : 'inactive',
    };
  }
}

module.exports = new ESGMonitoringService();