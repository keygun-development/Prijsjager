// Browse without knowing a product name: a Dutch label → a broad German marktguru search term
export const CATEGORIES = [
// asset + tint: our illustration (src/assets/products) and colour group for the category chip
  ['dranken', 'Dranken', 'getränke', 'soda-bottle', 'drinks'], ['bier', 'Bier', 'bier', 'beer', 'alcohol'],
  ['wijn', 'Wijn', 'wein', 'wine', 'alcohol'], ['koffie', 'Koffie', 'kaffee', 'coffee', 'alcohol'],
  ['water', 'Water', 'wasser', 'water', 'drinks'], ['chocolade', 'Chocolade', 'schokolade', 'chocolate', 'sweets'],
  ['snoep', 'Snoep & koek', 'süßigkeiten', 'candy', 'sweets'], ['chips', 'Chips', 'chips', 'chips', 'sweets'],
  ['kaas', 'Kaas', 'käse', 'cheese', 'dairy'], ['vlees', 'Vlees', 'fleisch', 'meat', 'fresh'],
  ['groente', 'Groente', 'gemüse', 'vegetable', 'fresh'], ['fruit', 'Fruit', 'obst', 'fruit', 'fresh'],
  ['yoghurt', 'Yoghurt', 'joghurt', 'dairy', 'dairy'], ['brood', 'Brood & gebak', 'brot', 'bread', 'dairy'],
  ['diepvries', 'Diepvries', 'tiefkühl', 'frozen', 'cold'], ['wasmiddel', 'Wasmiddel', 'waschmittel', 'detergent', 'home'],
  ['drogisterij', 'Drogisterij', 'drogerie', 'care', 'home'],
].map(([id, label, query, asset, tint]) => ({ id, label, query, asset, tint }))
