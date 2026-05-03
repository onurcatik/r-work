export const DEMO_IDS = {
  clientUser: "660000000000000000000001",
  freelancerUser: "660000000000000000000002",
  unverifiedClientUser: "660000000000000000000003",
  agencyOwnerUser: "660000000000000000000004",
  agencyMemberUser: "660000000000000000000005",
  adminUser: "660000000000000000000006",
  superAdminUser: "660000000000000000000007",
  designCategory: "661000000000000000000001",
  webDevCategory: "661000000000000000000002",
  marketingCategory: "661000000000000000000003",
  mobileAppsCategory: "661000000000000000000004",
  aiServicesCategory: "661000000000000000000005",
  writingCategory: "661000000000000000000006",
  businessCategory: "661000000000000000000007",
  frontendCategory: "661000000000000000000008",
  backendCategory: "661000000000000000000009",
  fullStackCategory: "661000000000000000000010",
  wordpressCategory: "661000000000000000000011",
  figmaSkill: "662000000000000000000001",
  reactSkill: "662000000000000000000002",
  seoSkill: "662000000000000000000003",
  javascriptSkill: "662000000000000000000004",
  aiSkill: "662000000000000000000005",
  agency: "663000000000000000000001",
  freelancerProfile: "663000000000000000000010",
  clientProfile: "663000000000000000000011",
  unverifiedClientProfile: "663000000000000000000012",
  project: "664000000000000000000001",
  projectTwo: "664000000000000000000002",
  projectThree: "664000000000000000000003",
  gig: "665000000000000000000001",
  gigTwo: "665000000000000000000002",
  proposal: "666000000000000000000001",
  proposalTwo: "666000000000000000000002",
  proposalThree: "666000000000000000000003",
  contract: "667000000000000000000001",
  contractTwo: "667000000000000000000002",
  payment: "668000000000000000000001",
  paymentTwo: "668000000000000000000002",
  wallet: "669000000000000000000001",
  thread: "66a000000000000000000001",
  message: "66b000000000000000000001",
  review: "66c000000000000000000001",
  gigComment: "66c100000000000000000001",
  freelancerComment: "66c100000000000000000002",
  categoryComment: "66c100000000000000000003",
  report: "66d000000000000000000001"
};

