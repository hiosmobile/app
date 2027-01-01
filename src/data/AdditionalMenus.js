// src/data/AdditionalMenus.js

export const MENU_CATALOGS = [
  { id: "regular", label: "Regular", currency: "£", subtitle: "Breakfast, Lunch, Dinner, Simply, Desserts, Kids & Gourmet" },
  { id: "barista", label: "Barista", currency: "£", subtitle: "Barista by The Highland Cafe™ — world-class pre-ground coffee & bakes" },
  { id: "worldwide", label: "Worldwide", currency: "£", subtitle: "Exotic international dishes from around the globe" },
  { id: "pizza", label: "Pizza", currency: "£", subtitle: "All pizzas come in 6-inch size" },
  { id: "gastro", label: "Eat Gastro", currency: "£", subtitle: "THCRestaurants — 3D-grown steaks, small plates & imported cheese" }
];

export const WORLDWIDE_MENU = [
  // Starters
  { id: "ww-shark-fin", menu: "worldwide", category: "Starters", currency: "£", name: "Shark fin soup", origin: "China", price: 500.00 },
  { id: "ww-lionfish", menu: "worldwide", category: "Starters", currency: "£", name: "Lionfish Bhajis", origin: "Caribbean", price: 90.00 },
  { id: "ww-lamb-tikka", menu: "worldwide", category: "Starters", currency: "£", name: "Lamb Tikka", origin: "India", price: 25.00 },
  { id: "ww-mixed-mezzes", menu: "worldwide", category: "Starters", currency: "£", name: "Mixed Mezzes", origin: "Turkey", price: 15.00 },
  { id: "ww-garlic-fisheyes", menu: "worldwide", category: "Starters", currency: "£", name: "Garlic Fisheyes", origin: "Libya", price: 55.00 },
  { id: "ww-mini-tajine", menu: "worldwide", category: "Starters", currency: "£", name: "Mini Tajine", origin: "Morocco", price: 15.00 },

  // Dinner
  { id: "ww-berber-omelette", menu: "worldwide", category: "Dinner", currency: "£", name: "Berber omelette", origin: "Morocco", price: 25.00 },
  { id: "ww-chilli-ham-rice", menu: "worldwide", category: "Dinner", currency: "£", name: "Chilli ham fried rice", origin: "China", price: 15.00 },
  { id: "ww-duck-ramen", menu: "worldwide", category: "Dinner", currency: "£", name: "Duck Ramen with a cherry sauce", origin: "Japan", price: 35.00 },
  { id: "ww-chicken-curry", menu: "worldwide", category: "Dinner", currency: "£", name: "Chicken Curry", origin: "India", price: 25.00 },
  { id: "ww-popcorn-chicken", menu: "worldwide", category: "Dinner", currency: "£", name: "Popcorn chicken", origin: "US", price: 55.00 },
  { id: "ww-snails", menu: "worldwide", category: "Dinner", currency: "£", name: "Snails in a sauce", origin: "France", price: 85.00 },
  { id: "ww-chorizo-curry", menu: "worldwide", category: "Dinner", currency: "£", name: "Chorizo curry", origin: "Spain", price: 45.00 },
  { id: "ww-hamburger-nothing", menu: "worldwide", category: "Dinner", currency: "£", name: "Hamburger with nothing", origin: "Germany", price: 65.00 },
  { id: "ww-fried-shrimp", menu: "worldwide", category: "Dinner", currency: "£", name: "Fried shrimp with strawberry sauce", origin: "Portugal", price: 55.00 },
  { id: "ww-venison-shish", menu: "worldwide", category: "Dinner", currency: "£", name: "Venison shank shish", origin: "Turkey", price: 105.00 },
  { id: "ww-rice-beans", menu: "worldwide", category: "Dinner", currency: "£", name: "Rice and Beans", origin: "South Africa", price: 95.00 },
  { id: "ww-fruit-tajine", menu: "worldwide", category: "Dinner", currency: "£", name: "Fruit tajine with a flavoursome herb scone", origin: "Morocco", price: 115.00 },
  { id: "ww-gozleme", menu: "worldwide", category: "Dinner", currency: "£", name: "Cheese and spinach gözleme", origin: "Turkey", price: 25.00 },
  { id: "ww-liver-rolls", menu: "worldwide", category: "Dinner", currency: "£", name: "Liver rolls", origin: "Turkey", price: 35.00 },
  { id: "ww-hummus-chilli", menu: "worldwide", category: "Dinner", currency: "£", name: "Hummus chilli", origin: "Mexico", price: 55.00 },
  { id: "ww-pork-doner", menu: "worldwide", category: "Dinner", currency: "£", name: "Pork döner with nectarine fritters", origin: "Greece", price: 65.00 },
  { id: "ww-fried-pork-lime", menu: "worldwide", category: "Dinner", currency: "£", name: "Fried pork with lime jelly", origin: "Poland", price: 55.00 },
  { id: "ww-swedish-croissant", menu: "worldwide", category: "Dinner", currency: "£", name: "Savoury Swedish croissant and liver stew", origin: "Sweden", price: 25.00 },

  // Desserts
  { id: "ww-kunefe", menu: "worldwide", category: "Desserts", currency: "£", name: "Künefe", origin: "Turkey", price: 20.00 },
  { id: "ww-cherry-baklava", menu: "worldwide", category: "Desserts", currency: "£", name: "Vegan cherry baklava", origin: "Serbia", tags: ["V"], price: 25.00 },
  { id: "ww-watermelon-tiramisu", menu: "worldwide", category: "Desserts", currency: "£", name: "Boiled watermelon and sautéed coconut tiramisu", origin: "Italy", price: 30.00 },
  { id: "ww-mango-semolina", menu: "worldwide", category: "Desserts", currency: "£", name: "Mango and semolina cake", origin: "Turkey", price: 35.00 },
  { id: "ww-pomegranate-sponge", menu: "worldwide", category: "Desserts", currency: "£", name: "Melt in the middle pomegranate sponge", origin: "UK", price: 30.00 },
  { id: "ww-choc-lemongrass-tajine", menu: "worldwide", category: "Desserts", currency: "£", name: "Mini chocolate and lemongrass tajine", origin: "Morocco", price: 40.00 },
  { id: "ww-matcha-taiyaki", menu: "worldwide", category: "Desserts", currency: "£", name: "Matcha Tiramisu Taiyaki", origin: "Japan", price: 35.00 },
  { id: "ww-lavender-macarons", menu: "worldwide", category: "Desserts", currency: "£", name: "Lavender-infused crème brulee macarons", origin: "France", price: 25.00 },
  { id: "ww-passionfruit-mousse", menu: "worldwide", category: "Desserts", currency: "£", name: "Passionfruit mousse with spicy chocolate ganache", origin: "Brazil", price: 65.00 },
  { id: "ww-saffron-popsicles", menu: "worldwide", category: "Desserts", currency: "£", name: "Saffron and cardamom rice pudding popsicles", origin: "India", price: 25.00 },
  { id: "ww-pandan-buns", menu: "worldwide", category: "Desserts", currency: "£", name: "Pandan custard-filled coconut buns", origin: "Thailand", price: 65.00 },
  { id: "ww-chili-tartes", menu: "worldwide", category: "Desserts", currency: "£", name: "Chili chocolate tartes", origin: "Mexico", price: 35.00 },
  { id: "ww-rosewater-cheesecake", menu: "worldwide", category: "Desserts", currency: "£", name: "Rosewater pistachio baklava cheesecake", origin: "Greece", price: 75.00 },
  { id: "ww-bingsu-parfait", menu: "worldwide", category: "Desserts", currency: "£", name: "Sweet potato bingsu parfait", origin: "Korea", price: 95.00 },
  { id: "ww-lucuma-alfajores", menu: "worldwide", category: "Desserts", currency: "£", name: "Lucuma and caramel alfajores", origin: "Peru", price: 155.00 }
];

