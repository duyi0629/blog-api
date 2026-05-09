/**
 * Content moderation middleware
 * Filters dangerous HTML tags and checks for profanity
 */

// Dangerous HTML tags to remove
const DANGEROUS_TAGS = ['script', 'iframe', 'object', 'embed', 'form', 'input', 'link', 'meta', 'style'];

/**
 * Remove dangerous HTML tags from content
 * @param {string} content - Raw content
 * @returns {string} Sanitized content
 */
function sanitizeHTML(content) {
  let sanitized = content;

  DANGEROUS_TAGS.forEach(tag => {
    const regex = new RegExp(`<${tag}[^>]*>.*?<\/${tag}>`, 'gis');
    sanitized = sanitized.replace(regex, '');

    const selfClosingRegex = new RegExp(`<${tag}[^>]*\/?>`, 'gis');
    sanitized = sanitized.replace(selfClosingRegex, '');
  });

  return sanitized;
}

/**
 * Basic profanity filter
 * Checks for common inappropriate words
 */
const PROFANITY_WORDS = [
  'fuck', 'shit', 'bitch', 'ass', 'damn', 'hell',
  '屌', '操', '他妈的', '傻逼', '操你妈',
];

/**
 * Check if content contains profanity
 * @param {string} content - Content to check
 * @returns {boolean} True if profanity detected
 */
function hasProfanity(content) {
  const lowerContent = content.toLowerCase();
  return PROFANITY_WORDS.some(word => lowerContent.includes(word.toLowerCase()));
}

/**
 * Moderate content middleware
 */
const moderateContent = async (ctx, next) => {
  const { content } = ctx.request.body;

  if (!content) {
    return next();
  }

  // Sanitize HTML
  const sanitizedContent = sanitizeHTML(content);
  ctx.request.body.content = sanitizedContent;

  // Check for profanity and collect matched words
  const matchedWords = PROFANITY_WORDS.filter(word =>
    content.toLowerCase().includes(word.toLowerCase())
  );
  const containsProfanity = matchedWords.length > 0;

  // Attach moderation info to ctx.state
  ctx.state.moderation = {
    hasProfanity: containsProfanity,
    sanitized: sanitizedContent !== content,
    filteredWords: matchedWords,
  };

  return next();
};

module.exports = {
  moderateContent,
  sanitizeHTML,
  hasProfanity,
};
