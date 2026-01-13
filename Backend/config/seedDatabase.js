const mongoose = require('mongoose');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Tender = require('../models/Tender');
const TenderSection = require('../models/TenderSection');

async function seedDatabase() {
  try {
    console.log('🌱 Checking database...');
    
    // Always delete and recreate demo user to ensure correct password
    await User.deleteOne({ email: 'demo@example.com' });
    
    const tenderCount = await Tender.countDocuments();
    if (tenderCount > 0) {
      console.log('🌱 Recreating demo user...');
      // Get existing bidder organization
      const bidderOrg = await Organization.findOne({ organizationName: 'Demo Bidder Corp' });
      if (bidderOrg) {
        await User.create({
          name: 'Demo User',
          email: 'demo@example.com',
          password: 'demo123',
          role: 'BIDDER',
          organizationId: bidderOrg._id,
          isActive: true
        });
        console.log('✅ Demo user recreated successfully');
        console.log('   📧 Email: demo@example.com');
        console.log('   🔑 Password: demo123');
      } else {
        console.log('❌ Bidder organization not found');
      }
      return;
    }

    console.log('🗑️  Clearing existing data...');
    // Clear all existing data for fresh seed
    await User.deleteMany({});
    await Organization.deleteMany({});
    await Tender.deleteMany({});
    await TenderSection.deleteMany({});

    console.log('🌱 Seeding database...');

    // Create Organizations
    const orgs = await Organization.insertMany([
      {
        organizationName: 'Tech Solutions Inc',
        organizationType: 'AUTHORITY',
        industryDomain: 'Technology',
        country: 'USA'
      },
      {
        organizationName: 'Healthcare Systems Ltd',
        organizationType: 'AUTHORITY',
        industryDomain: 'Healthcare',
        country: 'UK'
      },
      {
        organizationName: 'Finance Corp',
        organizationType: 'AUTHORITY',
        industryDomain: 'Other',
        country: 'USA'
      },
      {
        organizationName: 'Global Infrastructure',
        organizationType: 'AUTHORITY',
        industryDomain: 'Transportation',
        country: 'India'
      },
      {
        organizationName: 'Smart City Projects',
        organizationType: 'AUTHORITY',
        industryDomain: 'Government',
        country: 'Singapore'
      },
      {
        organizationName: 'Energy Solutions',
        organizationType: 'AUTHORITY',
        industryDomain: 'Energy',
        country: 'Germany'
      },
      {
        organizationName: 'Demo Bidder Corp',
        organizationType: 'BIDDER',
        industryDomain: 'Technology',
        country: 'USA'
      }
    ]);

    // Create Demo User (password will be hashed by model's pre-save hook)
    await User.create({
      name: 'Demo User',
      email: 'demo@example.com',
      password: 'demo123',
      role: 'BIDDER',
      organizationId: orgs[6]._id,
      isActive: true
    });

    // Create Sample Tenders
    const tenders = await Tender.insertMany([
      {
        title: 'Enterprise Cloud Infrastructure Migration',
        description: 'Migrate on-premise infrastructure to cloud platform with high availability requirements',
        organizationId: orgs[0]._id,
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-15'),
        closedAt: new Date('2024-03-15'),
        estimatedValue: 500000,
        tags: ['Cloud', 'Infrastructure', 'Migration', 'AWS']
      },
      {
        title: 'Hospital Management System Development',
        description: 'Develop comprehensive hospital management system with patient records, appointment scheduling',
        organizationId: orgs[1]._id,
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-10'),
        closedAt: new Date('2024-04-10'),
        estimatedValue: 750000,
        tags: ['Healthcare', 'Software', 'Database', 'Security']
      },
      {
        title: 'Banking Mobile App Redesign',
        description: 'Redesign and rebuild mobile banking application with enhanced security features',
        organizationId: orgs[2]._id,
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-20'),
        closedAt: new Date('2024-03-20'),
        estimatedValue: 300000,
        tags: ['Mobile', 'Banking', 'Security', 'UX']
      },
      {
        title: 'Smart City IoT Platform',
        description: 'Build IoT platform for smart city management including traffic, utilities, and public services',
        organizationId: orgs[4]._id,
        status: 'PUBLISHED',
        publishedAt: new Date('2024-02-01'),
        closedAt: new Date('2024-05-01'),
        estimatedValue: 1200000,
        tags: ['IoT', 'Smart City', 'Platform', 'Real-time']
      },
      {
        title: 'Bridge Construction Project',
        description: 'Construction of 2km bridge with modern engineering standards and safety requirements',
        organizationId: orgs[3]._id,
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-05'),
        closedAt: new Date('2024-06-05'),
        estimatedValue: 5000000,
        tags: ['Construction', 'Infrastructure', 'Engineering']
      },
      {
        title: 'Renewable Energy Management System',
        description: 'Develop energy management system for solar and wind power plants with predictive analytics',
        organizationId: orgs[5]._id,
        status: 'PUBLISHED',
        publishedAt: new Date('2024-02-10'),
        closedAt: new Date('2024-04-30'),
        estimatedValue: 450000,
        tags: ['Energy', 'Renewable', 'Analytics', 'IoT']
      }
    ]);

    // Create Tender Sections for each tender
    const sectionTemplates = [
      // Cloud Infrastructure sections
      [
        { sectionName: 'Technical Requirements', content: 'System must support 99.9% uptime with auto-scaling capabilities', complexity: 'High' },
        { sectionName: 'Security Requirements', content: 'Implement SOC 2 compliance with encryption at rest and in transit', complexity: 'High' },
        { sectionName: 'Migration Strategy', content: 'Provide detailed migration plan with minimal downtime', complexity: 'Medium' },
        { sectionName: 'Cost Estimation', content: 'Breakdown of costs including licensing and support', complexity: 'Low' }
      ],
      // Hospital Management sections
      [
        { sectionName: 'System Architecture', content: 'Microservices-based architecture with cloud deployment', complexity: 'High' },
        { sectionName: 'HIPAA Compliance', content: 'Full HIPAA compliance with audit trails', complexity: 'High' },
        { sectionName: 'Integration Requirements', content: 'Integrate with existing medical equipment and systems', complexity: 'Medium' },
        { sectionName: 'Training and Support', content: 'Comprehensive training program for staff', complexity: 'Low' }
      ],
      // Banking App sections
      [
        { sectionName: 'Mobile Platform', content: 'Native iOS and Android apps with shared backend', complexity: 'High' },
        { sectionName: 'Security Features', content: 'Biometric authentication, fraud detection, secure transactions', complexity: 'High' },
        { sectionName: 'User Experience', content: 'Modern, intuitive interface following banking best practices', complexity: 'Medium' },
        { sectionName: 'Testing Strategy', content: 'Comprehensive testing including security and penetration testing', complexity: 'Medium' }
      ],
      // Smart City sections
      [
        { sectionName: 'IoT Architecture', content: 'Scalable IoT platform supporting 100,000+ devices', complexity: 'High' },
        { sectionName: 'Data Analytics', content: 'Real-time analytics with predictive insights', complexity: 'High' },
        { sectionName: 'Integration', content: 'Integration with existing city infrastructure', complexity: 'Medium' },
        { sectionName: 'Maintenance Plan', content: 'Long-term maintenance and support strategy', complexity: 'Low' }
      ],
      // Bridge Construction sections
      [
        { sectionName: 'Engineering Design', content: 'Detailed engineering plans with safety certifications', complexity: 'High' },
        { sectionName: 'Materials', content: 'High-grade construction materials with quality certificates', complexity: 'Medium' },
        { sectionName: 'Timeline', content: '24-month construction timeline with milestones', complexity: 'Low' },
        { sectionName: 'Safety Measures', content: 'Comprehensive safety protocols and risk management', complexity: 'High' }
      ],
      // Energy Management sections
      [
        { sectionName: 'System Design', content: 'Distributed system architecture for energy monitoring', complexity: 'High' },
        { sectionName: 'Predictive Analytics', content: 'ML-based predictive models for energy optimization', complexity: 'High' },
        { sectionName: 'Integration', content: 'Integration with SCADA systems and energy meters', complexity: 'Medium' },
        { sectionName: 'Reporting', content: 'Comprehensive reporting and dashboard features', complexity: 'Low' }
      ]
    ];

    for (let i = 0; i < tenders.length; i++) {
      const sections = sectionTemplates[i].map((section, index) => ({
        tenderId: tenders[i]._id,
        sectionName: section.sectionName,
        sectionOrder: index + 1,
        content: section.content,
        keyPoints: [],
        complexity: section.complexity
      }));
      await TenderSection.insertMany(sections);
    }

    console.log('✅ Database seeded successfully');
    console.log(`   - ${orgs.length} organizations created`);
    console.log(`   - 1 demo user created (demo@example.com / demo123)`);
    console.log(`   - ${tenders.length} tenders created`);
    console.log(`   - ${sectionTemplates.flat().length} tender sections created`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

module.exports = seedDatabase;
