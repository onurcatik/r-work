import mongoose from "mongoose";

const { Schema } = mongoose;

export const buildBaseFields = ({
  includeStatus = false,
  statusEnum = [],
  defaultStatus = undefined
} = {}) => {
  const fields = {
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true
    },
    deletedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: () => ({})
    }
  };

  if (includeStatus) {
    fields.status = {
      type: String,
      enum: [...new Set(statusEnum)],
      default: defaultStatus,
      index: true
    };
  }

  return fields;
};

export const applyCommonSchemaBehavior = (schema) => {
  schema.virtual("id").get(function idGetter() {
    return this._id?.toString?.() || this._id;
  });

  schema.pre("save", function syncSoftDelete(next) {
    if (this.isDeleted && !this.deletedAt) {
      this.deletedAt = new Date();
    }

    if (!this.isDeleted && this.isModified("isDeleted")) {
      this.deletedAt = null;
      this.deletedBy = null;
    }

    next();
  });

  ["updateOne", "updateMany", "findOneAndUpdate"].forEach((hookName) => {
    schema.pre(hookName, function syncSoftDeleteUpdates(next) {
      const update = this.getUpdate() || {};
      const nextUpdate = { ...update };

      if (nextUpdate.isDeleted === true && !nextUpdate.deletedAt) {
        nextUpdate.deletedAt = new Date();
      }

      if (nextUpdate.$set?.isDeleted === true && !nextUpdate.$set.deletedAt) {
        nextUpdate.$set = {
          ...nextUpdate.$set,
          deletedAt: new Date()
        };
      }

      this.setUpdate(nextUpdate);
      next();
    });
  });
};

export const createBaseSchema = (
  definition,
  {
    includeStatus = false,
    statusEnum = [],
    defaultStatus = undefined,
    schemaOptions = {}
  } = {}
) => {
  const schema = new Schema(
    {
      ...definition,
      ...buildBaseFields({
        includeStatus,
        statusEnum,
        defaultStatus
      })
    },
    {
      timestamps: true,
      minimize: false,
      toJSON: { virtuals: true },
      toObject: { virtuals: true },
      ...schemaOptions
    }
  );

  applyCommonSchemaBehavior(schema);
  return schema;
};

export const createRefArrayField = (ref, extra = {}) => ({
  type: [
    {
      type: Schema.Types.ObjectId,
      ref
    }
  ],
  default: [],
  ...extra
});