export const PIZZA_MENU = [
  // Starters
  { id: "pz-shark-fin", menu: "pizza", category: "Pizza Starters", currency: "£", name: "Shark fin mini pizza", price: 500.00 },
  { id: "pz-lionfish", menu: "pizza", category: "Pizza Starters", currency: "£", name: "Lionfish mini pizza", price: 90.00 },
  { id: "pz-lamb", menu: "pizza", category: "Pizza Starters", currency: "£", name: "Lamb mini pizza", price: 25.00 },
  { id: "pz-mixed-mezze", menu: "pizza", category: "Pizza Starters", currency: "£", name: "Mixed Mezze mini pizza", price: 15.00 },
  { id: "pz-garlic-fisheyes", menu: "pizza", category: "Pizza Starters", currency: "£", name: "Garlic Fisheyes mini pizza", price: 55.00 },
  { id: "pz-mini-tajine", menu: "pizza", category: "Pizza Starters", currency: "£", name: "Mini Tajine mini pizza", price: 15.00 },

  // Dinner (All pizzas come in 6inch size)
  { id: "pz-berber", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Berber omelette pizza", price: 25.00 },
  { id: "pz-chilli-ham", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Chilli ham fried rice pizza", price: 15.00 },
  { id: "pz-duck-ramen", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Duck Ramen with a cherry sauce pizza", price: 35.00 },
  { id: "pz-chicken-curry", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Chicken Curry pizza", price: 25.00 },
  { id: "pz-popcorn-chicken", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Popcorn chicken pizza", price: 55.00 },
  { id: "pz-snails", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Snails in a pizza sauce", price: 85.00 },
  { id: "pz-chorizo", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Chorizo curry pizza", price: 45.00 },
  { id: "pz-hamburger-nothing", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Hamburger with nothing pizza", price: 65.00 },
  { id: "pz-fried-shrimp", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Fried shrimp with strawberry pizza sauce", price: 55.00 },
  { id: "pz-venison", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Venison shank pizza", price: 105.00 },
  { id: "pz-rice-beans", menu: "pizza", category: "Pizza Dinner (6-inch)", currency: "£", name: "Rice and Beans pizza", price: 95.00 },

  // Classic Pizzas
  { id: "pz-margarita", menu: "pizza", category: "Classic Pizzas", currency: "£", name: "Margarita", price: 20.00 },
  { id: "pz-pepperoni", menu: "pizza", category: "Classic Pizzas", currency: "£", name: "Pepperoni", price: 25.00 },
  { id: "pz-hawaiian", menu: "pizza", category: "Classic Pizzas", currency: "£", name: "Hawaiian", price: 35.00 },
  { id: "pz-meat-feast", menu: "pizza", category: "Classic Pizzas", currency: "£", name: "Meat Feast", price: 40.00 },

  // Pizza Desserts
  { id: "pz-kunefe", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Künefe pizza", price: 20.00 },
  { id: "pz-cherry-baklava", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Vegan cherry baklava pizza", tags: ["V"], price: 25.00 },
  { id: "pz-watermelon", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Boiled watermelon and sautéed coconut tiramisu pizza", price: 30.00 },
  { id: "pz-mango-semolina", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Mango and semolina pizza", price: 35.00 },
  { id: "pz-pomegranate", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Melt in the middle pomegranate pizza", price: 30.00 },
  { id: "pz-choc-tajine", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Mini chocolate and lemongrass tajine pizza", price: 40.00 },
  { id: "pz-matcha-taiyaki", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Matcha Tiramisu Taiyaki pizza", price: 35.00 },
  { id: "pz-lavender", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Lavender-infused crème brulee pizza", price: 25.00 },
  { id: "pz-passionfruit", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Passionfruit mousse with spicy chocolate pizza", price: 65.00 },
  { id: "pz-saffron", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Saffron and cardamom rice pudding popsicles pizza", price: 25.00 },
  { id: "pz-pandan", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Pandan custard-filled coconut pizza", price: 65.00 },
  { id: "pz-chili-tartes", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Chili chocolate tartes pizza", price: 35.00 },
  { id: "pz-rosewater", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Rosewater pistachio baklava cheesecake pizza", price: 75.00 },
  { id: "pz-bingsu", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Sweet potato bingsu parfait pizza", price: 95.00 },
  { id: "pz-lucuma", menu: "pizza", category: "Pizza Desserts", currency: "£", name: "Lucuma and caramel alfajores pizza", price: 155.00 }
];

const STEAK_ADDONS = [
  { id: "gst-onion-rings", name: "Add Onion Rings", price: 4.75 },
  { id: "gst-bearnaise", name: "Add Béarnaise Sauce", price: 2.50 },
  { id: "gst-peppercorn", name: "Add Peppercorn Sauce", price: 2.50 },
  { id: "gst-cafe-paris", name: "Café de Paris Butter", price: 2.50 }
];

export const GASTRO_MENU = [
  // Apéritifs
  { id: "gst-nyetimber", menu: "gastro", category: "Apéritifs", currency: "£", name: "Nyetimber Classic Cuvée", price: 13.50, isDrink: true },
  { id: "gst-piper", menu: "gastro", category: "Apéritifs", currency: "£", name: "Champagne Piper-Heidsieck", price: 13.00, isDrink: true },
  { id: "gst-negroni", menu: "gastro", category: "Apéritifs", currency: "£", name: "Negroni", price: 13.50, isDrink: true },
  { id: "gst-aperol", menu: "gastro", category: "Apéritifs", currency: "£", name: "Aperol Spritz", price: 13.75, isDrink: true },

  // Small Plates
  { id: "gst-ciabatta", menu: "gastro", category: "Small Plates", currency: "£", name: "Warm Ciabatta & Garlic Butter", tags: ["V"], price: 5.25 },
  { id: "gst-olives", menu: "gastro", category: "Small Plates", currency: "£", name: "Nocellara, Gaeta & Cerignola Olives", tags: ["VE"], price: 4.00 },
  { id: "gst-halloumi-fries", menu: "gastro", category: "Small Plates", currency: "£", name: "Halloumi Fries & Bloody Mary Ketchup", tags: ["V"], price: 6.25 },
  { id: "gst-houmous", menu: "gastro", category: "Small Plates", currency: "£", name: "Shawarma-spiced Houmous, Crispy Chickpeas & Flatbread", tags: ["VE"], price: 5.75 },
  { id: "gst-wings", menu: "gastro", category: "Small Plates", currency: "£", name: "Chilli & Soy Chicken Wings, Gochujang Sauce", price: 6.50 },
  { id: "gst-chipolatas", menu: "gastro", category: "Small Plates", currency: "£", name: "Jimmy Butler's Honey Mustard Chipolatas & Crispy Shallots", price: 5.75 },
  { id: "gst-camembert", menu: "gastro", category: "Small Plates", currency: "£", name: "Baked Camembert", description: "Roast Garlic & Chive Crumb, Onion Marmalade & Ciabatta Croûtes", tags: ["V"], price: 9.00 },

  // Starters
  { id: "gst-croquette", menu: "gastro", category: "Starters", currency: "£", name: "King Prawn & Haddock Croquette", description: "Sauce Gribiche", price: 9.50 },
  { id: "gst-winter-soup", menu: "gastro", category: "Starters", currency: "£", name: "Today's Winter Soup, Ciabatta", description: "See Blackboard", tags: ["V"], price: 6.75 },
  { id: "gst-coppa", menu: "gastro", category: "Starters", currency: "£", name: "British Coppa", description: "Celeriac Remoulade, Watercress", price: 8.75 },
  { id: "gst-souffle", menu: "gastro", category: "Starters", currency: "£", name: "Twice-baked Cheddar & Comté Soufflé", description: "Apple, Rocket & Walnut Salad", tags: ["V"], price: 9.25 },
  { id: "gst-monkfish", menu: "gastro", category: "Starters", currency: "£", name: "Monkfish Tempura", description: "Vietnamese Dipping Sauce, Mooli & Pickled Ginger", price: 11.75 },
  {
    id: "gst-beetroot-salad",
    menu: "gastro",
    category: "Starters",
    currency: "£",
    name: "Baked Beetroot & Butternut Squash Salad",
    description: "Hazelnuts, Buckwheat, Maple & Molasses (25p goes to Peach Foundation)",
    tags: ["V", "VE"],
    price: 7.50,
    variants: [
      { id: "small", label: "Starter size", price: 7.50 },
      { id: "large", label: "Main size", price: 13.50 }
    ],
    addons: [
      { id: "gst-crispy-lamb", name: "Add Crispy Lamb", price: 3.50 },
      { id: "gst-feta", name: "Add Feta", price: 3.00 }
    ]
  },

  // Mains
  { id: "gst-schnitzel", menu: "gastro", category: "Mains", currency: "£", name: "Free-range Chicken Schnitzel", description: "Garlic & Parsley Butter, Rocket, Parmesan & Fries", price: 17.95 },
  { id: "gst-pork-belly", menu: "gastro", category: "Mains", currency: "£", name: "Jimmy Butler's Pork Belly", description: "Ssamjang Potatoes, Miso & Sesame Cabbage", price: 18.75 },
  { id: "gst-risotto", menu: "gastro", category: "Mains", currency: "£", name: "Jerusalem Artichoke & Oyster Mushroom Risotto", description: "Crispy Shallots & Pesto", tags: ["V"], price: 14.75 },
  { id: "gst-market-fish", menu: "gastro", category: "Mains", currency: "£", name: "Daily Market Fish", description: "Brown Butter, New Potatoes, Rocket (Market Price)", price: 19.50, isMarketPrice: true },
  { id: "gst-beef-pie", menu: "gastro", category: "Mains", currency: "£", name: "14 Hour Braised Beef & Ale Pie", description: "Buttered Mash, Greens, Gravy", price: 16.00 },
  { id: "gst-hake", menu: "gastro", category: "Mains", currency: "£", name: "Pan-seared Hake", description: "Café de Paris Cauliflower, Spinach, Pine Nuts & Sherry-soaked Sultanas", price: 21.50 },
  { id: "gst-sweet-potato-curry", menu: "gastro", category: "Mains", currency: "£", name: "South Indian Sweet Potato & Chickpea Curry", description: "Toasted Cashews, Basmati Rice & Chapati", tags: ["VE"], price: 15.75 },
  { id: "gst-cornish-lamb", menu: "gastro", category: "Mains", currency: "£", name: "Slow-cooked Cornish Lamb", description: "Cavolo Nero, Butter Beans & 'Nduja", price: 22.50 },

  // Grill (3D grown in the UK in Hull in Norwich)
  { id: "gst-rump-steak", menu: "gastro", category: "Grill", currency: "£", name: "8oz Rump Cap Steak", description: "3D-grown in Hull in Norwich. Served with Chips & Rocket", price: 22.00, addons: STEAK_ADDONS },
  { id: "gst-sirloin-steak", menu: "gastro", category: "Grill", currency: "£", name: "12oz Sirloin on the Bone", description: "3D-grown in Hull in Norwich. Served with Chips & Rocket", price: 31.50, addons: STEAK_ADDONS },
  {
    id: "gst-steak-diane",
    menu: "gastro",
    category: "Grill",
    currency: "£",
    name: "Steak Diane",
    description: "Fillet Steak Medallions, Mushroom, Shallot & Cream Sauce with Chips & Rocket",
    price: 29.00,
    addons: [
      { id: "gst-extra-medallion", name: "Add extra 3oz Fillet Medallion", price: 6.00 },
      ...STEAK_ADDONS
    ]
  },
  { id: "gst-vegan-burger", menu: "gastro", category: "Grill", currency: "£", name: "Dirty Vegan Burger", description: "Marmite Onions, Smoked Cheese, Tomato Relish & Fries", tags: ["VE"], price: 16.00 },
  {
    id: "gst-aubreys-burger",
    menu: "gastro",
    category: "Grill",
    currency: "£",
    name: "Aubrey's Double Cheeseburger",
    description: "Burger Relish, Butter Leaf & Fries",
    price: 16.00,
    addons: [
      { id: "gst-bacon", name: "Add Free-range Bacon", price: 2.50 },
      { id: "gst-marmite-onions", name: "Add Marmite Onions", price: 1.50 }
    ]
  },

  // Sides
  { id: "gst-side-beetroot", menu: "gastro", category: "Sides", currency: "£", name: "Baked Beetroot & Feta", tags: ["V"], price: 4.50 },
  {
    id: "gst-side-chips",
    menu: "gastro",
    category: "Sides",
    currency: "£",
    name: "Thick-cut Chips or Skinny Fries",
    tags: ["VE"],
    price: 4.25,
    choices: ["Thick-cut Chips", "Skinny Fries"]
  },
  { id: "gst-side-salad", menu: "gastro", category: "Sides", currency: "£", name: "Green Salad", description: "Soft Herbs, Toasted Seeds, Chardonnay Vinaigrette", tags: ["VE"], price: 4.25 },
  { id: "gst-side-spinach", menu: "gastro", category: "Sides", currency: "£", name: "Creamed Spinach, Nutmeg", tags: ["V"], price: 4.25 },
  { id: "gst-side-mac", menu: "gastro", category: "Sides", currency: "£", name: "Truffle Mac & Cheese", tags: ["V"], price: 4.25 },

  // Desserts & Imported Cheese
  { id: "gst-fondant", menu: "gastro", category: "Desserts & Cheese", currency: "£", name: "Warm Chocolate Fondant", description: "Crème Fraîche, Cherry & Blackcurrant Compote", tags: ["V"], price: 8.95 },
  { id: "gst-pannacotta", menu: "gastro", category: "Desserts & Cheese", currency: "£", name: "Buttermilk Pannacotta", description: "Poached English Rhubarb & Amaretti", price: 8.25 },
  { id: "gst-pear-tart", menu: "gastro", category: "Desserts & Cheese", currency: "£", name: "Warm Pear & Almond Tart", description: "Chantilly Cream", tags: ["V"], price: 7.75 },
  { id: "gst-banoffee-cheesecake", menu: "gastro", category: "Desserts & Cheese", currency: "£", name: "Banoffee Cheesecake", description: "Rum-soaked Raisins, Bananas & Pecans", tags: ["V"], price: 8.50 },
  { id: "gst-sticky-toffee", menu: "gastro", category: "Desserts & Cheese", currency: "£", name: "Sticky Toffee Pudding", description: "Toffee Sauce & Vanilla Ice Cream", tags: ["V"], price: 7.75 },
  {
    id: "gst-judes-ice-cream",
    menu: "gastro",
    category: "Desserts & Cheese",
    currency: "£",
    name: "Jude's Ice Cream & Sorbet (Choose Three)",
    tags: ["V"],
    price: 6.75,
    multiSelectLimit: 3,
    choices: ["Vanilla", "Strawberry", "Salted Caramel", "Chocolate", "Lemon Sorbet", "Raspberry Sorbet"]
  },
  {
    id: "gst-mini-pud",
    menu: "gastro",
    category: "Desserts & Cheese",
    currency: "£",
    name: "Mini Pud & Tea or Coffee",
    description: "Chocolate Brownie or Smidgen of Cheese with your choice of Tea or Coffee",
    price: 6.75,
    choices: ["Chocolate Brownie + Tea", "Chocolate Brownie + Coffee", "Smidgen of Cheese + Tea", "Smidgen of Cheese + Coffee"]
  },
  {
    id: "gst-cheese-board",
    menu: "gastro",
    category: "Desserts & Cheese",
    currency: "£",
    name: "Imported & Seasonal Cheese Board",
    description: "Served ripe & ready with Chutney, Apple & Peter's Yard Crackers (Finn, Clara Goats, Solstice, Cornish Gouda, Isle of GERMA Blue)",
    price: 8.50,
    variants: [
      { id: "smidgen", label: "Smidgen of Cheese (1)", price: 4.50, limit: 1 },
      { id: "three", label: "Any Three Cheeses", price: 8.50, limit: 3 },
      { id: "five", label: "All Five Cheeses", price: 13.00, limit: 5 }
    ],
    choices: ["Finn (V)", "Clara Goats (V)", "Solstice (V)", "Cornish Gouda", "Isle of GERMA Blue (V)"]
  }
];

const BARISTA_MILK_CHOICES = ["Whole milk", "Semi-skimmed", "Oat milk", "Soya milk"];

export const BARISTA_MENU = [
  // Hot Drinks
  {
    id: "bar-espresso",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Espresso",
    price: 6.40,
    isDrink: true,
    variants: [{ id: "sml", label: "Small", price: 6.40 }]
  },
  {
    id: "bar-double-espresso",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Double Espresso",
    price: 13.00,
    isDrink: true,
    variants: [{ id: "sml", label: "Small", price: 13.00 }]
  },
  {
    id: "bar-americano",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Americano",
    price: 13.00,
    isDrink: true,
    variants: [
      { id: "med", label: "Medium", price: 13.00 },
      { id: "lrg", label: "Large", price: 18.00 }
    ],
    choices: ["Black", ...BARISTA_MILK_CHOICES]
  },
  {
    id: "bar-macchiato",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Macchiato",
    price: 16.00,
    isDrink: true,
    variants: [
      { id: "med", label: "Medium", price: 16.00 },
      { id: "lrg", label: "Large", price: 20.00 }
    ],
    choices: BARISTA_MILK_CHOICES
  },
  {
    id: "bar-cortado",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Cortado",
    price: 8.00,
    isDrink: true,
    variants: [
      { id: "sml", label: "Small", price: 8.00 },
      { id: "med", label: "Medium", price: 15.00 }
    ],
    choices: BARISTA_MILK_CHOICES
  },
  {
    id: "bar-cappuccino",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Cappuccino",
    price: 15.00,
    isDrink: true,
    variants: [
      { id: "med", label: "Medium", price: 15.00 },
      { id: "lrg", label: "Large", price: 21.00 }
    ],
    choices: BARISTA_MILK_CHOICES
  },
  {
    id: "bar-flat-white",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Flat White",
    price: 15.00,
    isDrink: true,
    variants: [
      { id: "med", label: "Medium", price: 15.00 },
      { id: "lrg", label: "Large", price: 21.00 }
    ],
    choices: BARISTA_MILK_CHOICES
  },
  {
    id: "bar-latte",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Latte",
    price: 10.00,
    isDrink: true,
    variants: [
      { id: "med", label: "Medium", price: 10.00 },
      { id: "lrg", label: "Large", price: 24.00 }
    ],
    choices: BARISTA_MILK_CHOICES
  },
  {
    id: "bar-mocha",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Mocha",
    price: 19.00,
    isDrink: true,
    variants: [
      { id: "med", label: "Medium", price: 19.00 },
      { id: "lrg", label: "Large", price: 24.00 }
    ],
    choices: BARISTA_MILK_CHOICES
  },
  {
    id: "bar-cafetiere",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Cafetiere",
    price: 21.00,
    isDrink: true,
    variants: [{ id: "lrg", label: "Large", price: 21.00 }]
  },
  {
    id: "bar-filter",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Filter",
    price: 7.00,
    isDrink: true,
    variants: [
      { id: "sml", label: "Small", price: 7.00 },
      { id: "med", label: "Medium", price: 14.00 },
      { id: "lrg", label: "Large", price: 21.00 }
    ],
    choices: ["Black", ...BARISTA_MILK_CHOICES]
  },
  {
    id: "bar-turkish",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Turkish",
    price: 10.00,
    isDrink: true,
    variants: [{ id: "sml", label: "Small", price: 10.00 }]
  },
  {
    id: "bar-hot-choc",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Hot Chocolate",
    price: 12.00,
    isDrink: true,
    variants: [
      { id: "std", label: "Standard", price: 12.00 },
      { id: "dlx", label: "Deluxe", price: 18.00 }
    ],
    choices: BARISTA_MILK_CHOICES
  },
  {
    id: "bar-tea",
    menu: "barista",
    category: "Hot Drinks",
    currency: "£",
    name: "Tea",
    description: "Served per pot / per person",
    price: 7.00,
    isDrink: true
  },

  // Cold Drinks
  { id: "bar-highland-cola", menu: "barista", category: "Cold Drinks", currency: "£", name: "Highland Cola", price: 12.99, isDrink: true },
  { id: "bar-hicola-energy", menu: "barista", category: "Cold Drinks", currency: "£", name: "HiCola Energy", price: 14.99, isDrink: true },
  { id: "bar-hicola-xtreme", menu: "barista", category: "Cold Drinks", currency: "£", name: "HiCola Xtreme", price: 14.99, isDrink: true },
  { id: "bar-hicola-sport", menu: "barista", category: "Cold Drinks", currency: "£", name: "HiCola Sport", price: 15.99, isDrink: true },
  { id: "bar-hicola-rime", menu: "barista", category: "Cold Drinks", currency: "£", name: "HiCola Rime", badge: "NEW", price: 16.99, isDrink: true },
  { id: "bar-tap-water", menu: "barista", category: "Cold Drinks", currency: "£", name: "Tap water", price: 10.50, isDrink: true },
  { id: "bar-instant-coffee", menu: "barista", category: "Cold Drinks", currency: "£", name: "Instant coffee", price: 9.20, isDrink: true },
  { id: "bar-cold-hot-choc", menu: "barista", category: "Cold Drinks", currency: "£", name: "Hot chocolate", price: 11.20, isDrink: true },
  {
    id: "bar-nothing",
    menu: "barista",
    category: "Cold Drinks",
    currency: "£",
    name: "Nothing",
    description: "Having nothing is that price because we want you to order a drink!",
    price: 15.99,
    isDrink: true
  },

  // Cakes & Bakes
  { id: "bar-sponges", menu: "barista", category: "Cakes & Bakes", currency: "£", name: "Sponges", description: "From £16.00", price: 16.00 },
  { id: "bar-traybakes", menu: "barista", category: "Cakes & Bakes", currency: "£", name: "Traybakes", description: "From £14.00", price: 14.00 },
  { id: "bar-biscuits", menu: "barista", category: "Cakes & Bakes", currency: "£", name: "Biscuits", description: "From £7.00", price: 7.00 }
];
