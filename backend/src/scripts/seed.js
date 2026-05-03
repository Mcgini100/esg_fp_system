const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Bank = require('../models/Bank');
const Alert = require('../models/Alert');

dotenv.config();

const banks = [
  { name: "Stanbic Zimbabwe", esg: 12, roa: 2.8, roe: 19.2, npl: 2.1, status: "low", scores: [1,1,1,1,1,1,1,1,1,1,1,1], assets: 1400 },
  { name: "Nedbank Zimbabwe", esg: 12, roa: 2.6, roe: 18.1, npl: 2.4, status: "low", scores: [1,1,1,1,1,1,1,1,1,1,1,1], assets: 900 },
  { name: "FBC Bank", esg: 11.86, roa: 2.4, roe: 17.5, npl: 3.1, status: "low", scores: [1,1,1,1,1,1,1,1,1,0,1,1], assets: 1100 },
  { name: "CBZ Holdings", esg: 11.71, roa: 2.1, roe: 16.2, npl: 3.8, status: "low", scores: [1,1,1,1,1,1,1,1,1,1,0,1], assets: 1200 },
  { name: "Ecobank Zimbabwe", esg: 11.57, roa: 2.0, roe: 15.8, npl: 4.2, status: "low", scores: [1,1,1,1,1,1,1,1,1,0,1,0], assets: 650 },
  { name: "NMBZ Holdings", esg: 11.43, roa: 1.9, roe: 14.9, npl: 5.1, status: "low", scores: [1,1,1,1,1,1,1,1,0,1,1,0], assets: 580 },
  { name: "First Capital Bank", esg: 11.29, roa: 1.8, roe: 13.7, npl: 6.2, status: "watch", scores: [1,1,0,1,1,1,1,1,1,0,1,0], assets: 450 },
  { name: "BancABC Zimbabwe", esg: 11.14, roa: 1.75, roe: 13.2, npl: 6.8, status: "low", scores: [1,1,0,1,1,1,1,1,0,1,1,0], assets: 480 },
  { name: "ZB Bank", esg: 10.57, roa: 1.5, roe: 11.4, npl: 9.1, status: "high", scores: [1,0,0,1,1,1,1,1,0,0,1,0], assets: 700 },
  { name: "Steward Bank", esg: 11.14, roa: 1.4, roe: 10.8, npl: 8.3, status: "high", scores: [1,1,1,1,1,1,1,1,0,0,1,0], assets: 300 },
];

const alerts = [
  {
    type: "critical",
    title: "Steward Bank — Governance Indicator Failure",
    description: "G2 Sustainability Reporting absent for FY2024. Statistical model predicts ROA drop of -0.051 percentage points.",
    bank: "Steward Bank",
  },
  {
    type: "critical",
    title: "ZB Bank — NPL Volatility Detected",
    description: "Non-performing loans rose from 6.8% to 9.1% in consecutive periods.",
    bank: "ZB Bank",
  },
  {
    type: "warning",
    title: "First Capital Bank — Environmental Score Gap",
    description: "Bank currently scores 3/4. Missing indicator: Green Lending Disclosure.",
    bank: "First Capital Bank",
  },
];

const users = [
  {
    name: 'Risk Manager',
    email: 'risk@esg.com',
    password: 'risk123',
    department: 'Risk Management',
    position: 'Manager',
    role: 'analyst',
  },
  {
    name: 'ESG Officer',
    email: 'esg@esg.com',
    password: 'esg123',
    department: 'ESG Compliance',
    position: 'Officer',
    role: 'analyst',
  },
  {
    name: 'Executive Director',
    email: 'exec@esg.com',
    password: 'exec123',
    department: 'Executive',
    position: 'Director',
    role: 'viewer',
  },
  {
    name: 'System Administrator',
    email: 'admin@esg.com',
    password: 'admin123',
    department: 'IT',
    position: 'System Administrator',
    role: 'admin',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear all collections
    await User.deleteMany({});
    await Bank.deleteMany({});
    await Alert.deleteMany({});
    console.log('🧹 Cleared all existing data');

    // Seed banks
    await Bank.insertMany(banks);
    console.log(`✅ Inserted ${banks.length} banks`);

    // Seed alerts
    await Alert.insertMany(alerts);
    console.log(`✅ Inserted ${alerts.length} alerts`);

    // Create users with properly hashed passwords
    for (const userData of users) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      // Set permissions based on role
      let permissions = {};
      
      if (userData.role === 'admin') {
        permissions = {
          canViewReports: true,
          canGenerateReports: true,
          canManageAlerts: true,
          canEditBanks: true,
          canApproveData: true,
          canManageUsers: true,
          canViewAdminPanel: true,
        };
      } else if (userData.role === 'analyst') {
        permissions = {
          canViewReports: true,
          canGenerateReports: true,
          canManageAlerts: true,
          canEditBanks: false,
          canApproveData: false,
          canManageUsers: false,
          canViewAdminPanel: false,
        };
      } else {
        permissions = {
          canViewReports: true,
          canGenerateReports: false,
          canManageAlerts: false,
          canEditBanks: false,
          canApproveData: false,
          canManageUsers: false,
          canViewAdminPanel: false,
        };
      }
      
      const user = new User({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        department: userData.department,
        position: userData.position,
        role: userData.role,
        permissions,
      });
      
      await user.save();
      console.log(`✅ Created user: ${userData.email} (${userData.role})`);
      
      // Verify the password works
      const verify = await bcrypt.compare(userData.password, hashedPassword);
      console.log(`   ✓ Password verification: ${verify ? 'PASSED' : 'FAILED'}`);
    }

    console.log('\n' + '='.repeat(50));
    console.log('🎉 DATABASE SEEDED SUCCESSFULLY!');
    console.log('='.repeat(50));
    console.log('\n📝 LOGIN CREDENTIALS:');
    console.log('   ⚙️  Admin:        admin@esg.com     / admin123');
    console.log('   🔐 Risk:          risk@esg.com      / risk123');
    console.log('   🌱 ESG:           esg@esg.com       / esg123');
    console.log('   👔 Executive:     exec@esg.com      / exec123');
    console.log('\n📊 USER ROLES & PERMISSIONS:');
    console.log('   • Admin    - Full system access, Admin Panel, User Management');
    console.log('   • Analyst  - View/generate reports, manage alerts');
    console.log('   • Viewer   - Read-only access');
    console.log('\n🏦 BANKS SEEDED:');
    console.log(`   • ${banks.length} banks with ESG scores and financial metrics`);
    console.log('   • 3 active alerts for testing');
    console.log('\n✅ Ready to use! Start the app with: npm run dev');
    console.log('='.repeat(50));
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seed();