// In-memory data store for development without MongoDB
const bcrypt = require('bcrypt');

class InMemoryDB {
  constructor() {
    this.users = [];
    this.organizations = [];
    this.tenders = [];
    this.tenderSections = [];
    this.proposals = [];
    this.proposalSections = [];
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    // Create organizations
    this.organizations = [
      {
        _id: '1',
        organizationName: 'City Council',
        industryDomain: 'Government',
        contactEmail: 'contact@citycouncil.gov'
      },
      {
        _id: '2',
        organizationName: 'Regional Hospital',
        industryDomain: 'Healthcare',
        contactEmail: 'admin@regionalhospital.com'
      },
      {
        _id: '3',
        organizationName: 'State Energy Department',
        industryDomain: 'Energy',
        contactEmail: 'info@stateenergy.gov'
      },
      {
        _id: '4',
        organizationName: 'University Board',
        industryDomain: 'Education',
        contactEmail: 'board@university.edu'
      },
      {
        _id: '5',
        organizationName: 'Metro Authority',
        industryDomain: 'Transportation',
        contactEmail: 'contact@metroauthority.com'
      },
      {
        _id: '6',
        organizationName: 'Municipal Corporation',
        industryDomain: 'Utilities',
        contactEmail: 'info@municipal.gov'
      },
      {
        _id: '7',
        organizationName: 'TechVision Systems',
        industryDomain: 'Technology',
        contactEmail: 'info@techvision.com'
      }
    ];

    // Create users
    const hashedPassword = await bcrypt.hash('demo123', 10);
    this.users = [
      {
        _id: 'user1',
        name: 'Demo User',
        email: 'demo@example.com',
        password: hashedPassword,
        role: 'BIDDER',
        organizationId: '7',
        isActive: true
      }
    ];

    // Create tenders
    const now = Date.now();
    this.tenders = [
      {
        _id: 'tender1',
        title: 'Smart City Infrastructure Modernization',
        description: 'Comprehensive infrastructure upgrade project including IoT sensors, smart lighting, and traffic management systems',
        organizationId: '1',
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-15'),
        closedAt: new Date(now + 18 * 24 * 60 * 60 * 1000),
        estimatedValue: '$5.2M',
        tags: ['IoT', 'Infrastructure', 'Smart City'],
        createdAt: new Date()
      },
      {
        _id: 'tender2',
        title: 'Healthcare IT System Upgrade',
        description: 'Complete overhaul of hospital management system with cloud integration and mobile applications',
        organizationId: '2',
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-14'),
        closedAt: new Date(now + 23 * 24 * 60 * 60 * 1000),
        estimatedValue: '$3.8M',
        tags: ['Healthcare', 'Cloud', 'Mobile'],
        createdAt: new Date()
      },
      {
        _id: 'tender3',
        title: 'Renewable Energy Installation Project',
        description: 'Solar panel installation across municipal buildings with grid integration and monitoring systems',
        organizationId: '3',
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-12'),
        closedAt: new Date(now + 13 * 24 * 60 * 60 * 1000),
        estimatedValue: '$8.5M',
        tags: ['Solar', 'Renewable', 'Green Energy'],
        createdAt: new Date()
      },
      {
        _id: 'tender4',
        title: 'Education Platform Development',
        description: 'Development of comprehensive e-learning platform with AI-powered personalization',
        organizationId: '4',
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-10'),
        closedAt: new Date(now + 28 * 24 * 60 * 60 * 1000),
        estimatedValue: '$2.1M',
        tags: ['Education', 'AI', 'E-Learning'],
        createdAt: new Date()
      },
      {
        _id: 'tender5',
        title: 'Transportation Management System',
        description: 'Integrated public transport management with real-time tracking and payment systems',
        organizationId: '5',
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-08'),
        closedAt: new Date(now + 21 * 24 * 60 * 60 * 1000),
        estimatedValue: '$6.7M',
        tags: ['Transport', 'Real-time', 'Payment'],
        createdAt: new Date()
      },
      {
        _id: 'tender6',
        title: 'Water Treatment Plant Modernization',
        description: 'Upgrade of water treatment facilities with automated monitoring and quality control',
        organizationId: '6',
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-05'),
        closedAt: new Date(now + 15 * 24 * 60 * 60 * 1000),
        estimatedValue: '$4.3M',
        tags: ['Water', 'Automation', 'Quality Control'],
        createdAt: new Date()
      }
    ];

    // Create tender sections
    this.tenderSections = [
      {
        _id: 'section1',
        tenderId: 'tender1',
        sectionName: 'Executive Summary',
        sectionOrder: 1,
        content: 'This tender outlines the comprehensive requirements for modernizing the city\'s core infrastructure systems. The authority seeks qualified bidders with demonstrated expertise in smart city technologies to deliver integrated solutions that enhance urban services, improve sustainability, and provide better quality of life for citizens.\n\nThe project encompasses multiple subsystems including intelligent transportation, energy management, waste management, and public safety infrastructure. Bidders must demonstrate technical capabilities, financial stability, and proven track record in similar large-scale urban projects.',
        keyPoints: ['Smart city expertise required', 'Multiple integrated subsystems', 'Proven track record needed'],
        complexity: 'Medium'
      },
      {
        _id: 'section2',
        tenderId: 'tender1',
        sectionName: 'Scope of Work',
        sectionOrder: 2,
        content: 'The successful bidder will be responsible for:\n\n1. Design and implementation of IoT sensor networks across 500+ locations\n2. Integration with existing municipal systems and databases\n3. Development of centralized monitoring and control platform\n4. Installation of smart lighting systems in 250 street locations\n5. Deployment of intelligent traffic management systems at 75 intersections\n6. Implementation of smart waste management solutions for 1000+ bins\n7. Training of municipal staff and knowledge transfer\n8. Three-year maintenance and support contract\n\nAll work must comply with international standards (ISO 27001, ISO 9001) and local regulations.',
        keyPoints: ['500+ IoT sensor locations', '250 smart lighting installations', '75 traffic systems', '1000+ waste bins', '3-year support contract'],
        complexity: 'High'
      },
      {
        _id: 'section3',
        tenderId: 'tender1',
        sectionName: 'Technical Specifications',
        sectionOrder: 3,
        content: 'Technical Requirements:\n\n• IoT Platform: Cloud-native architecture with 99.9% uptime SLA\n• Connectivity: LoRaWAN, NB-IoT, or equivalent low-power wide-area network\n• Security: End-to-end encryption, role-based access control, SOC 2 compliance\n• Scalability: Must support 10,000+ connected devices with expansion capability\n• Integration: RESTful APIs for third-party system integration\n• Analytics: Real-time data processing with machine learning capabilities\n• Mobile App: Native iOS and Android applications for field operations\n• Dashboard: Web-based control center with customizable widgets\n• Data Storage: Minimum 5-year historical data retention\n• Backup: Automated daily backups with disaster recovery plan',
        keyPoints: ['99.9% uptime SLA', 'SOC 2 compliance', '10,000+ device support', 'ML capabilities', '5-year data retention'],
        complexity: 'Very High'
      },
      {
        _id: 'section4',
        tenderId: 'tender1',
        sectionName: 'Eligibility Criteria',
        sectionOrder: 4,
        content: 'Bidders must meet the following minimum qualifications:\n\n1. Company Registration: Minimum 5 years of operation in relevant field\n2. Financial Capacity: Annual turnover of minimum $10 million\n3. Technical Experience: Successfully completed at least 3 smart city projects of similar scale\n4. Certifications: ISO 9001, ISO 27001, or equivalent quality and security certifications\n5. Team Expertise: Dedicated team with certified professionals in IoT, cloud computing, and urban systems\n6. References: Provide minimum 3 client references from government or municipal projects\n7. Local Presence: Establish local office within 3 months of contract award\n8. Financial Instruments: Ability to provide performance bond and insurance coverage',
        keyPoints: ['5 years experience', '$10M annual turnover', '3 similar projects', 'ISO certifications', '3 government references'],
        complexity: 'High'
      }
    ];

    this.initialized = true;
    console.log('✅ In-memory database initialized');
  }

