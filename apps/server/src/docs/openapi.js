const serverUrl = process.env.SWAGGER_SERVER_URL || "http://localhost:5000";

const bearerScheme = {
  bearerAuth: {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT"
  }
};

export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Freelancer Marketplace API",
    version: "1.0.0",
    description:
      "Production-minded MERN marketplace API with modular domain services, role-aware auth and scalable v1 routing."
  },
  servers: [{ url: `${serverUrl}/api/v1` }],
  components: {
    securitySchemes: bearerScheme
  },
  paths: {
    "/auth/register": {
      post: {
        summary: "Register a public user",
        tags: ["Auth"],
        requestBody: { required: true },
        responses: {
          201: { description: "Account created" },
          409: { description: "Email already exists" }
        }
      }
    },
    "/auth/login": {
      post: {
        summary: "Login user",
        tags: ["Auth"],
        requestBody: { required: true },
        responses: {
          200: { description: "Logged in" },
          401: { description: "Invalid credentials" }
        }
      }
    },
    "/auth/refresh": {
      post: {
        summary: "Rotate refresh token",
        tags: ["Auth"],
        requestBody: { required: true },
        responses: {
          200: { description: "Session refreshed" },
          401: { description: "Refresh token invalid" }
        }
      }
    },
    "/projects": {
      get: {
        summary: "List projects",
        tags: ["Projects"],
        responses: { 200: { description: "Project list" } }
      },
      post: {
        summary: "Create project",
        tags: ["Projects"],
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Project created" } }
      }
    },
    "/gigs": {
      get: {
        summary: "List gigs",
        tags: ["Gigs"],
        responses: { 200: { description: "Gig list" } }
      },
      post: {
        summary: "Create gig",
        tags: ["Gigs"],
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Gig created" } }
      }
    },
    "/proposals": {
      post: {
        summary: "Create proposal",
        tags: ["Proposals"],
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Proposal submitted" } }
      }
    },
    "/payments/webhooks/provider": {
      post: {
        summary: "Handle payment webhooks",
        tags: ["Payments"],
        responses: { 200: { description: "Webhook processed" } }
      }
    }
  }
};
