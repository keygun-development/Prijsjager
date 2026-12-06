// marktguru category (German) → one of our own illustrations in src/assets/products + a background tint group.
// First match wins; the volume decides can vs bottle for soft drinks.
const RULES = [
  [/energy|softdrink|limonade|cola|eistee|saft|säfte|smoothie|sirup/i, 'drinks', (v) => (v && v <= 0.5 ? 'can' : 'soda-bottle')],
  [/wasser|mineral/i, 'drinks', 'water'],
  [/sekt|champagner|prosecco|schaumwein/i, 'alcohol', 'sparkling'],
  [/wein/i, 'alcohol', 'wine'],
  [/bier|vatertag|radler/i, 'alcohol', 'beer'],
  [/whisk|wodka|vodka|gin|rum|likör|cocktail|spirituos|schnaps|korn|brandy|aperitif/i, 'alcohol', 'spirits'],
  [/kaffee|espresso|cappuccino/i, 'drinks', 'coffee'],
  [/tee|kakao|trinkschokolade/i, 'drinks', 'mug'],
  [/(^|\s)eis\b|speiseeis|tiefkühl/i, 'cold', 'frozen'],
  [/käse/i, 'dairy', 'cheese'],
  [/milch|joghurt|quark|butter|sahne|dessert|pudding|molkerei/i, 'dairy', 'dairy'],
  [/schokolade|praline|riegel/i, 'sweets', 'chocolate'],
  [/keks|kuchen|feinback|gebäck|waffel|kekse/i, 'sweets', 'cookie'],
  [/fruchtgummi|bonbon|süßwaren|kaugummi|lakritz|süßigkeit/i, 'sweets', 'candy'],
  [/chips|knabber|snack|nüsse|salzgebäck|popcorn/i, 'sweets', 'chips'],
  [/fisch|lachs|meeresfrüchte|garnele|thunfisch/i, 'fresh', 'fish'],
  [/fleisch|geflügel|rind|schwein|wurst|hack|grill|lamm|schinken|aufschnitt/i, 'fresh', 'meat'],
  [/obst|früchte|frucht|beere|apfel|banane/i, 'fresh', 'fruit'],
  [/gemüse|salat|kartoffel|tomate|kräuter|pilze/i, 'fresh', 'vegetable'],
  [/brot|brötchen|toast|backwaren/i, 'dairy', 'bread'],
  [/wasch|reinig|spül|putz|weichspül|müll|haushalt/i, 'home', 'detergent'],
  [/dusch|haar|shampoo|pflege|zahn|deo|kosmetik|rasier|seife|drogerie|baby/i, 'home', 'care'],
]

export function illustrationFor({ category = '', volume = null } = {}) {
  for (const [re, tint, asset] of RULES) {
    if (re.test(category)) return { asset: typeof asset === 'function' ? asset(volume) : asset, tint }
  }
  return { asset: 'bag', tint: 'home' }
}
