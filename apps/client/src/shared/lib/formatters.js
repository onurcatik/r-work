const currencyCache = new Map();

function getCurrencyFormatter(currency = "USD") {
  if (!currencyCache.has(currency)) {
    currencyCache.set(
      currency,
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 0
      })
    );
  }

  return currencyCache.get(currency);
}

export function getEntityId(entity) {
  if (!entity) {
    return "";
  }

  return entity.id || entity._id || "";
}

export function formatCurrency(amount, currency = "USD") {
  const numericAmount = Number(amount || 0);
  return getCurrencyFormatter(currency).format(numericAmount);
}

export function formatCompactNumber(value) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(Number(value || 0));
}

export function formatName(user) {
  if (!user) {
    return "Marketplace seller";
  }

  if (user.fullName) {
    return user.fullName;
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return fullName || user.username || "Marketplace seller";
}

export function getInitials(name) {
  return String(name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function formatDeliveryDays(days) {
  const numericDays = Number(days || 0);

  if (!numericDays) {
    return "Flexible delivery";
  }

  return numericDays === 1 ? "1 day delivery" : `${numericDays} day delivery`;
}

export function formatResponseTime(hours) {
  const numericHours = Number(hours || 0);

  if (!numericHours) {
    return "Response time not set";
  }

  return numericHours === 1 ? "Typically replies in 1 hour" : `Typically replies in ${numericHours} hours`;
}

export function formatRating(rating) {
  const numericRating = Number(rating || 0);
  return numericRating ? numericRating.toFixed(1) : "New";
}

export function getGigPackages(gig) {
  return [
    gig?.packages?.basic,
    gig?.packages?.standard,
    gig?.packages?.premium
  ].filter(Boolean);
}

export function getGigStartingPrice(gig) {
  const prices = getGigPackages(gig)
    .map((item) => Number(item?.price || 0))
    .filter(Boolean);

  return prices.length ? Math.min(...prices) : 0;
}

export function buildConversationId({ buyerId, sellerId, gigId }) {
  return `gig-${gigId}-buyer-${buyerId}-seller-${sellerId}`;
}

export function formatRelativeTime(value) {
  if (!value) {
    return "Recently posted";
  }

  const target = new Date(value).getTime();
  const now = Date.now();
  const diffMs = Math.max(0, now - target);
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) {
    return "Posted less than 1 hour ago";
  }

  if (diffHours < 24) {
    return `Posted ${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  }

  if (diffDays < 30) {
    return `Posted ${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  }

  return `Posted on ${new Date(value).toLocaleDateString()}`;
}

export function truncateText(value, maxLength = 160) {
  const text = String(value || "");

  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trim()}...`;
}
