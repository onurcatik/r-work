export const authFixtures = {
  registerClient: {
    firstName: "Test",
    lastName: "Client",
    email: "test.client@example.com",
    password: "Secure123"
  },
  registerFreelancer: {
    firstName: "Test",
    lastName: "Freelancer",
    email: "test.freelancer@example.com",
    password: "Secure123"
  },
  login: {
    email: "test.client@example.com",
    password: "Secure123"
  }
};

export const proposalFixtures = {
  create: {
    projectId: "664000000000000000000001",
    price: 3200,
    deliveryDays: 21,
    coverLetter: "Projeyi iki milestone ile teslim edecegim.",
    milestonePlan: [
      {
        title: "UX wireframes",
        description: "Ana dashboard akislari",
        amount: 1200,
        dueDate: "2026-05-10T00:00:00.000Z"
      },
      {
        title: "Build and QA",
        description: "MERN implementasyonu ve test",
        amount: 2000,
        dueDate: "2026-05-24T00:00:00.000Z"
      }
    ]
  }
};

export const contractFixtures = {
  submitDelivery: {
    note: "Ilk milestone taslaklari yuklendi.",
    fileIds: ["66f000000000000000000001"]
  },
  requestRevision: {
    reason: "Grafik ozet kartlarinda ek KPI istiyoruz."
  }
};

export const paymentFixtures = {
  checkout: {
    contractId: "667000000000000000000001",
    amount: 1000
  },
  webhookSuccess: {
    paymentId: "668000000000000000000001",
    providerReference: "pi_demo_payment_001",
    eventType: "payment_succeeded"
  }
};

export const disputeFixtures = {
  create: {
    contractId: "667000000000000000000001",
    paymentId: "668000000000000000000001",
    reason: "scope_mismatch",
    description: "Teslim kapsaminda anlasilan raporlama modulu eksik."
  }
};

export const reviewFixtures = {
  create: {
    contractId: "667000000000000000000001",
    revieweeId: "660000000000000000000002",
    rating: 5,
    comment: "Iletisim ve teslim kalitesi cok iyiydi.",
    privateFeedback: "Bir sonraki is icin yine davet etmek isterim."
  }
};
