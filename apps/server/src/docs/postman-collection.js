export const postmanCollection = {
  info: {
    name: "Freelancer Marketplace API",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  item: [
    {
      name: "Auth Register",
      request: {
        method: "POST",
        header: [{ key: "Content-Type", value: "application/json" }],
        url: "{{baseUrl}}/auth/register",
        body: {
          mode: "raw",
          raw: JSON.stringify(
            {
              firstName: "Ada",
              lastName: "Lovelace",
              email: "ada@example.com",
              password: "Secure123"
            },
            null,
            2
          )
        }
      }
    },
    {
      name: "Project Search",
      request: {
        method: "GET",
        url: "{{baseUrl}}/projects?search=marketplace&page=1&limit=10"
      }
    },
    {
      name: "Proposal Create",
      request: {
        method: "POST",
        header: [{ key: "Authorization", value: "Bearer {{accessToken}}" }],
        url: "{{baseUrl}}/proposals",
        body: {
          mode: "raw",
          raw: JSON.stringify(
            {
              projectId: "replace-project-id",
              price: 1200,
              deliveryDays: 14,
              coverLetter: "I can deliver this workflow quickly.",
              milestonePlan: [
                { title: "Discovery", amount: 400 },
                { title: "Implementation", amount: 800 }
              ]
            },
            null,
            2
          )
        }
      }
    }
  ],
  variable: [{ key: "baseUrl", value: "http://localhost:5000/api/v1" }]
};