  getOrganizationById(id) {
    return this.organizations.find(o => o._id === id);
  }

  getUserByEmail(email) {
    return this.users.find(u => u.email === email);
  }

  getUserById(id) {
    return this.users.find(u => u._id === id);
  }

  getTenders(query = {}) {
    let results = [...this.tenders];
    
    if (query.status) {
      results = results.filter(t => t.status === query.status);
    }
    
    return results;
  }

  getTenderById(id) {
    return this.tenders.find(t => t._id === id);
  }

  getTenderSections(tenderId) {
    return this.tenderSections
      .filter(s => s.tenderId === tenderId)
      .sort((a, b) => a.sectionOrder - b.sectionOrder);
  }

  getProposals(organizationId) {
    return this.proposals.filter(p => p.bidderOrgId === organizationId);
  }

  createProposal(data) {
    const proposal = {
      ...data,
      _id: 'proposal_' + Date.now(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.proposals.push(proposal);
    return proposal;
  }

  createProposalSection(data) {
    const section = {
      ...data,
      _id: 'section_' + Date.now() + '_' + Math.random(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.proposalSections.push(section);
    return section;
  }

  getProposalById(id) {
    return this.proposals.find(p => p._id === id);
  }

  getProposalSections(proposalId) {
    return this.proposalSections.filter(s => s.proposalId === proposalId);
  }

  updateProposalSection(id, updates) {
    const index = this.proposalSections.findIndex(s => s._id === id);
    if (index !== -1) {
      this.proposalSections[index] = {
        ...this.proposalSections[index],
        ...updates,
        updatedAt: new Date()
      };
      return this.proposalSections[index];
    }
    return null;
  }

  updateProposal(id, updates) {
    const index = this.proposals.findIndex(p => p._id === id);
    if (index !== -1) {
      this.proposals[index] = {
        ...this.proposals[index],
        ...updates,
        updatedAt: new Date()
      };
      return this.proposals[index];
    }
    return null;
  }
}

module.exports = new InMemoryDB();
