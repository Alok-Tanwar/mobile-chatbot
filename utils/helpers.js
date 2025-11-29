// Utility helper functions

const formatResponse = (success, data, message) => {
  return {
    success,
    data,
    message
  };
};

const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

module.exports = {
  formatResponse,
  generateId
};
