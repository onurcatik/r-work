import mongoose from "mongoose";
import { BADGE_TYPES, EXPERIENCE_LEVELS } from "../../config/constants.js";
import { createBaseSchema, createRefArrayField } from "../../models/schema.utils.js";

const freelancerProfileSchema = createBaseSchema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },
    professionalTitle: {
      type: String,
      required: true
    },
    overview: String,
    specialtyCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null
    },
    skills: {
      type: [String],
      default: []
    },
    skillRefs: createRefArrayField("Skill"),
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
      weeklyAvailabilityHours: {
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
          imageUrl: String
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
          fieldOfStudy: String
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
    metrics: {
      successScore: {
        type: Number,
        default: 0
      },
      averageRating: {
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
      profileCompletionRate: {
        type: Number,
        default: 0
      }
    },
    badges: {
      type: [String],
      enum: Object.values(BADGE_TYPES),
      default: []
    }
  },
  {
    includeStatus: true,
    statusEnum: ["draft", "active", "suspended", "archived"],
    defaultStatus: "active"
  }
);

freelancerProfileSchema.index(
  { professionalTitle: "text", overview: "text", skills: "text" },
  { name: "freelancer_profile_text_search" }
);
freelancerProfileSchema.index({ skillRefs: 1, hourlyRate: 1, "metrics.successScore": -1 });

export const FreelancerProfile = mongoose.model("FreelancerProfile", freelancerProfileSchema);
