const stripMongoOperators = (value) => {
  if (Array.isArray(value)) {
    return value.map(stripMongoOperators);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !key.startsWith("$") && !key.includes("."))
        .map(([key, nestedValue]) => [key, stripMongoOperators(nestedValue)])
    );
  }

  if (typeof value === "string") {
    return value.replace(/[<>]/g, "");
  }

  return value;
};

export const sanitizePayload = (payload) => stripMongoOperators(payload);
