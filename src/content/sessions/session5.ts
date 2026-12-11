import type { SessionLevelData } from './types'

const FOOD_PRODUCTS_CARD =
  'Semacio Store sells different kinds of food products. Customers can buy canned sardines, instant noodles, and biscuits. These products provide food that people can prepare or eat at home. The store offers several food choices for customers.'

const SCHOOL_SUPPLIES_CARD =
  'Semacio Store sells school supplies such as notebooks, crayons, and pens. Learners use notebooks to write their lessons, crayons to color pictures and drawings, and pens to write notes. These supplies help learners complete their schoolwork.'

const THREE_PRODUCT_CARDS =
  'CARD 1 — FOOD PRODUCTS: Semacio Store sells sardines, noodles, and biscuits that customers can prepare or eat.\nCARD 2 — SCHOOL SUPPLIES: Semacio Store sells notebooks, crayons, and pens that learners use for schoolwork.\nCARD 3 — CLEANING PRODUCTS: Semacio Store sells detergent and cleaning soap that customers use to wash clothes and clean household items.'

const SHOPPING_LIST_TEXT =
  'The customer needs to buy several products for preparing food at home. She needs rice for cooking meals, canned sardines for a quick dish, and cooking oil for frying food. These products will be used to prepare meals for her family.'

const CUSTOMER_ORDERS_TEXT =
  'Customer 1 — Aling Rosa: "I need detergent powder and laundry soap to wash our family\'s clothes."\nCustomer 2 — Ben: "I need a notebook and a pen to complete my school activities."\nCustomer 3 — Mang Lito: "I need canned sardines and instant noodles to prepare food at home."'

const PRODUCT_RECORDS_TEXT =
  'RECORD A — FOOD PRODUCTS: Semacio Store sells canned sardines, instant noodles, and biscuits. Customers can use sardines and noodles to prepare meals, while biscuits can be eaten as snacks.\nRECORD B — SCHOOL SUPPLIES: Semacio Store sells notebooks, pencils, pens, and erasers. Learners use these materials to write lessons, answer activities, and correct their work.\nRECORD C — HOUSEHOLD PRODUCTS: Semacio Store sells detergent, laundry soap, and shampoo. Customers use these products to wash clothes and maintain personal cleanliness.'

