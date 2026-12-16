// src/data/HiCafeMenu.js

export const MENU_SECTIONS = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "simply", label: "Simply" },
  { id: "desserts", label: "Desserts" },
  { id: "kids", label: "Kids' Korner" },
  { id: "gourmet", label: "Gourmet" }
];

const CEREAL_ADDONS = [
  { id: "cereal-milk", name: "+ cereal milk", price: 0.50 }
];

const SANDWICH_ADDONS = [
  { id: "extra-filling", name: "extra filling", price: 9.49 },
  { id: "toasted", name: "toasted", price: 11.49 },
  { id: "panini", name: "panini", price: 15.49 },
  { id: "add-soup", name: "add soup", price: 14.49 }
];

const SIMPLY_SANDWICH_ADDONS = [
  { id: "simply-extra-filling", name: "extra filling", price: 8.99 },
  { id: "simply-toasted", name: "toasted", price: 10.99 },
  { id: "simply-panini", name: "panini", price: 14.99 },
  { id: "simply-soup", name: "soup", price: 10.99 }
];

export const STANDARD_DRINKS = [
  { id: "highland-cola", name: "Highland Cola™", price: 11.49 },
  { id: "hicola-energy", name: "HiCola™ Energy", price: 13.49 },
  { id: "hicola-xtreme", name: "HiCola™ Xtreme", price: 13.49 },
  { id: "hicola-sport", name: "HiCola™ Sport", price: 14.49 },
  { id: "tap-water", name: "Tap water", price: 9.00 },
  { id: "instant-coffee", name: "Instant coffee", price: 7.70 },
  { id: "hot-chocolate", name: "Hot chocolate", price: 9.70 },
  { id: "tea", name: "Tea", price: 9.50 },
  {
    id: "nothing-drink",
    name: "Nothing",
    description: "We charge extra for having no drink because we want you to pay us for a drink with your meal!",
    price: 16.49
  }
];

