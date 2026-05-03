import mongoose from "mongoose";
import {
  EXPERIENCE_LEVELS,
  PROJECT_BUDGET_TYPES,
  PROJECT_STATUSES,
  PROJECT_VISIBILITIES
} from "../../config/constants.js";
import { createBaseSchema, createRefArrayField } from "../../models/schema.utils.js";

const projectSchema = createBaseSchema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    summary: {
      type: String,
      default: ""
    },
    category: {
      type: String,
      required: true,
      index: true
    },
    subcategory: {
      type: String,
      default: null
    },
    categoryRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null
    },
    skills: {
      type: [String],
      default: [],
      index: true
    },
    requirements: {
      type: [String],
      default: []
    },
    deliverables: {
      type: [String],
      default: []
    },
    skillRefs: createRefArrayField("Skill"),
    budgetType: {
      type: String,
      enum: Object.values(PROJECT_BUDGET_TYPES),
      required: true
    },
    fixedPrice: Number,
    hourlyMin: Number,
    hourlyMax: Number,
    budgetRange: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: "USD"
      }
    },
    deliveryDays: Number,
    projectDuration: String,
    preferredLanguages: {
      type: [String],
      default: []
    },
    experienceLevel: {
      type: String,
      enum: Object.values(EXPERIENCE_LEVELS),
      default: EXPERIENCE_LEVELS.INTERMEDIATE
    },
    visibility: {
      type: String,
      enum: Object.values(PROJECT_VISIBILITIES),
      default: PROJECT_VISIBILITIES.PUBLIC
    },
    locationPreference: {
      country: String,
      timezone: String,
      isWorldwide: {
        type: Boolean,
        default: true
      }
    },
    invitedFreelancers: {
      type: [
        {
          freelancer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
          },
          invitedAt: Date,
          message: String
        }
      ],
      default: []
    },
    savedByUsers: createRefArrayField("User"),
    proposalCount: {
      type: Number,
      default: 0
    },
    saveCount: {
      type: Number,
      default: 0
    },
    viewCount: {
      type: Number,
      default: 0
    },
    paymentVerified: {
      type: Boolean,
      default: false
    },
    proposalsRange: {
      min: {
        type: Number,
        default: 0
      },
      max: {
        type: Number,
        default: 0
      },
      label: {
        type: String,
        default: ""
      }
    },
    connectsRequired: {
      type: Number,
      default: 0
    },
    activity: {
      interviewingCount: {
        type: Number,
        default: 0
      },
      invitesSentCount: {
        type: Number,
        default: 0
      },
      unansweredInvitesCount: {
        type: Number,
        default: 0
      },
      lastViewedByClientAt: {
        type: Date,
        default: null
      }
    },
    clientSnapshot: {
      paymentVerified: {
        type: Boolean,
        default: false
      },
      clientProfileId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ClientProfile",
        default: null
      },
      totalSpend: {
        type: Number,
        default: 0
      },
      averageRating: {
        type: Number,
        default: 0
      },
      totalProjects: {
        type: Number,
        default: 0
      }
    },
    clientStats: {
      ratingAverage: {
        type: Number,
        default: 0
      },
      reviewCount: {
        type: Number,
        default: 0
      },
      country: {
        type: String,
        default: ""
      },
      city: {
        type: String,
        default: ""
      },
      localTime: {
        type: String,
        default: ""
      },
      hireRate: {
        type: Number,
        default: 0
      },
      openJobs: {
        type: Number,
        default: 0
      },
      totalSpent: {
        type: Number,
        default: 0
      },
      totalHires: {
        type: Number,
        default: 0
      },
      activeHires: {
        type: Number,
        default: 0
      },
      memberSince: {
        type: Date,
        default: null
      },
      phoneVerified: {
        type: Boolean,
        default: false
      },
      paymentVerified: {
        type: Boolean,
        default: false
      }
    },
    clientRecentHistory: {
      type: [
        {
          title: String,
          workDate: Date,
          contractType: String,
          amount: Number,
          clientToFreelancerRating: Number,
          freelancerToClientRating: Number,
          feedback: String
        }
      ],
      default: []
    },
    moderationFlags: {
      spamScore: {
        type: Number,
        default: 0
      },
      qualityScore: {
        type: Number,
        default: 0
      },
      isFlagged: {
        type: Boolean,
        default: false
      }
    },
    publishedAt: Date
  },
  {
    includeStatus: true,
    statusEnum: Object.values(PROJECT_STATUSES),
    defaultStatus: PROJECT_STATUSES.DRAFT
  }
);

projectSchema.index(
  { title: "text", description: "text", category: "text", skills: "text" },
  { name: "project_text_search" }
);
projectSchema.index({ client: 1, status: 1, createdAt: -1 });
projectSchema.index({ categoryRef: 1, status: 1, publishedAt: -1 });
projectSchema.index({ skillRefs: 1, experienceLevel: 1, budgetType: 1 });
projectSchema.index({ status: 1, createdAt: -1, _id: -1 });
projectSchema.index({ "clientStats.country": 1, status: 1, publishedAt: -1 });

projectSchema.pre("save", function syncPublicationDate(next) {
  if (
    [PROJECT_STATUSES.OPEN, PROJECT_STATUSES.INVITING, PROJECT_STATUSES.HIRED].includes(this.status) &&
    !this.publishedAt
  ) {
    this.publishedAt = new Date();
  }

  this.saveCount = this.savedByUsers?.length || this.saveCount || 0;
  next();
});

export const Project = mongoose.model("Project", projectSchema);