export const SESSION_5: SessionLevelData = {
  id: 5,
  slug: 'semacio-store',
  locationName: 'Semacio Store',
  title: 'Level 5: Semacio Store',
  competencyCode: 'EN5LR-I-2',
  competencyTitle: 'Making Generalizations from Informational Texts',
  shortTopic: 'Making Generalizations',
  rewardPupId: 'kobe',
  skillId: 'key-details',
  sceneImage: '/assets/quest/scene-level-5.webp',
  stages: {
    discussion: {
      id: 'discussion',
      title: 'Discussion: Making Generalizations',
      subtitle: 'Connect main ideas and details at Semacio Store',
      introMood: 'welcome',
      nextCtaLabel: 'Start Easy Level',
      completionTitle: 'Making Generalizations Discussion Complete!',
      completionMessage:
        'Great work, Junior Reporter! Remember: find the main idea, check the supporting details, see what they share, and form a reasonable generalization supported by the evidence.',
      steps: [
        {
          id: 's5-d1-welcome',
          kind: 'briefing',
          title: 'Destination: Semacio Store, Quezon',
          sceneImage: '/assets/quest/scene-level-5.webp',
          cardoMood: 'welcome',
          cardoPrompt:
            'Welcome to Semacio Store! The storekeeper needs our help organizing mixed-up shelves, replacing missing labels, and finishing her store report with one clear message.',
          body: 'We have three investigation tasks: discover the main idea, collect supporting details, and build a reasonable generalization!',
          ctaLabel: 'Start Mission',
        },
        {
          id: 's5-d2-common',
          kind: 'single-choice',
          title: 'Mission 1: Organize the Shelf',
          clueImage: '/assets/quest/store-food.webp',
          clueImageAlt: 'Food products including a sack of rice, canned food, milk, and snacks.',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt:
            'Look at these three shelf items: canned sardines, instant noodles, and biscuits. The shelf label is missing — what do they have in common?',
          passageTitle: 'Mystery Shelf Items',
          passage: 'On the first shelf, you see: Canned Sardines, Instant Noodles, and Biscuits.',
          prompt: 'What do these three products have in common?',
          options: [
            {
              id: 'a',
              text: 'They are all cleaning materials.',
              feedback: 'Good try! Look at the products again. What are sardines, noodles, and biscuits used for?',
            },
            { id: 'b', text: 'They are all food products.' },
            {
              id: 'c',
              text: 'They are all school supplies.',
              feedback: 'Check again! Would you write lessons on sardines or biscuits?',
            },
          ],
          correctId: 'b',
          hint: 'Think about what people do with sardines, noodles, and biscuits at home.',
          explanation:
            'Excellent! Even though the products are different, they all belong to the same group because they are food products.',
        },
        {
          id: 's5-d3-main-idea',
          kind: 'single-choice',
          title: 'Find the Main Message',
          clueImage: '/assets/quest/store-food.webp',
          clueImageAlt: 'Food products including a sack of rice, canned food, milk, and snacks.',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt:
            'Great! We found the shelf label. Now read the product information card and find what the whole text is mainly telling us.',
          passageTitle: 'Food Products at Semacio Store',
          passage: FOOD_PRODUCTS_CARD,
          prompt: 'What is the main idea of the text?',
          options: [
            {
              id: 'a',
              text: 'Semacio Store sells biscuits.',
              feedback: 'Remember, we are looking for the message of the whole text, not just one detail.',
            },
            {
              id: 'b',
              text: 'Semacio Store offers different food products for customers.',
            },
            {
              id: 'c',
              text: 'Instant noodles can be prepared at home.',
              feedback: 'That is only one supporting detail. Look for the big message that covers all the items!',
            },
          ],
          correctId: 'b',
          hint: 'Pick the sentence that includes all the food products mentioned in the paragraph.',
          explanation:
            'That is right! The text mentions several food products, and they all connect to one central message.',
          clueBadge: {
            title: 'MAIN IDEA',
            definition:
              'The main idea is the most important message or central point of a text. Example: Semacio Store offers different food products for customers.',
          },
        },
        {
          id: 's5-d4-supporting',
          kind: 'multi-select',
          title: 'Mission 2: Collect the Product Clues',
          clueImage: '/assets/quest/store-school.webp',
          clueImageAlt:
            'School supplies including a backpack, notebooks, pencils, and a ruler.',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt:
            'Now let us examine the school supplies shelf! Read the card carefully and find TWO details that support the main idea.',
          passageTitle: 'School Supplies at Semacio Store',
          passage: SCHOOL_SUPPLIES_CARD,
          prompt:
            'The main idea is that school supplies help learners complete their schoolwork. Which TWO details support this idea?',
          selectCount: 2,
          items: [
            { id: 'a', text: 'Learners use notebooks to write their lessons.' },
            { id: 'b', text: 'Crayons help learners color pictures and drawings.' },
            { id: 'c', text: 'Semacio Store sells canned sardines.' },
            { id: 'd', text: 'Biscuits are food products.' },
          ],
          correctIds: ['a', 'b'],
          retryFeedback:
            'Look carefully! Choose only the statements that explain how learners use school supplies for schoolwork.',
          hint: 'Find the sentences about notebooks and crayons from the School Supplies card.',
          explanation:
            'Excellent! Notebooks and crayons are both supporting details that explain how school supplies help learners.',
          clueBadge: {
            title: 'SUPPORTING DETAILS',
            definition:
              'Supporting details are facts, examples, or information that explain or support the main idea (notebooks for lessons, crayons for drawings, pens for notes).',
          },
        },
        {
          id: 's5-d5-match-products',
          kind: 'match-slots',
          layout: 'cards',
          title: 'Match Each Product to Its Detail',
          cardoMood: 'explain',
          cardoPrompt:
            'Let us connect each school supply on the shelf to how learners use it!',
          prompt: 'Match each product to its supporting detail.',
          slots: [
            { id: 'notebook', label: 'Notebook', correctChoiceId: 'lessons' },
            { id: 'crayon', label: 'Crayon', correctChoiceId: 'color' },
            { id: 'pen', label: 'Pen', correctChoiceId: 'notes' },
          ],
          choices: [
            { id: 'color', text: 'Color pictures and drawings' },
            { id: 'lessons', text: 'Used to write lessons' },
            { id: 'notes', text: 'Used to write notes' },
          ],
          hint: 'Re-read the School Supplies card: notebooks write lessons, crayons color, and pens write notes.',
          explanation:
            'Wonderful! You connected each product to the supporting detail that explains it.',
        },
        {
          id: 's5-d6-bigger-msg',
          kind: 'single-choice',
          title: 'Mission 3: Discover the Bigger Message',
          clueGallery: [
            { image: '/assets/quest/store-food.webp', label: 'Food Products' },
            { image: '/assets/quest/store-school.webp', label: 'School Supplies' },
            { image: '/assets/quest/store-cleaning.webp', label: 'Cleaning Products' },
          ],
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt:
            'Look carefully at all three product groups below. They are different items, yet they share a bigger message about the store!',
          passageTitle: 'Three Product Information Cards',
          passage: THREE_PRODUCT_CARDS,
          prompt: 'What do these three groups of products tell us about Semacio Store?',
          options: [
            {
              id: 'a',
              text: 'Semacio Store sells only food products.',
              feedback: 'Look again! The store also sells school supplies and cleaning products.',
            },
            {
              id: 'b',
              text: 'Semacio Store offers different products that customers can use for everyday needs.',
            },
            {
              id: 'c',
              text: 'Semacio Store sells only school supplies.',
              feedback: 'Check Card 1 and Card 3 — there is much more than school supplies!',
            },
          ],
          correctId: 'b',
          hint: 'Find the broader statement that connects food, school supplies, and cleaning products together.',
          explanation:
            'Congratulations! You combined details from different groups into one broader statement — that is a generalization!',
          clueBadge: {
            title: 'MAKING GENERALIZATIONS',
            definition:
              'A generalization is a broad statement formed by examining several related facts, examples, or details. It expresses a bigger idea supported by the information.',
          },
        },
        {
          id: 's5-d7-steps-guide',
          kind: 'briefing',
          title: 'How Do We Make a Generalization?',
          cardoMood: 'explain',
          cardoPrompt:
            'Remember these four steps, Junior Reporter! They help us make careful, reasonable generalizations from any informational text.',
          body: 'Follow this 4-step reporter checklist before writing a generalization:',
          reviewCards: [
            {
              title: 'Step 1: Identify Main Idea',
              body: 'Ask: What is the text mainly about?',
            },
            {
              title: 'Step 2: Find Supporting Details',
              body: 'Ask: What facts or examples explain the main idea?',
            },
            {
              title: 'Step 3: Connect the Details',
              body: 'Ask: What do the details have in common?',
            },
            {
              title: 'Step 4: Form a Generalization',
              body: 'Write one broader statement supported by all the clues.',
            },
          ],
          ctaLabel: 'Practice Generalizing',
        },
        {
          id: 's5-d8-complete-gen',
          kind: 'single-choice',
          title: 'Practice Completing a Generalization',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt:
            'Complete this generalization using what we discovered across food, school supplies, and cleaning items.',
          prompt: 'Complete the statement: "Neighborhood stores can help customers by ________."',
          options: [
            { id: 'a', text: 'selling only one kind of product' },
            { id: 'b', text: 'providing different products for everyday needs' },
            { id: 'c', text: 'selling exactly the same products everywhere' },
          ],
          correctId: 'b',
          hint: 'Semacio Store carries meals, school items, and cleaning soaps for daily life.',
          explanation:
            'That is right! You combined the product information into a broader statement supported by the evidence.',
        },
        {
          id: 's5-d9-reasonable',
          kind: 'single-choice',
          title: 'Mission 4: Reasonable or Unsupported?',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt:
            'The storekeeper wrote three sample statements. Watch out for extreme words like "all" or "every" when our evidence does not prove them!',
          prompt:
            'Which statement is a reasonable generalization based on the products we investigated?',
          options: [
            {
              id: 'a',
              text: 'All stores in Quezon sell exactly the same products.',
              feedback:
                'Careful! We only investigated Semacio Store, so saying "all stores" go too far without proof.',
            },
            {
              id: 'b',
              text: 'Neighborhood stores can offer different products that customers use in their daily lives.',
            },
            {
              id: 'c',
              text: 'Every customer buys food, school supplies, and cleaning products every day.',
              feedback:
                'Watch out for "Every customer ... every day"! Our cards do not prove what every shopper buys daily.',
            },
          ],
          correctId: 'b',
          hint: 'Words like "some", "many", and "can" keep a generalization accurate and supported.',
          explanation:
            'Excellent! Words like "all", "every", and "always" often make a claim too broad unless the text proves it.',
          clueBadge: {
            title: 'REASONABLE vs. UNSUPPORTED',
            definition:
              'A reasonable generalization uses evidence and careful words (can, some, many). An unsupported statement makes extreme claims (all, every, always) without proof.',
          },
        },
        {
          id: 's5-d10-sort-supported',
          kind: 'sort-groups',
          title: 'Sort: Supported or Unsupported?',
          cardoMood: 'explain',
          cardoPrompt:
            'Examine each statement carefully! Place it in Supported if the Semacio Store details back it up, or Unsupported if it claims too much.',
          prompt: 'Sort each statement into Supported or Unsupported.',
          groups: [
            { id: 'supported', label: 'Supported' },
            { id: 'unsupported', label: 'Unsupported' },
          ],
          cards: [
            {
              id: 'c1',
              text: 'Neighborhood stores can sell products for different daily needs.',
              correctGroupId: 'supported',
            },
            {
              id: 'c2',
              text: 'Every store in Quezon sells exactly the same products.',
              correctGroupId: 'unsupported',
            },
            {
              id: 'c3',
              text: 'Some products sold in stores are useful for schoolwork.',
              correctGroupId: 'supported',
            },
            {
              id: 'c4',
              text: 'All customers buy cleaning products every day.',
              correctGroupId: 'unsupported',
            },
          ],
          hint: 'Check clue words: "can" and "some" match our evidence; "every" and "all" claim more than our cards show.',
          explanation:
            'Great work! Statements 1 and 3 match the product cards, while Statements 2 and 4 make unsupported "every/all" claims.',
        },
        {
          id: 's5-d11-arrange-final',
          kind: 'order-rank',
          title: 'Mission 5: Build the Storekeeper’s Final Line',
          cardoMood: 'explain',
          cardoPrompt:
            'Help complete the storekeeper’s report! Arrange these four phrases in order to build one clear generalization.',
          prompt: 'Tap the phrases in order to form the completed generalization.',
          slotLabels: ['Part 1', 'Part 2', 'Part 3', 'Part 4'],
          cards: [
            { id: 'p3', text: 'different products' },
            { id: 'p1', text: 'Neighborhood stores' },
            { id: 'p4', text: "for customers' everyday needs." },
            { id: 'p2', text: 'can provide' },
          ],
          correctOrder: ['p1', 'p2', 'p3', 'p4'],
          hint: 'Start with the subject ("Neighborhood stores"), then the action ("can provide"), then what and why.',
          explanation:
            'Fantastic! "Neighborhood stores can provide different products for customers\' everyday needs."',
        },
        {
          id: 's5-d12-report-done',
          kind: 'briefing',
          title: 'Semacio Store Report Complete!',
          cardoMood: 'celebrate',
          cardoPrompt:
            'Storekeeper: "Wonderful! Now my report is complete and the shelves are organized. Thank you!" You are ready for the Easy Level challenge!',
          body: 'SEMACIO STORE REPORT — Main Idea: Semacio Store offers different products for everyday needs. Supporting Details: food (sardines, noodles, biscuits), school supplies (notebooks, crayons, pens), cleaning products (detergent, soap). Generalization: Neighborhood stores can provide different products that help customers meet their everyday needs.',
          ctaLabel: 'Finish Discussion',
        },
      ],
    },
    easy: {
      id: 'easy',
      title: "Easy Level: The Customer's Shopping List",
      subtitle: 'Find the main idea, supporting items, and best generalization',
      introMood: 'welcome',
      nextCtaLabel: 'Continue to Medium Level',
      completionTitle: 'Easy Level Completed!',
      completionMessage:
        'Excellent job, Junior Reporter! You gave the shopping list a clear heading, picked the matching grocery items, and chose a supported generalization!',
      steps: [
        {
          id: 's5-e1-intro',
          kind: 'briefing',
          title: "The Customer's Shopping List",
          cardoMood: 'welcome',
          cardoPrompt:
            'A customer just walked into Semacio Store with a confusing shopping list! Help her figure out the main idea, gather the right shelf items, and complete her list message.',
          body: 'Read the short shopping list note carefully and solve all three tasks.',
          ctaLabel: 'Start Easy Level',
        },
        {
          id: 's5-e2-main-idea',
          kind: 'single-choice',
          title: "Challenge 1: Find the List's Main Idea",
          clueImage: '/assets/quest/store-food.webp',
          clueImageAlt: 'Food products including a sack of rice, canned food, milk, and snacks.',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Before we grab anything from the shelves, let us identify what the whole shopping list is mainly about!',
          passageTitle: "Customer's Shopping List",
          passage: SHOPPING_LIST_TEXT,
          prompt: 'Tap the statement that best tells what the whole text is mainly about.',
          options: [
            { id: 'a', text: 'The customer needs canned sardines.' },
            { id: 'b', text: 'The customer needs products for preparing family meals.' },
            { id: 'c', text: 'The customer uses cooking oil for frying.' },
          ],
          correctId: 'b',
          hint: 'Which sentence covers rice, canned sardines, AND cooking oil together?',
          explanation:
            'Great job! Now the shopping list gets its heading: Products for Preparing Family Meals.',
        },
        {
          id: 's5-e3-select-products',
          kind: 'multi-select',
          title: 'Challenge 2: Collect the Supporting Products',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Look at the six items on the shelves. Tap the THREE products that match the customer’s meal-prep list!',
          passageTitle: 'Products for Preparing Family Meals',
          passage: SHOPPING_LIST_TEXT,
          prompt: 'Tap the three products that support the main idea of preparing family meals.',
          selectCount: 3,
          items: [
            { id: 'pen', text: 'Pen' },
            { id: 'rice', text: 'Rice' },
            { id: 'notebook', text: 'Notebook' },
            { id: 'sardines', text: 'Sardines' },
            { id: 'soap', text: 'Laundry Soap' },
            { id: 'oil', text: 'Cooking Oil' },
          ],
          correctIds: ['rice', 'sardines', 'oil'],
          hint: 'Check the shopping list note again: which three food ingredients are listed for cooking?',
          explanation:
            'Wonderful! Rice, sardines, and cooking oil all go into the customer’s shopping basket.',
        },
        {
          id: 's5-e4-generalization',
          kind: 'single-choice',
          title: 'Challenge 3: Complete the Shopping Clue',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'We have the Main Idea and the three Supporting Details (rice, sardines, cooking oil). Which generalization is best supported by this list?',
          passageTitle: 'Collected Clues',
          passage:
            'Main Idea: The customer needs products for preparing family meals.\nSupporting Details: Rice is used for cooking meals. Canned sardines can be used for a quick dish. Cooking oil is used for frying food.',
          prompt: 'Which generalization is best supported by the shopping list?',
          options: [
            { id: 'a', text: 'All families buy the same food products every day.' },
            { id: 'b', text: 'Grocery products can help families prepare meals at home.' },
            { id: 'c', text: 'Every grocery product must be cooked in oil.' },
          ],
          correctId: 'b',
          hint: 'Avoid "All families" or "Every grocery product" — look for a careful, true statement.',
          explanation:
            'Excellent! "Grocery products can help families prepare meals at home" fits all our evidence without exaggerating.',
        },
      ],
    },
    medium: {
      id: 'medium',
      title: 'Medium Level: The Mixed-Up Customer Orders',
      subtitle: 'Connect three customer orders to their needs and generalize',
      introMood: 'explain',
      nextCtaLabel: 'Continue to Hard Level',
      completionTitle: 'Medium Level Completed!',
      completionMessage:
        'Great work, Junior Reporter! All three customers received the right bags and the storekeeper’s report is finally complete!',
      steps: [
        {
          id: 's5-m1-intro',
          kind: 'briefing',
          title: 'The Mixed-Up Customer Orders',
          cardoMood: 'welcome',
          cardoPrompt:
            'Storekeeper: "Oh no! Three customers came to pick up their orders, and I accidentally mixed up their slips!" Let us inspect the clues carefully.',
          body: 'Read each customer’s description to identify the main idea, match the right order bags, and finish the report.',
          ctaLabel: 'Start Medium Level',
        },
        {
          id: 's5-m2-main-idea',
          kind: 'single-choice',
          title: 'Challenge 1: Identify the Main Idea',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Each customer has a different reason for buying their items. What connects all three orders?',
          passageTitle: 'The Three Customers',
          passage: CUSTOMER_ORDERS_TEXT,
          prompt: 'What is the information mainly about?',
          options: [
            { id: 'a', text: 'Customers at Semacio Store buy only food products.' },
            {
              id: 'b',
              text: 'Customers buy different products from Semacio Store to meet their everyday needs.',
            },
            { id: 'c', text: 'Customers at Semacio Store always buy the same products.' },
          ],
          correctId: 'b',
          hint: 'One customer needs laundry soap, one needs school supplies, and one needs food!',
          explanation:
            'Great job! You found the main idea connecting washing clothes, schoolwork, and preparing food.',
        },
        {
          id: 's5-m3-match-bags',
          kind: 'match-slots',
          layout: 'cards',
          title: 'Challenge 2: Match Bags to Customers',
          cardoMood: 'explain',
          cardoPrompt:
            'Match each mystery order bag on the counter to the customer whose need fits those items.',
          passageTitle: 'Customer Descriptions',
          passage: CUSTOMER_ORDERS_TEXT,
          prompt: 'Select the correct customer for each order bag.',
          slots: [
            {
              id: 'bag-a',
              label: 'Order Bag A',
              prompt: 'Detergent powder and laundry soap',
              iconImage: '/assets/quest/store-cleaning.webp',
              correctChoiceId: 'rosa',
            },
            {
              id: 'bag-b',
              label: 'Order Bag B',
              prompt: 'Notebook and pen',
              iconImage: '/assets/quest/store-school.webp',
              correctChoiceId: 'ben',
            },
            {
              id: 'bag-c',
              label: 'Order Bag C',
              prompt: 'Canned sardines and instant noodles',
              iconImage: '/assets/quest/store-food.webp',
              correctChoiceId: 'lito',
            },
          ],
          choices: [
            { id: 'lito', text: 'Mang Lito' },
            { id: 'rosa', text: 'Aling Rosa' },
            { id: 'ben', text: 'Ben' },
          ],
          hint: 'Check what each person wants to do: wash clothes, finish school activities, or cook food.',
          explanation:
            'Excellent! Order Bag A is Aling Rosa’s, Order Bag B is Ben’s, and Order Bag C is Mang Lito’s.',
        },
        {
          id: 's5-m4-evidence',
          kind: 'multi-select',
          title: 'Challenge 3: Select Supporting Evidence',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Now check the storekeeper’s order report. Choose the THREE statements directly supported by our customers’ orders.',
          passageTitle: 'Report Main Idea',
          passage:
            'Main Idea: Customers buy different products from Semacio Store to meet their everyday needs.',
          prompt: 'Select the THREE statements that support the main idea.',
          selectCount: 3,
          items: [
            { id: 'a', text: 'Aling Rosa buys detergent and laundry soap for washing clothes.' },
            { id: 'b', text: 'Mang Lito buys canned sardines and noodles to prepare food.' },
            { id: 'c', text: 'Every customer buys the same products.' },
            { id: 'd', text: 'Ben buys a notebook and pen for schoolwork.' },
            { id: 'e', text: 'Semacio Store sells only food products.' },
          ],
          correctIds: ['a', 'b', 'd'],
          hint: 'Pick the three true details about Aling Rosa, Mang Lito, and Ben.',
          explanation:
            'Great work! Those three customer details prove how different store items meet different everyday needs.',
        },
        {
          id: 's5-m5-complete',
          kind: 'single-choice',
          title: 'Challenge 4: Complete the Storekeeper’s Generalization',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'One part of the storekeeper’s final sentence is missing. Choose the phrase that forms a reasonable generalization.',
          passageTitle: 'Clues from the Customer Orders',
          passage:
            'Cleaning products are used for washing clothes. School supplies are used for schoolwork. Food products are used for preparing meals.',
          prompt: 'Complete the generalization: "Neighborhood stores can help customers ________."',
          options: [
            { id: 'a', text: 'buy the same products every day' },
            { id: 'b', text: 'meet different everyday needs' },
            { id: 'c', text: 'purchase only food products' },
            { id: 'd', text: 'find all products at the same price' },
          ],
          correctId: 'b',
          hint: 'Look for the phrase that covers laundry, schoolwork, AND meals together.',
          explanation:
            'Excellent! Aling Rosa, Ben, and Mang Lito each got what they needed — proving stores help customers meet different everyday needs!',
        },
      ],
    },
    hard: {
      id: 'hard',
      title: 'Hard Level: The Misleading Product Poster',
      subtitle: 'Audit wrong claims with evidence and construct your own generalization',
      introMood: 'explain',
      nextCtaLabel: 'Return to Community Map',
      completionTitle: 'Level 5 Complete!',
      completionMessage:
        'Mission Accomplished at Semacio Store! You separated supported facts from misleading claims and constructed a clear final generalization!',
      steps: [
        {
          id: 's5-h1-intro',
          kind: 'briefing',
          title: 'The Suspicious Product Poster',
          sceneImage: '/assets/quest/scene-level-5.webp',
          cardoMood: 'welcome',
          cardoPrompt:
            'Wait! Before the storekeeper hangs a new poster near the counter, she worries some sentences on it might mislead customers. Let us fact-check it with real store records!',
          body: 'POSTER DRAFT: (1) "Every customer buys the same products." (2) "All products in the store are used for cooking." (3) "Semacio Store sells products for different everyday needs."',
          ctaLabel: 'Investigate Records',
        },
        {
          id: 's5-h2-main-idea',
          kind: 'single-choice',
          title: 'Challenge 1: Investigate the Product Records',
          clueGallery: [
            { image: '/assets/quest/store-food.webp', label: 'Food Products' },
            { image: '/assets/quest/store-school.webp', label: 'School Supplies' },
            { image: '/assets/quest/store-cleaning.webp', label: 'Cleaning Products' },
          ],
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Read Records A, B, and C carefully before judging the poster. What is the main idea connecting all three records?',
          passageTitle: 'Semacio Store Product Records',
          passage: PRODUCT_RECORDS_TEXT,
          prompt: 'Select the main idea that connects all three product records.',
          options: [
            { id: 'a', text: 'Semacio Store mainly sells products for preparing meals.' },
            {
              id: 'b',
              text: 'Semacio Store offers different products for food, schoolwork, and household needs.',
            },
            { id: 'c', text: 'Semacio Store sells school supplies that learners use in class.' },
            { id: 'd', text: 'Semacio Store sells cleaning products for washing clothes.' },
          ],
          correctId: 'b',
          hint: 'Do not pick a choice that covers only one record — pick the one that includes all three!',
          explanation:
            'Spot on! Record A is food, Record B is schoolwork, and Record C is household cleanliness.',
        },
        {
          id: 's5-h3-evidence',
          kind: 'multi-select',
          title: 'Challenge 2: Select Strongest Supporting Evidence',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Check this claim: "Products sold at Semacio Store can help customers with different everyday activities." Pick the THREE pieces of evidence from the records that prove it.',
          passageTitle: 'Semacio Store Product Records',
          passage: PRODUCT_RECORDS_TEXT,
          prompt: 'Select the THREE statements that best support the claim.',
          selectCount: 3,
          items: [
            { id: 'a', text: 'Customers can use sardines and noodles to prepare meals.' },
            { id: 'b', text: 'All products sold at Semacio Store are food items.' },
            {
              id: 'c',
              text: 'Customers use detergent and shampoo for cleaning and personal hygiene.',
            },
            { id: 'd', text: 'Every customer buys all the products in the store.' },
            { id: 'e', text: 'Learners use notebooks and pencils for schoolwork.' },
          ],
          correctIds: ['a', 'c', 'e'],
          hint: 'Pick one true fact from Record A (food), one from Record C (household), and one from Record B (school).',
          explanation:
            'Excellent investigation! Evidence A, C, and E show real, different everyday uses backed by the records.',
        },
        {
          id: 's5-h4-verify-poster',
          kind: 'sort-groups',
          title: 'Challenge 3: Expose the Misleading Claims',
          cardoMood: 'explain',
          cardoPrompt:
            'Return to the poster statements and check every claim against Records A, B, and C. Which claims are Supported and which are Unsupported?',
          prompt: 'Sort each poster statement into Supported or Unsupported.',
          groups: [
            { id: 'supported', label: 'Supported' },
            { id: 'unsupported', label: 'Unsupported' },
          ],
          cards: [
            {
              id: 'p1',
              text: 'All products at Semacio Store are used for cooking.',
              correctGroupId: 'unsupported',
            },
            {
              id: 'p2',
              text: 'Some products at Semacio Store can help learners with schoolwork.',
              correctGroupId: 'supported',
            },
            {
              id: 'p3',
              text: 'Every customer buys the same products.',
              correctGroupId: 'unsupported',
            },
            {
              id: 'p4',
              text: 'Semacio Store offers products for different everyday needs.',
              correctGroupId: 'supported',
            },
          ],
          hint: 'Watch out for false extremes ("All products", "Every customer") — the records include notebooks and shampoo too!',
          explanation:
            'Great detective work! We flagged the two misleading statements and verified the two supported ones.',
        },
        {
          id: 's5-h5-replace',
          kind: 'single-choice',
          title: 'Challenge 4: Repair the Misleading Generalization',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Now help replace the false statement: "All products at Semacio Store are used for cooking." Pick the best, evidence-backed generalization.',
          passageTitle: 'Misleading Statement to Replace',
          passage: 'X MISLEADING STATEMENT: "All products at Semacio Store are used for cooking."',
          prompt:
            'Choose the statement that best replaces the misleading claim using evidence from all three records.',
          options: [
            { id: 'a', text: 'All neighborhood stores sell exactly the same products.' },
            {
              id: 'b',
              text: 'Neighborhood stores can provide different products that help customers meet everyday needs.',
            },
            {
              id: 'c',
              text: 'Stores sell school supplies, so every customer visits them to buy notebooks.',
            },
            { id: 'd', text: 'Stores provide only food and cleaning products.' },
          ],
          correctId: 'b',
          hint: 'Find the choice that includes food, school supplies, and household goods without claiming "all stores" or "every customer".',
          explanation:
            'Excellent! You replaced the misleading claim with a complete, reasonable generalization.',
        },
        {
          id: 's5-h6-build-final',
          kind: 'sentence-builder',
          title: 'Challenge 5: Build the Final Poster Generalization',
          cardoMood: 'explain',
          cardoPrompt:
            'Final challenge, Junior Reporter! Combine one phrase from each part below to write the closing generalization for the store poster.',
          passageTitle: 'Final Evidence Summary',
          passage:
            'Food products can be used to prepare meals or eaten as snacks. School supplies help learners complete school activities. Household products can be used for cleaning and personal hygiene.',
          prompt: 'Choose one phrase from each group to build a clear generalization for the poster.',
          previewLabel: 'YOUR GENERALIZATION',
          parts: [
            {
              id: 'who',
              label: 'PART 1: Who or what is the sentence about?',
              options: [
                { id: 'a', text: 'Neighborhood stores' },
                { id: 'b', text: 'All customers' },
                { id: 'c', text: 'Only food products' },
              ],
              correctId: 'a',
            },
            {
              id: 'action',
              label: 'PART 2: What can they do?',
              options: [
                { id: 'a', text: 'always sell the same things' },
                { id: 'b', text: 'can provide different products' },
                { id: 'c', text: 'sell only school supplies' },
              ],
              correctId: 'b',
            },
            {
              id: 'why',
              label: 'PART 3: Why are the products useful?',
              options: [
                { id: 'a', text: 'for different everyday needs.' },
                { id: 'b', text: 'only for cooking food.' },
                { id: 'c', text: 'that everyone buys every day.' },
              ],
              correctId: 'a',
            },
          ],
          hint: 'Subject: Neighborhood stores (not "All customers"). Action: can provide different products. Purpose: for different everyday needs.',
          explanation:
            'Mission Accomplished! "Neighborhood stores can provide different products for different everyday needs." Kobe has joined your Pup Collection!',
        },
      ],
    },
  },
}
