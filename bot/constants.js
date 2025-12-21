// Shared constants for the entire application
// This allows bot and backend to reference the same values without circular dependencies

// Categories that products can be assigned to (for creation)
const PRODUCT_CATEGORIES = [
  'shoes',
  'long-dresses',
  'bags',
  'pants-skirts',
  'coats-jackets',
  'tshirts-sweaters',
  'sets'
];

// Categories available for filtering (includes 'all' for retrieving all products)
const FILTER_CATEGORIES = [
  'all',
  ...PRODUCT_CATEGORIES
];

module.exports = {
  PRODUCT_CATEGORIES,
  FILTER_CATEGORIES
};