export const buildDemoSeedData = ({
  passwordHash = "replace-with-bcrypt-hash-for-Secure123"
} = {}) => ({
  users: [
    {
      _id: DEMO_IDS.clientUser,
      firstName: "Aylin",
      lastName: "Kaya",
      username: "aylinkaya",
      email: "client.demo@example.com",
      passwordHash,
      role: "user",
      roles: ["user"],
      profileType: "client",
      accountStatus: "active",
      status: "active",
      isVerified: true
    },
    {
      _id: DEMO_IDS.freelancerUser,
      firstName: "Deniz",
      lastName: "Yilmaz",
      username: "denizy",
      email: "freelancer.demo@example.com",
      passwordHash,
      role: "user",
      roles: ["user"],
      profileType: "freelancer",
      accountStatus: "active",
      status: "active",
      isVerified: true
    },
    {
      _id: DEMO_IDS.unverifiedClientUser,
      firstName: "Lara",
      lastName: "Stone",
      username: "larastone",
      email: "client.unverified@example.com",
      passwordHash,
      role: "user",
      roles: ["user"],
      profileType: "client",
      accountStatus: "active",
      status: "active",
      isVerified: false
    },
    {
      _id: DEMO_IDS.agencyOwnerUser,
      firstName: "Mert",
      lastName: "Demir",
      username: "mertagency",
      email: "agency.demo@example.com",
      passwordHash,
      role: "user",
      roles: ["user"],
      profileType: "agency",
      accountStatus: "active",
      status: "active",
      isVerified: true
    },
    {
      _id: DEMO_IDS.adminUser,
      firstName: "Selin",
      lastName: "Admin",
      username: "selinadmin",
      email: "admin.demo@example.com",
      passwordHash,
      role: "user",
      roles: ["user"],
      profileType: "client",
      accountStatus: "active",
      status: "active",
      isVerified: true
    },
    {
      _id: DEMO_IDS.superAdminUser,
      firstName: "Kerem",
      lastName: "Root",
      username: "keremroot",
      email: "superadmin.demo@example.com",
      passwordHash,
      role: "user",
      roles: ["user"],
      profileType: "client",
      accountStatus: "active",
      status: "active",
      isVerified: true
    }
  ],
  categories: [
    {
      _id: DEMO_IDS.designCategory,
      name: "Design",
      slug: "design",
      description: "Brand, UI, UX and creative marketplace services.",
      icon: "🎨",
      type: "general",
      sortOrder: 1,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.webDevCategory,
      name: "Web Development",
      slug: "web-development",
      description: "Frontend, backend and full-stack freelance work.",
      icon: "💻",
      type: "general",
      sortOrder: 2,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.marketingCategory,
      name: "Marketing",
      slug: "marketing",
      description: "Growth, SEO, content and performance campaigns.",
      icon: "📈",
      type: "general",
      sortOrder: 6,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.mobileAppsCategory,
      name: "Mobile Apps",
      slug: "mobile-apps",
      description: "iOS, Android and cross-platform app services.",
      icon: "📱",
      type: "general",
      sortOrder: 3,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.aiServicesCategory,
      name: "AI Services",
      slug: "ai-services",
      description: "Chatbots, automation and applied AI delivery.",
      icon: "🤖",
      type: "general",
      sortOrder: 4,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.writingCategory,
      name: "Writing",
      slug: "writing",
      description: "Copywriting, technical writing and documentation.",
      icon: "✍️",
      type: "general",
      sortOrder: 5,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.businessCategory,
      name: "Business",
      slug: "business",
      description: "Virtual assistance, ops and business support.",
      icon: "💼",
      type: "general",
      sortOrder: 7,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.frontendCategory,
      name: "Frontend",
      slug: "frontend",
      description: "React, Vue and responsive interface implementation.",
      icon: "🖥️",
      type: "service",
      parentId: DEMO_IDS.webDevCategory,
      sortOrder: 1,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.backendCategory,
      name: "Backend",
      slug: "backend",
      description: "APIs, databases and server-side engineering.",
      icon: "🗄️",
      type: "service",
      parentId: DEMO_IDS.webDevCategory,
      sortOrder: 2,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.fullStackCategory,
      name: "Full-Stack",
      slug: "full-stack",
      description: "End-to-end product and platform delivery.",
      icon: "🧩",
      type: "service",
      parentId: DEMO_IDS.webDevCategory,
      sortOrder: 3,
      isActive: true,
      status: "active"
    },
    {
      _id: DEMO_IDS.wordpressCategory,
      name: "WordPress",
      slug: "wordpress",
      description: "Themes, plugins and CMS customization.",
      icon: "📝",
      type: "service",
      parentId: DEMO_IDS.webDevCategory,
      sortOrder: 4,
      isActive: true,
      status: "active"
    }
  ],
  skills: [
    {
      _id: DEMO_IDS.figmaSkill,
      name: "Figma",
      slug: "figma",
      category: DEMO_IDS.designCategory,
      status: "active"
    },
    {
      _id: DEMO_IDS.reactSkill,
      name: "React",
      slug: "react",
      category: DEMO_IDS.webDevCategory,
      status: "active"
    },
    {
      _id: DEMO_IDS.seoSkill,
      name: "SEO",
      slug: "seo",
      category: DEMO_IDS.marketingCategory,
      status: "active"
    },
    {
      _id: DEMO_IDS.javascriptSkill,
      name: "JavaScript",
      slug: "javascript",
      category: DEMO_IDS.webDevCategory,
      status: "active"
    },
    {
      _id: DEMO_IDS.aiSkill,
      name: "AI Chatbot",
      slug: "ai-chatbot",
      category: DEMO_IDS.aiServicesCategory,
      status: "active"
    }
  ],
  profiles: [
    {
      _id: DEMO_IDS.freelancerProfile,
      user: DEMO_IDS.freelancerUser,
      profileType: "freelancer",
      title: "MERN Marketplace Specialist",
      headline: "Gig-first product design and full-stack delivery",
      bio: "Fiverr ve Bionluk hissini modern MERN mimarisiyle kuran, satis odakli marketplace arayuzlerinde uzman freelancer.",
      overview: "Gig vitrinleri, checkout, escrow akislari ve rol bazli dashboard deneyimlerinde odakli calisir.",
      location: "Istanbul",
      skills: ["React", "Node.js", "MongoDB", "SEO"],
      skillRefs: [DEMO_IDS.reactSkill, DEMO_IDS.seoSkill],
      hourlyRate: 55,
      availabilityStatus: "available",
      completionScore: 92,
      profileCompletionScore: 92,
      ratingAverage: 4.9,
      successScore: 97,
      completedJobs: 42,
      responseTimeHours: 1,
      totalEarnings: 18750,
      badges: ["top_rated", "identity_verified", "payment_verified"],
      verification: {
        paymentVerified: true,
        identityVerified: true,
        companyVerified: false
      },
      portfolio: [
        {
          title: "Freelance Marketplace Redesign",
          description: "Gig-first discovery, seller profile and secure checkout redesign.",
          url: "https://example.com/case-study/gig-marketplace"
        }
      ],
      languages: [
        {
          name: "Turkish",
          proficiency: "native"
        },
        {
          name: "English",
          proficiency: "professional"
        }
      ],
      status: "active"
    },
    {
      _id: DEMO_IDS.clientProfile,
      user: DEMO_IDS.clientUser,
      profileType: "client",
      title: "Nova Commerce",
      companyName: "Nova Commerce",
      industry: "SaaS",
      location: "London",
      totalSpend: 5400,
      publishedProjectsCount: 6,
      averageFreelancerRating: 4.8,
      verification: {
        paymentVerified: true,
        identityVerified: true,
        companyVerified: true
      },
      status: "active"
    },
    {
      _id: DEMO_IDS.unverifiedClientProfile,
      user: DEMO_IDS.unverifiedClientUser,
      profileType: "client",
      title: "Bluebird Studio",
      companyName: "Bluebird Studio",
      industry: "Education",
      location: "Austin",
      totalSpend: 0,
      publishedProjectsCount: 2,
      averageFreelancerRating: 0,
      verification: {
        paymentVerified: false,
        identityVerified: false,
        companyVerified: false
      },
      status: "active"
    }
  ],
  freelancerProfiles: [
    {
      user: DEMO_IDS.freelancerUser,
      professionalTitle: "Full Stack React Developer",
      overview: "MERN stack ve dashboard odakli pazar yeri projelerinde uzman.",
      skills: ["React", "Node.js", "MongoDB"],
      skillRefs: [DEMO_IDS.reactSkill],
      hourlyRate: 45,
      metrics: {
        successScore: 92,
        averageRating: 4.8,
        completedJobs: 17
      },
      status: "active"
    }
  ],
  clientProfiles: [
    {
      user: DEMO_IDS.clientUser,
      companyName: "Nova Commerce",
      industry: "SaaS",
      description: "B2B yazilim sirketi",
      verification: {
        paymentVerified: true,
        identityVerified: true
      },
      totalSpend: 5400,
      status: "active"
    },
    {
      user: DEMO_IDS.unverifiedClientUser,
      companyName: "Bluebird Studio",
      industry: "Education",
      description: "Erken asamada urun dogrulamasi yapan startup",
      verification: {
        paymentVerified: false,
        identityVerified: false
      },
      totalSpend: 0,
      status: "active"
    }
  ],
  agencies: [
    {
      _id: DEMO_IDS.agency,
      owner: DEMO_IDS.agencyOwnerUser,
      name: "Pixel Forge",
      slug: "pixel-forge",
      overview: "UI/UX ve growth odakli butik ekip",
      members: [
        {
          user: DEMO_IDS.agencyOwnerUser,
          role: "owner",
          permissions: ["team:manage"]
        },
        {
          user: DEMO_IDS.agencyMemberUser,
          role: "designer",
          permissions: ["profile:manage:self"]
        }
      ],
      status: "active"
    }
  ],
  projects: [
    {
      _id: DEMO_IDS.project,
      client: DEMO_IDS.clientUser,
      title: "Frontend task tracker app with HTML, CSS and JavaScript",
      summary: "Low-budget custom job for a clean task tracker with local storage and responsive UI.",
      description: "Need a lightweight task tracker app built with plain HTML, CSS and JavaScript. The UI should feel clean and modern, support add/edit/delete actions, localStorage persistence, mobile responsiveness and simple status filters for pending and completed tasks. Please keep the code readable because this will be used in an educational portfolio project.",
      category: "AI Services",
      categoryRef: DEMO_IDS.aiServicesCategory,
      skills: ["HTML", "CSS", "JavaScript"],
      skillRefs: [DEMO_IDS.javascriptSkill],
      requirements: [
        "Use vanilla JavaScript without a framework",
        "Persist tasks in localStorage",
        "Responsive layout for mobile and desktop"
      ],
      deliverables: [
        "Working task tracker UI",
        "Clean source code with comments where needed",
        "Short README for setup and usage"
      ],
      budgetType: "fixed",
      fixedPrice: 180,
      budgetRange: {
        min: 180,
        max: 180,
        currency: "USD"
      },
      deliveryDays: 5,
      projectDuration: "Less than 1 week",
      experienceLevel: "entry",
      proposalCount: 7,
      proposalsRange: {
        min: 5,
        max: 10,
        label: "5 to 10"
      },
      connectsRequired: 6,
      paymentVerified: true,
      locationPreference: {
        country: "United Kingdom",
        timezone: "Europe/London",
        isWorldwide: true
      },
      clientSnapshot: {
        paymentVerified: true,
        clientProfileId: DEMO_IDS.clientProfile,
        totalSpend: 5400,
        averageRating: 4.8,
        totalProjects: 6
      },
      clientStats: {
        ratingAverage: 4.8,
        reviewCount: 18,
        country: "United Kingdom",
        city: "London",
        localTime: "10:45 AM",
        hireRate: 78,
        openJobs: 2,
        totalSpent: 5400,
        totalHires: 12,
        activeHires: 2,
        memberSince: "2021-03-10T00:00:00.000Z",
        phoneVerified: true,
        paymentVerified: true
      },
      clientRecentHistory: [
        {
          title: "Landing page refresh for SaaS signup funnel",
          workDate: "2026-02-14T00:00:00.000Z",
          contractType: "Fixed price",
          amount: 620,
          clientToFreelancerRating: 5,
          freelancerToClientRating: 5,
          feedback: "Excellent communication and fast delivery. The freelancer kept the scope under control and the handoff was very clean."
        },
        {
          title: "CRM dashboard widget cleanup",
          workDate: "2025-12-02T00:00:00.000Z",
          contractType: "Hourly",
          amount: 980,
          clientToFreelancerRating: 4,
          freelancerToClientRating: 5,
          feedback: "Requirements were clear and approvals happened quickly, which helped keep the timeline on track."
        }
      ],
      activity: {
        interviewingCount: 3,
        invitesSentCount: 4,
        unansweredInvitesCount: 1,
        lastViewedByClientAt: new Date().toISOString()
      },
      publishedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      status: "open",
      moderationFlags: {
        spamScore: 0,
        qualityScore: 86,
        isFlagged: false
      }
    },
    {
      _id: DEMO_IDS.projectTwo,
      client: DEMO_IDS.unverifiedClientUser,
      title: "AI chatbot for customer support knowledge base",
      summary: "Need an hourly freelancer to ship an AI chatbot MVP on top of an existing help center.",
      description: "Looking for a freelancer who can wire an AI chatbot into our help center so customers can ask onboarding and billing questions. We need prompt design, retrieval setup, frontend chat widget polish, fallback handling and a clean admin handoff. This is still an early-stage product so speed matters more than a heavy enterprise setup.",
      category: "Web Development",
      categoryRef: DEMO_IDS.webDevCategory,
      skills: ["React", "Node.js", "AI Chatbot"],
      skillRefs: [DEMO_IDS.reactSkill, DEMO_IDS.aiSkill],
      requirements: [
        "Experience shipping production chat interfaces",
        "Basic prompt and retrieval orchestration knowledge",
        "Ability to document setup for a non-technical founder"
      ],
      deliverables: [
        "Chat widget embedded in the site",
        "Starter prompt and retrieval configuration",
        "Admin handoff notes"
      ],
      budgetType: "hourly",
      hourlyMin: 18,
      hourlyMax: 32,
      budgetRange: {
        min: 18,
        max: 32,
        currency: "USD"
      },
      deliveryDays: 14,
      projectDuration: "1 to 3 months",
      experienceLevel: "intermediate",
      proposalCount: 18,
      proposalsRange: {
        min: 15,
        max: 20,
        label: "15 to 20"
      },
      connectsRequired: 10,
      paymentVerified: false,
      locationPreference: {
        country: "United States",
        timezone: "America/Chicago",
        isWorldwide: true
      },
      clientSnapshot: {
        paymentVerified: false,
        clientProfileId: DEMO_IDS.unverifiedClientProfile,
        totalSpend: 0,
        averageRating: 0,
        totalProjects: 2
      },
      clientStats: {
        ratingAverage: 0,
        reviewCount: 0,
        country: "United States",
        city: "Austin",
        localTime: "03:45 AM",
        hireRate: 0,
        openJobs: 1,
        totalSpent: 0,
        totalHires: 0,
        activeHires: 0,
        memberSince: "2026-01-05T00:00:00.000Z",
        phoneVerified: false,
        paymentVerified: false
      },
      clientRecentHistory: [],
      activity: {
        interviewingCount: 5,
        invitesSentCount: 8,
        unansweredInvitesCount: 4,
        lastViewedByClientAt: new Date(Date.now() - 1000 * 60 * 35).toISOString()
      },
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      status: "open",
      moderationFlags: {
        spamScore: 0,
        qualityScore: 81,
        isFlagged: false
      }
    },
    {
      _id: DEMO_IDS.projectThree,
      client: DEMO_IDS.clientUser,
      title: "Design polish for freelancer marketplace job detail page",
      summary: "Draft job request kept in the client workspace until the brief is finalized.",
      description: "Need a designer who can improve information hierarchy, sidebar trust signals and recent history cards on a freelancer marketplace job detail page. This draft stays private until we finalize scope and budget.",
      category: "Design",
      categoryRef: DEMO_IDS.designCategory,
      skills: ["Figma", "Marketplace UX"],
      skillRefs: [DEMO_IDS.figmaSkill],
      requirements: [
        "Strong dashboard and marketplace information architecture",
        "Experience with white-space heavy B2B layouts"
      ],
      deliverables: [
        "Figma file",
        "Responsive annotations",
        "Design QA checklist"
      ],
      budgetType: "fixed",
      fixedPrice: 420,
      budgetRange: {
        min: 420,
        max: 420,
        currency: "USD"
      },
      deliveryDays: 7,
      projectDuration: "Less than 1 month",
      experienceLevel: "expert",
      proposalCount: 0,
      proposalsRange: {
        min: 0,
        max: 0,
        label: "No proposals yet"
      },
      connectsRequired: 8,
      paymentVerified: true,
      locationPreference: {
        country: "United Kingdom",
        timezone: "Europe/London",
        isWorldwide: true
      },
      clientSnapshot: {
        paymentVerified: true,
        clientProfileId: DEMO_IDS.clientProfile,
        totalSpend: 5400,
        averageRating: 4.8,
        totalProjects: 6
      },
      clientStats: {
        ratingAverage: 4.8,
        reviewCount: 18,
        country: "United Kingdom",
        city: "London",
        localTime: "10:45 AM",
        hireRate: 78,
        openJobs: 2,
        totalSpent: 5400,
        totalHires: 12,
        activeHires: 2,
        memberSince: "2021-03-10T00:00:00.000Z",
        phoneVerified: true,
        paymentVerified: true
      },
      clientRecentHistory: [],
      activity: {
        interviewingCount: 0,
        invitesSentCount: 0,
        unansweredInvitesCount: 0,
        lastViewedByClientAt: null
      },
      status: "draft",
      moderationFlags: {
        spamScore: 0,
        qualityScore: 74,
        isFlagged: false
      }
    }
  ],
  gigs: [
    {
      _id: DEMO_IDS.gig,
      freelancer: DEMO_IDS.freelancerUser,
      title: "I will build a production-ready MERN admin panel",
      description: "Responsive, role-based ve API entegre admin panel teslimi.",
      category: "Web Development",
      categoryRef: DEMO_IDS.webDevCategory,
      skills: ["React", "MongoDB"],
      skillRefs: [DEMO_IDS.reactSkill],
      packages: {
        basic: {
          name: "Basic",
          packageType: "basic",
          price: 250,
          deliveryDays: 3,
          revisions: 1,
          featureList: ["Responsive dashboard", "API integration", "Admin auth flow"]
        },
        standard: {
          name: "Standard",
          packageType: "standard",
          price: 520,
          deliveryDays: 5,
          revisions: 2,
          featureList: ["Dashboard + search", "Protected routes", "Seller workspace"]
        },
        premium: {
          name: "Premium",
          packageType: "premium",
          price: 980,
          deliveryDays: 7,
          revisions: 3,
          featureList: ["Full marketplace module", "Checkout flow", "Analytics-ready UI"]
        }
      },
      extras: [
        {
          title: "Fast delivery",
          description: "Move delivery two days earlier.",
          price: 90
        },
        {
          title: "Extra landing section",
          description: "Add one more sales-focused homepage section.",
          price: 60
        }
      ],
      faq: [
        {
          question: "Can you match Fiverr style packaging?",
          answer: "Yes. I can structure the UI around package comparison and conversion flow."
        }
      ],
      ratingAverage: 4.9,
      reviewCount: 18,
      orderCount: 34,
      moderationStatus: "approved",
      status: "active"
    },
    {
      _id: DEMO_IDS.gigTwo,
      freelancer: DEMO_IDS.freelancerUser,
      title: "I will create a high-converting Fiverr-style gig landing page",
      description: "Sales odakli hero alani, kategori bloklari, package karsilastirma ve responsive kart sistemi.",
      category: "Marketing",
      categoryRef: DEMO_IDS.marketingCategory,
      skills: ["SEO", "Figma"],
      skillRefs: [DEMO_IDS.seoSkill, DEMO_IDS.figmaSkill],
      packages: {
        basic: {
          name: "Basic",
          packageType: "basic",
          price: 120,
          deliveryDays: 2,
          revisions: 1,
          featureList: ["Single landing page", "CTA section", "Mobile responsive layout"]
        },
        standard: {
          name: "Standard",
          packageType: "standard",
          price: 240,
          deliveryDays: 4,
          revisions: 2,
          featureList: ["Landing page", "Gig grid", "Freelancer spotlight"]
        },
        premium: {
          name: "Premium",
          packageType: "premium",
          price: 420,
          deliveryDays: 6,
          revisions: 3,
          featureList: ["Landing page", "Checkout UX", "Seller profile polish"]
        }
      },
      ratingAverage: 4.8,
      reviewCount: 11,
      orderCount: 19,
      moderationStatus: "approved",
      status: "active"
    }
  ],
  proposals: [
    {
      _id: DEMO_IDS.proposal,
      project: DEMO_IDS.project,
      freelancer: DEMO_IDS.freelancerUser,
      client: DEMO_IDS.clientUser,
      price: 170,
      deliveryDays: 5,
      coverLetter: "I can build the task tracker with clean vanilla JavaScript, localStorage persistence and a responsive UI that still feels polished.",
      revisionTerms: "Two revision rounds included",
      availabilityNote: "Available immediately",
      milestonePlan: [
        {
          title: "UI and storage setup",
          amount: 70,
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          title: "Filtering, QA and handoff",
          amount: 100,
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      status: "submitted"
    },
    {
      _id: DEMO_IDS.proposalTwo,
      project: DEMO_IDS.projectTwo,
      freelancer: DEMO_IDS.freelancerUser,
      client: DEMO_IDS.unverifiedClientUser,
      price: 28,
      deliveryDays: 14,
      coverLetter: "I can ship a focused AI chatbot MVP with retrieval-backed answers, a clean React widget and a documentation handoff for the founding team.",
      revisionTerms: "One structured revision round",
      availabilityNote: "Can start this week",
      status: "shortlisted"
    },
    {
      _id: DEMO_IDS.proposalThree,
      project: DEMO_IDS.project,
      freelancer: DEMO_IDS.freelancerUser,
      client: DEMO_IDS.clientUser,
      price: 220,
      deliveryDays: 7,
      coverLetter: "Alternative offer kept for reporting examples.",
      status: "rejected"
    }
  ],
  contracts: [
    {
      _id: DEMO_IDS.contract,
      client: DEMO_IDS.clientUser,
      freelancer: DEMO_IDS.freelancerUser,
      gig: DEMO_IDS.gig,
      title: "Fiverr-style marketplace landing page",
      contractType: "gig",
      sourceType: "gig_order",
      paymentType: "fixed",
      budgetSnapshot: {
        amount: 420,
        currency: "USD",
        budgetType: "fixed"
      },
      paymentStatus: "released",
      startedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      status: "completed"
    },
    {
      _id: DEMO_IDS.contractTwo,
      client: DEMO_IDS.clientUser,
      freelancer: DEMO_IDS.freelancerUser,
      project: DEMO_IDS.project,
      title: "B2B Marketplace Dashboard Build",
      contractType: "project",
      sourceType: "project_proposal",
      paymentType: "milestone",
      budgetSnapshot: {
        amount: 1000,
        currency: "USD",
        budgetType: "fixed"
      },
      paymentStatus: "released",
      startedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      status: "completed"
    }
  ],
  payments: [
    {
      _id: DEMO_IDS.payment,
      contract: DEMO_IDS.contract,
      payer: DEMO_IDS.clientUser,
      payee: DEMO_IDS.freelancerUser,
      client: DEMO_IDS.clientUser,
      freelancer: DEMO_IDS.freelancerUser,
      amount: 420,
      currency: "USD",
      platformCommission: 42,
      freelancerEarnings: 378,
      status: "released",
      escrowStatus: "released",
      provider: "mock_stripe",
      providerReference: "pi_demo_payment_001"
    },
    {
      _id: DEMO_IDS.paymentTwo,
      contract: DEMO_IDS.contractTwo,
      payer: DEMO_IDS.clientUser,
      payee: DEMO_IDS.freelancerUser,
      client: DEMO_IDS.clientUser,
      freelancer: DEMO_IDS.freelancerUser,
      amount: 1000,
      currency: "USD",
      platformCommission: 100,
      freelancerEarnings: 900,
      status: "released",
      escrowStatus: "released",
      provider: "mock_stripe",
      providerReference: "pi_demo_payment_002"
    }
  ],
  wallets: [
    {
      _id: DEMO_IDS.wallet,
      user: DEMO_IDS.freelancerUser,
      currency: "USD",
      pendingBalance: 900,
      availableBalance: 0,
      totalEarnings: 900,
      status: "active"
    }
  ],
  messageThreads: [
    {
      _id: DEMO_IDS.thread,
      conversationId: "project-664000000000000000000001",
      contextType: "project",
      project: DEMO_IDS.project,
      participants: [
        {
          user: DEMO_IDS.clientUser,
          role: "client"
        },
        {
          user: DEMO_IDS.freelancerUser,
          role: "freelancer"
        }
      ],
      status: "active"
    }
  ],
  messages: [
    {
      _id: DEMO_IDS.message,
      conversationId: "project-664000000000000000000001",
      thread: DEMO_IDS.thread,
      project: DEMO_IDS.project,
      sender: DEMO_IDS.clientUser,
      recipientIds: [DEMO_IDS.freelancerUser],
      body: "Takvim ve milestone planini gonderir misin?",
      messageType: "text",
      status: "sent"
    }
  ],
  reviews: [
    {
      _id: DEMO_IDS.review,
      contract: DEMO_IDS.contract,
      reviewer: DEMO_IDS.clientUser,
      reviewee: DEMO_IDS.freelancerUser,
      gig: DEMO_IDS.gig,
      client: DEMO_IDS.clientUser,
      freelancer: DEMO_IDS.freelancerUser,
      rating: 5,
      comment: "Hizmet kapsamı netti, teslimat hızlı ve iletişim çok kuvvetliydi.",
      privateFeedback: "Paket yapılandırması özellikle satış açısından güçlüydü.",
      skillRating: 5,
      communicationRating: 5,
      deliveryRating: 5,
      status: "published"
    }
  ],
  comments: [
    {
      _id: DEMO_IDS.gigComment,
      author: DEMO_IDS.clientUser,
      entityType: "gig",
      entityId: DEMO_IDS.gig,
      body: "Bu hizmet paketi net fiyat, teslim suresi ve kapsam bilgisiyle satin alma kararini kolaylastiriyor.",
      status: "published",
      isVisible: true
    },
    {
      _id: DEMO_IDS.freelancerComment,
      author: DEMO_IDS.clientUser,
      entityType: "freelancer",
      entityId: DEMO_IDS.freelancerProfile,
      body: "Profil guven sinyalleri ve portfolyo anlatimi oldukca acik; yeni gig paketleri icin uygun bir seller.",
      status: "published",
      isVisible: true
    },
    {
      _id: DEMO_IDS.categoryComment,
      author: DEMO_IDS.freelancerUser,
      entityType: "category",
      entityId: DEMO_IDS.webDevCategory,
      body: "Web Development kategorisinde frontend ve full-stack alt kirilimlari iyi ayrismis durumda.",
      status: "published",
      isVisible: true
    }
  ],
  reports: [
    {
      _id: DEMO_IDS.report,
      reporter: DEMO_IDS.freelancerUser,
      entityType: "project",
      entityId: DEMO_IDS.projectTwo,
      reason: "Budget details are too vague for the required AI scope",
      description: "The project is legitimate but should be reviewed because the description asks for production AI setup while the budget and verification signals are still weak.",
      status: "open"
    }
  ]
});
