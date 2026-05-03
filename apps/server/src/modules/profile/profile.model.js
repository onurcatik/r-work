import mongoose from "mongoose";
import { BADGE_TYPES, EXPERIENCE_LEVELS, PROFILE_TYPES } from "../../config/constants.js";
import { createBaseSchema, createRefArrayField } from "../../models/schema.utils.js";

const profileSchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },
    agencyRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agency",
      default: null
    },
    profileType: {
      type: String,
      enum: Object.values(PROFILE_TYPES),
      required: true,
      index: true
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      index: true
    },
    title: String,
    headline: String,
    bio: String,
    overview: String,
    companyName: String,
    industry: String,
    website: String,
    location: String,
    timezone: String,
    skills: {
      type: [String],
      default: [],
      index: true
    },
    skillRefs: createRefArrayField("Skill"),
    specialtyCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null
    },
    hourlyRate: Number,
    experienceLevel: {
      type: String,
      enum: Object.values(EXPERIENCE_LEVELS),
      default: EXPERIENCE_LEVELS.INTERMEDIATE
    },
    workPreferences: {
      remoteOnly: {
        type: Boolean,
        default: true
      },
      contractTypes: {
        type: [String],
        default: []
      },
      availabilityHoursPerWeek: {
        type: Number,
        default: 0
      }
    },
    portfolio: {
      type: [
        {
          title: String,
          description: String,
          url: String,
          imageUrl: String,
          category: String
        }
      ],
      default: []
    },
    certifications: {
      type: [
        {
          name: String,
          issuer: String,
          issueDate: Date,
          credentialUrl: String
        }
      ],
      default: []
    },
    education: {
      type: [
        {
          school: String,
          degree: String,
          fieldOfStudy: String,
          startYear: Number,
          endYear: Number
        }
      ],
      default: []
    },
    languages: {
      type: [
        {
          name: String,
          proficiency: String
        }
      ],
      default: []
    },
    availabilityStatus: {
      type: String,
      enum: ["available", "busy", "away"],
      default: "available"
    },
    completionScore: {
      type: Number,
      default: 0
    },
    profileCompletionScore: {
      type: Number,
      default: 0
    },
    ratingAverage: {
      type: Number,
      default: 0
    },
    successScore: {
      type: Number,
      default: 0
    },
    completedJobs: {
      type: Number,
      default: 0
    },
    repeatHireRate: {
      type: Number,
      default: 0
    },
    responseTimeHours: {
      type: Number,
      default: 0
    },
    totalEarnings: {
      type: Number,
      default: 0
    },
    totalSpend: {
      type: Number,
      default: 0
    },
    publishedProjectsCount: {
      type: Number,
      default: 0
    },
    averageFreelancerRating: {
      type: Number,
      default: 0
    },
    badges: {
      type: [String],
      enum: Object.values(BADGE_TYPES),
      default: []
    },
    verification: {
      paymentVerified: {
        type: Boolean,
        default: false
      },
      identityVerified: {
        type: Boolean,
        default: false
      },
      companyVerified: {
        type: Boolean,
        default: false
      }
    },
    agencyMembers: {
      type: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
          },
          role: String,
          permissions: {
            type: [String],
            default: []
          },
          joinedAt: Date,
          isActive: {
            type: Boolean,
            default: true
          }
        }
      ],
      default: []
    }
  },
  {
    includeStatus: true,
    statusEnum: ["draft", "active", "suspended", "archived"],
    defaultStatus: "active"
  }
);

profileSchema.index(
  { title: "text", headline: "text", bio: "text", overview: "text", skills: "text" },
  { name: "profile_text_search" }
);
profileSchema.index({ profileType: 1, status: 1, createdAt: -1 });
profileSchema.index({ skillRefs: 1, hourlyRate: 1, successScore: -1 });
profileSchema.index({ ratingAverage: -1, completedJobs: -1 });

export const Profile = mongoose.model("Profile", profileSchema);
