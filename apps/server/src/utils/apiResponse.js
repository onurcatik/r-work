export const apiResponse = ({
  success = true,
  message,
  data = null,
  errors = null,
  meta = null,
  pagination = null
}) => ({
  success,
  message,
  data,
  errors,
  meta,
  pagination,
  timestamp: new Date().toISOString()
});