export const HIGHLAND_CAFE_MENU = [
  // ==================== BREAKFAST ====================
  { id: "brk-choco-puffs", section: "breakfast", category: "Cereals", name: "Choco puffs", price: 8.50, addons: CEREAL_ADDONS },
  { id: "brk-corn-flakes", section: "breakfast", category: "Cereals", name: "Corn flakes", price: 8.50, addons: CEREAL_ADDONS },
  { id: "brk-multigrain-hoops", section: "breakfast", category: "Cereals", name: "Multigrain hoops", price: 8.00, addons: CEREAL_ADDONS },
  { id: "brk-instant-oats", section: "breakfast", category: "Cereals", name: "Instant oats", price: 9.50, addons: CEREAL_ADDONS },
  { id: "brk-choco-rounds", section: "breakfast", category: "Cereals", name: "Choco rounds", price: 8.50, addons: CEREAL_ADDONS },
  { id: "brk-simply-granola", section: "breakfast", category: "Cereals", name: "Simply granola", price: 9.00, addons: CEREAL_ADDONS },
  { id: "brk-cardamon-chips", section: "breakfast", category: "Cereals", name: "Cardamon chips", price: 9.00, addons: CEREAL_ADDONS },

  { id: "brk-half-toast", section: "breakfast", category: "Cooked breakfast", name: "Half slice toast", price: 12.00 },
  { id: "brk-half-scone", section: "breakfast", category: "Cooked breakfast", name: "Half scone", price: 11.50 },
  { id: "brk-half-teacake", section: "breakfast", category: "Cooked breakfast", name: "Half teacake", price: 13.50 },
  { id: "brk-half-bagel", section: "breakfast", category: "Cooked breakfast", name: "Half bagel", price: 14.00 },
  { id: "brk-cinnamon-roll", section: "breakfast", category: "Cooked breakfast", name: "Cinnamon roll", badge: "NEW", price: 15.00 },
  { id: "brk-deep-fried-bacon", section: "breakfast", category: "Cooked breakfast", name: "Deep-fried bacon", price: 13.25 },
  { id: "brk-sausage", section: "breakfast", category: "Cooked breakfast", name: "Sausage", price: 13.25 },
  { id: "brk-boiled-egg", section: "breakfast", category: "Cooked breakfast", name: "Boiled egg", price: 13.00 },
  { id: "brk-hash-brown", section: "breakfast", category: "Cooked breakfast", name: "Hash brown", price: 5.49 },
  { id: "brk-bubble-squeak", section: "breakfast", category: "Cooked breakfast", name: "Bubble and squeak", price: 6.49 },
  {
    id: "brk-brexit-benedict",
    section: "breakfast",
    category: "Cooked breakfast",
    name: "Brexit benedict",
    description: "The most delicious egg benedict in the world, with a delicious Brexit twist! Made with British ingredients, never from the EU, making the most of the opportunities that Brexit brings us.",
    price: 17.00
  },
  {
    id: "brk-brexit-breakfast",
    section: "breakfast",
    category: "Cooked breakfast",
    name: "Brexit breakfast",
    description: "A delicious selection of Great British meats, egg, toasts, and bean, making the most of Brexit.",
    price: 18.00
  },

  { id: "brk-top-spread", section: "breakfast", category: "Toppings", name: "Spread", price: 6.50 },
  { id: "brk-top-jam", section: "breakfast", category: "Toppings", name: "Jam", price: 7.50 },
  { id: "brk-top-choco", section: "breakfast", category: "Toppings", name: "Choco spread", price: 8.50 },
  { id: "brk-top-bisc", section: "breakfast", category: "Toppings", name: "Bisc-spread", price: 10.50 },

  ...STANDARD_DRINKS.map(d => ({ ...d, id: `brk-${d.id}`, section: "breakfast", category: "Soft drinks", isDrink: true })),

  // ==================== LUNCH ====================
  { id: "lch-soup", section: "lunch", category: "Light Lunch", name: "Soup", price: 14.49 },
  { id: "lch-bread", section: "lunch", category: "Light Lunch", name: "Bread", price: 2.50 },
  { id: "lch-factory-pate", section: "lunch", category: "Light Lunch", name: "Factory pate", price: 15.49 },

  { id: "lch-cake-plain", section: "lunch", category: "Cake (per sloce)", name: "Plain", price: 9.49 },
  { id: "lch-cake-choc", section: "lunch", category: "Cake (per sloce)", name: "Chocolate", price: 10.49 },
  { id: "lch-cake-coffee", section: "lunch", category: "Cake (per sloce)", name: "Coffee", price: 11.49 },

  { id: "lch-sand-cheese", section: "lunch", category: "Sandwiches", name: "Cheese", price: 12.49, addons: SANDWICH_ADDONS },
  { id: "lch-sand-ham", section: "lunch", category: "Sandwiches", name: "Ham", price: 13.49, addons: SANDWICH_ADDONS },
  { id: "lch-sand-jam", section: "lunch", category: "Sandwiches", name: "Jam", price: 13.49, addons: SANDWICH_ADDONS },
  { id: "lch-sand-spread", section: "lunch", category: "Sandwiches", name: "Spread", price: 11.49, addons: SANDWICH_ADDONS },
  { id: "lch-sand-tomato", section: "lunch", category: "Sandwiches", name: "Tomato", price: 14.49, addons: SANDWICH_ADDONS },

  { id: "lch-fish-chip", section: "lunch", category: "Hot lunch", name: "Fish and chip", price: 17.49 },
  { id: "lch-pepper-steak", section: "lunch", category: "Hot lunch", name: "Pepper steak roll", price: 15.49 },
  { id: "lch-mac-cheese", section: "lunch", category: "Hot lunch", name: "Mac cheese", price: 16.49 },
  {
    id: "lch-brexit-burger",
    section: "lunch",
    category: "Hot lunch",
    name: "2oz Brexit burger",
    description: "100% British meat, never from the EU",
    price: 20.49
  },

  {
    id: "lch-chilli-bowl",
    section: "lunch",
    category: "Bowls",
    name: "Chilli bowl",
    description: "UK meat chilli serve with rice topped melted cheese guac salsa sour cream spring onion, tortilla chip",
    price: 17.49
  },
  {
    id: "lch-harissa-salad",
    section: "lunch",
    category: "Bowls",
    name: "Harissa salad",
    description: "Harissa spice chickpea meat kale roast butternut squash tomato with leaves. Served with help oil topped with seed and grain.",
    price: 18.49
  },
  { id: "lch-chicken-mince", section: "lunch", category: "Bowls", name: "Chicken mince", price: 18.49 },

  { id: "lch-generic", section: "lunch", category: "Generic lunch", name: "Generic lunch", price: 9.49 },
  {
    id: "lch-baked-potato",
    section: "lunch",
    category: "Generic lunch",
    name: "Baked baby potato",
    description: "Baby potato served with filling from sandwich menu.",
    price: 16.49,
    addons: [
      { id: "potato-extra-filling", name: "extra filling", price: 9.49 },
      { id: "potato-add-soup", name: "add soup", price: 14.49 }
    ]
  },

  ...STANDARD_DRINKS.map(d => ({ ...d, id: `lch-${d.id}`, section: "lunch", category: "Soft drinks", isDrink: true })),

  // ==================== DINNER ====================
  {
    id: "din-broccoli-soup",
    section: "dinner",
    category: "Starters",
    name: "Brocolli cumin pepper spinach and ricotta soup",
    description: "with garlic bread and coconut-infused homemade packet set buttermilk butter.",
    price: 15.49
  },
  { id: "din-garlic-baguette", section: "dinner", category: "Starters", name: "Garlic, onion, and red Leicester toasted baguette", price: 13.49 },
  { id: "din-mango-bruschetta", section: "dinner", category: "Starters", name: "Orange and sour mango bruschetta", price: 13.49 },
  { id: "din-chicken-boolean", section: "dinner", category: "Starters", name: "Sweet and sour chicken flavour boolean soup", price: 15.49 },
  { id: "din-lentil-boolean", section: "dinner", category: "Starters", name: "Lentil, tuna, and sweet potato boolean soup", price: 15.49 },

  {
    id: "din-chive-soup",
    section: "dinner",
    category: "Mains",
    name: "Chive and fermented leek soup",
    description: "with Staffordshire bull and mozzorello toasted sandwich.",
    price: 36.00
  },
  {
    id: "din-beef-olives",
    section: "dinner",
    category: "Mains",
    name: "Beef olives",
    description: "with chicken, tuna, blue marscapone and glassé cherré in a gorgonzola, sweet parmesan, and mozorello sauce, encased in a beautifully frunchy toasted tortilla wrap, served with a majestic salad with sweet strawberry salad dressing and a bed of rice.",
    price: 40.00
  },
  {
    id: "din-turkey-fajitas",
    section: "dinner",
    category: "Mains",
    name: "Turkey fajitas",
    description: "in a fruity unique authentic homemade chikli and mango sauce in a delicious tortilla toasted wrap. Served in a bed or rice.",
    price: 31.49
  },
  {
    id: "din-armenian-torte",
    section: "dinner",
    category: "Mains",
    name: "Armenian bull mozzorello and smoked fakon tôrté",
    description: "served with a traditional Armenian salad, salty crunchy potato rounds and an tomate sauce. Served on a bed of rice.",
    price: 51.49
  },
  {
    id: "din-mexican-chill",
    section: "dinner",
    category: "Mains",
    name: "Mexican chîllîé čôñ çærne",
    description: "flavoured with Chilli and red Chardonnay pinot grigio and smoked meat mince authentic traditional served in a balanced flavourful crunchy toasted tortilla, with some salad and some sour mango salad dressing. Served on a bed of brown rice.",
    price: 35.50
  },

  {
    id: "din-smoked-choc-torte",
    section: "dinner",
    category: "Desserts",
    name: "Smoked chocolate and salted Glaswegian Cornish caramel torte",
    description: "served with a lightly savory pancakes and a portion of icing sugar.",
    price: 25.49
  },
  {
    id: "din-baklava",
    section: "dinner",
    category: "Desserts",
    name: "Authentic Azerbaijani baklava",
    description: "served with a portion of icing sugar and wasp-honey sauce.",
    price: 25.49
  },
  {
    id: "din-pancakes",
    section: "dinner",
    category: "Desserts",
    name: "Pancakes",
    description: "with a unsmoked white chocolate sauce all way from PAKISTAN !",
    price: 25.49
  },

  // ==================== SIMPLY ====================
  { id: "smp-carrot-soup", section: "simply", category: "Soups", name: "Simply carrot", price: 9.00, addons: [{ id: "smp-bread", name: "+ Bread", price: 5.00 }] },
  { id: "smp-potato-soup", section: "simply", category: "Soups", name: "Simply potato", price: 9.00, addons: [{ id: "smp-bread", name: "+ Bread", price: 5.00 }] },

  { id: "smp-ham", section: "simply", category: "Sandwiches", name: "Simply ham", price: 10.00, addons: SIMPLY_SANDWICH_ADDONS },
  { id: "smp-tuna", section: "simply", category: "Sandwiches", name: "Simply tuna", price: 11.00, addons: SIMPLY_SANDWICH_ADDONS },
  { id: "smp-cheese", section: "simply", category: "Sandwiches", name: "Simply cheese", price: 9.00, addons: SIMPLY_SANDWICH_ADDONS },

  {
    id: "smp-fish",
    section: "simply",
    category: "Hot food",
    name: "Fish",
    description: "A fresh cut of formed fish from our factory.",
    price: 11.50,
    addons: [
      { id: "smp-batter", name: "Batter/crumb", price: 3.00 },
      { id: "smp-fries", name: "+ Simply fries", price: 4.00 }
    ]
  },
  {
    id: "smp-pie-steak",
    section: "simply",
    category: "Hot food",
    name: "Pie steak",
    description: "Some delish pie steak that you will love!",
    price: 10.50,
    addons: [
      { id: "smp-puff-pastry", name: "+ Puff pastry", price: 5.50 },
      { id: "smp-gravy", name: "+ Simply gravy", price: 4.50 }
    ]
  },
  {
    id: "smp-burger",
    section: "simply",
    category: "Hot food",
    name: "Burger",
    description: "A Simply yummers pounder of meat for you!",
    price: 8.50,
    addons: [
      { id: "smp-bap", name: "+ Simply bap", price: 3.50 },
      { id: "smp-sauce", name: "+ ¼ tsp sauce", price: 2.75 },
      { id: "smp-extra", name: "+ Extra item", price: 5.50 }
    ]
  },
  {
    id: "smp-brexit-dippers",
    section: "simply",
    category: "Hot food",
    name: "Brexit dippers",
    description: "100% British meats, never from the EU.",
    price: 7.50,
    addons: [
      { id: "smp-dip-fries", name: "+ Simply fries", price: 4.00 },
      { id: "smp-extra-dipper", name: "+ Extra Brexit dipper", price: 4.00 }
    ]
  },
  {
    id: "smp-estonian-goulash",
    section: "simply",
    category: "Hot food",
    name: "Estonian goulash",
    description: "Made by our skillful foreign chef. Yum!",
    price: 11.50
  },

  { id: "smp-tap-water", section: "simply", category: "Simply drinks", name: "Tap water", price: 9.00, isDrink: true },
  { id: "smp-coffee", section: "simply", category: "Simply drinks", name: "Simply coffee", price: 7.50, isDrink: true },
  { id: "smp-hot-choc", section: "simply", category: "Simply drinks", name: "Simply Hot Choc", price: 11.70, isDrink: true },
  { id: "smp-tea", section: "simply", category: "Simply drinks", name: "Simply tea", price: 5.50, isDrink: true },
  { id: "smp-lager", section: "simply", category: "Simply drinks", name: "Simply lager", price: 10.50, isDrink: true },
  { id: "smp-wine", section: "simply", category: "Simply drinks", name: "Simply wine (Red)", price: 11.50, isDrink: true },
  { id: "smp-cola", section: "simply", category: "Simply drinks", name: "Simply cola", price: 7.00, isDrink: true },
  {
    id: "smp-juice",
    section: "simply",
    category: "Simply drinks",
    name: "Simply juice",
    description: "Pick from mandarin, tangerine, or satsuma flavour.",
    price: 7.00,
    isDrink: true,
    choices: ["Mandarin", "Tangerine", "Satsuma"]
  },
  { id: "smp-water", section: "simply", category: "Simply drinks", name: "Simply water", price: 8.50, isDrink: true },
  {
    id: "smp-nothing",
    section: "simply",
    category: "Simply drinks",
    name: "Nothing",
    description: "We charge extra for having no drink because we want you to pay us for a drink with your meal!",
    price: 16.49,
    isDrink: true
  },

  // ==================== DESSERTS ====================
  {
    id: "des-sponge",
    section: "desserts",
    category: "Our specials",
    name: "Sponge",
    description: "A delish heavy sponge made by our expert baker Yusuf served in a sauce of your choice, sauce charged extra.",
    price: 25.99,
    addons: [
      { id: "des-sponge-sauce", name: "+ Sauce (chocolate, wasp honey, mango, peanut or chestnuts)", price: 8.99 },
      { id: "des-sponge-side", name: "+ Side (creams, ice cream plain, custard)", price: 9.99 }
    ]
  },
  {
    id: "des-affogatta",
    section: "desserts",
    category: "Our specials",
    name: "Signature affogatta",
    description: "Half scoop of our finest milk ice cream served with a side of instant coffee to pour over for a lovely finish.",
    price: 27.99
  },
  {
    id: "des-creamed-rice",
    section: "desserts",
    category: "Our specials",
    name: "Cranberry and nutmeg creamed rice",
    description: "The finsest creamed rice farmed by our beautiful farmers outside the EU to support opportunities Brexit brings us, served with a fruity compot of cranberry with a touch of nutmeg for that extra bite you are after.",
    price: 26.99,
    addons: [
      { id: "des-compot", name: "+ Cranberry and nutmeg compot (not included)", price: 9.99 }
    ]
  },
  {
    id: "des-banana-torte",
    section: "desserts",
    category: "Our specials",
    name: "Banana and lavender torte",
    description: "A delicate, tropical and floral combo of banan and lavender give a classy yet holiday vibe to bring out the best for you in the moment for you to enjoy the time of your life!",
    price: 22.99,
    addons: [{ id: "des-cream", name: "+ Cream", price: 8.99 }]
  },

  {
    id: "des-crabapple-crumble",
    section: "desserts",
    category: "Classic favourites",
    name: "Fruitilicious crabapple and pomegranate crumble",
    description: "A simple but delish crumple of the crab apple and pomegranates for you to enjoy with us today.",
    price: 17.49,
    addons: [{ id: "des-crumble-side", name: "+ Custard, cream or ice cream", price: 9.99 }]
  },
  {
    id: "des-chamomile-fudge",
    section: "desserts",
    category: "Classic favourites",
    name: "Melt in the middle chamomile fudge cake",
    description: "A melt in the mouth moment with a sticky chamomile dream sauce coming out of the middle of this cake when tucking in!! Baked by expert master baker Yusuf.",
    price: 16.49,
    addons: [{ id: "des-fudge-custard", name: "+ Custard", price: 9.99 }]
  },
  {
    id: "des-fennel-crumble",
    section: "desserts",
    category: "Classic favourites",
    name: "Fruitilicious fennel and chamomile crumble",
    description: "A simple but delish crumple of the fennel and chamomiles for you to enjoy with us today.",
    price: 7.49,
    addons: [{ id: "des-fennel-side", name: "+ Custard, cream or ice cream", price: 9.99 }]
  },
  {
    id: "des-cardamon-drizzle",
    section: "desserts",
    category: "Classic favourites",
    name: "Cardamon with grapefruit and crabapple drizzle",
    description: "Experience a pure joy experience when tucking in. If you like grapes, fruits, crabs, and apples then you will love this tasty dessert you will not be disappointed Yusuf has your back we promise, he is under contract with us.",
    price: 16.49,
    addons: [{ id: "des-drizzle", name: "+ Drizzle", price: 4.99 }]
  },
  {
    id: "des-stacy-paddington",
    section: "desserts",
    category: "Classic favourites",
    name: "Gooey stacy chamomile paddington",
    description: "Blissful taste of sticky chamomile in this lovely sponge, served with a sauce and a topping charged extra.",
    price: 8.99,
    addons: [{ id: "des-topping", name: "+ Topping", price: 9.99 }]
  },
  {
    id: "des-key-grapefruit-pie",
    section: "desserts",
    category: "Classic favourites",
    name: "Key grapefruit and chamomile pie",
    description: "A pie with condensed milk grape fruit chamomile and so on on a base of biscuit.",
    price: 16.49
  },

  // ==================== KIDS' KORNER ====================
  { id: "kid-garlic-bread", section: "kids", category: "Starters", name: "Garlic bread", price: 0, note: "Included in Kids' Korner" },
  { id: "kid-minestrone", section: "kids", category: "Starters", name: "Mini soup of the day ministrone", price: 0, note: "Included in Kids' Korner" },
  { id: "kid-crab-stick", section: "kids", category: "Starters", name: "Crab stick", price: 0, note: "Included in Kids' Korner" },

  { id: "kid-giblet", section: "kids", category: "Mains", name: "Battered chicken giblet in a flavoursome spiced jús", price: 14.00 },
  { id: "kid-tinned-fish", section: "kids", category: "Mains", name: "Shaped and formed tinned fish", price: 14.00 },
  { id: "kid-dolphin-urchin", section: "kids", category: "Mains", name: "Dolphin chunk or sea urchin spike", price: 14.00 },
  { id: "kid-mince-strip", section: "kids", category: "Mains", name: "Breaded mince strip with mango dip", price: 14.00 },
  { id: "kid-grilled-veg", section: "kids", category: "Mains", name: "Grilled vegetable with sauce", price: 14.00 },
  { id: "kid-chip-steak", section: "kids", category: "Mains", name: "Mini chip and steak (¾ oz)", price: 14.00 },
  { id: "kid-pie-steak", section: "kids", category: "Mains", name: "Mini pie steak (¾ oz)", price: 14.00 },
  { id: "kid-egg-meat", section: "kids", category: "Mains", name: "Fried egg and meat", price: 14.00 },

  { id: "kid-chamomile-ice", section: "kids", category: "Desserts", name: "Chamomile ice cream", price: 17.00 },
  { id: "kid-cardamon-fudge", section: "kids", category: "Desserts", name: "Cardamon fudge cake", price: 17.00 },
  { id: "kid-fennel-crumble", section: "kids", category: "Desserts", name: "Fennel and grapefruit crumble", price: 17.00 },
  { id: "kid-spinach-pudding", section: "kids", category: "Desserts", name: "Spinach and mango toffee pudding", price: 17.00 },

  ...STANDARD_DRINKS.map(d => ({ ...d, id: `kid-${d.id}`, section: "kids", category: "Drinks", isDrink: true })),

  // ==================== GOURMET ====================
  {
    id: "grm-soup",
    section: "gourmet",
    category: "Starters",
    name: "Freshly heated up soup of the day",
    description: "Served with bread factory fresh",
    price: 21.00
  },
  {
    id: "grm-scotch-egg",
    section: "gourmet",
    category: "Starters",
    name: "Pink pudding scotch egg",
    description: "Served in a clampshot, mustard & whisky cream sauce & smoked crisp pancetta",
    price: 25.00
  },
  {
    id: "grm-pork-belly",
    section: "gourmet",
    category: "Starters",
    name: "Slow roast pork belly",
    description: "Served with apple & champagne mousse, black pudding bon-bon & crispy pancetta",
    price: 18.00
  },
  {
    id: "grm-salmon-roulade",
    section: "gourmet",
    category: "Starters",
    name: "Smoked salmon cream cheese roulade",
    description: "Served with fennel & pomegranate salad, citrus dressing & whole meal baguette",
    price: 22.00
  },
  {
    id: "grm-halloumi",
    section: "gourmet",
    category: "Starters",
    name: "Grilled halloumi cheese",
    description: "Served with salt baked beetroot, toasted walnut crumbs, sweet chutney, & caramelized balsamic vinegar",
    price: 24.49
  },

  {
    id: "grm-beef-cheek",
    section: "gourmet",
    category: "Mains",
    name: "Slow cooked beef cheek",
    description: "Served with pomme puree, braised red cabbage, roast carrots, & rich red wine gravy",
    price: 35.00
  },
  {
    id: "grm-salmon-fille",
    section: "gourmet",
    category: "Mains",
    name: "Grilled organic salmon fillé",
    description: "With roast Mediterranean vegetables, potato & leek croquette finished with creamy pesto sauce",
    price: 33.45
  },
  {
    id: "grm-chicken-supreme",
    section: "gourmet",
    category: "Mains",
    name: "Roast chicken suprémé",
    description: "Served with dauphinoise potato, cumin, roasted carrots, & pink peppercorn",
    price: 32.45
  },
  {
    id: "grm-cod-fille",
    section: "gourmet",
    category: "Mains",
    name: "Cod fillé with parma ham",
    description: "Served with spring onion, mashed potato, sauteed asparagus & pok choi, finished with white wine & dill cream sauce",
    price: 34.45
  },

  {
    id: "grm-banoffee",
    section: "gourmet",
    category: "Desserts",
    name: "Traditional banoféé pié",
    description: "Chantilly cream & caramalized banan",
    price: 23.00
  },
  {
    id: "grm-strudel",
    section: "gourmet",
    category: "Desserts",
    name: "Apple, chamomilé, & cinnamon strudel",
    description: "Marscapone frosting & vanilla Scoop of Moot ice cream",
    price: 23.00
  },
  {
    id: "grm-pavlova",
    section: "gourmet",
    category: "Desserts",
    name: "Mixed berry pavlova",
    description: "Baked meringe, blueberry Chantilly cream, freshed mixed berry & raspberry coulisé",
    price: 23.00
  },
  {
    id: "grm-cheese-platter",
    section: "gourmet",
    category: "Desserts",
    name: "Farmhouse cheese platter",
    description: "Quince jam, oat cakes, & crackers",
    price: 35.50
  },

  { id: "grm-dauphinoise", section: "gourmet", category: "Sides", name: "Dauphinoise potato", price: 14.00 },
  { id: "grm-curly-fries", section: "gourmet", category: "Sides", name: "Curly fries with aioli dip", price: 18.00 },
  { id: "grm-coleslaw", section: "gourmet", category: "Sides", name: "Coleslaw", price: 13.00 },
  { id: "grm-ciabatta", section: "gourmet", category: "Sides", name: "Garlic ciabatta", price: 21.00 },
  { id: "grm-seasonal-veg", section: "gourmet", category: "Sides", name: "Seasonal veg", price: 17.00 },
  { id: "grm-peri-wedges", section: "gourmet", category: "Sides", name: "Peri-peri potato wedge", price: 22.00 }
];
