/**
 * Replaces {placeholders} in a message template with the given values.
 */
const fillTemplate = (template, params = {}) => template.replace(/\{(\w+)\}/g, (match, key) => (params[key] !== undefined ? String(params[key]) : match));

module.exports = fillTemplate;
