const crypto = require("crypto");

function generatePassword(length = 16) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";
  const bytes = crypto.randomBytes(length);
  return Array.from(bytes)
    .map(b => chars[b % chars.length])
    .join("");
}

module.exports = { generatePassword };
