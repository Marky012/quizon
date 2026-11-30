import type { SessionLevelData } from './types'

const LAKE_STORY =
  'One sunny day, Cardo and his team visited Maricangcang Lake. They saw fish in the water and birds in the trees. Cardo said that trash can make the water dirty and hurt the animals. The team told visitors to put trash in the bins. They wanted everyone to keep the lake clean and protect the animals.'

const SAFE_VISIT_STORY =
  "Before visiting Maricangcang Lake, a group of children received safety reminders from their teacher. They were told to walk carefully along the lakeside path, stay with their group, and listen to their teacher's instructions. These reminders help prevent accidents and keep everyone safe during their visit. Cardo also brought his notebook to record their experience."

const RAIN_STORY =
  'After a heavy rain, the rescue team inspected the surroundings of Maricangcang Lake. They noticed that some parts of the lakeside path were wet and muddy, making it difficult for visitors to walk safely.\n\nTo help visitors, the team placed warning signs near the slippery areas. They also guided visitors to use the safer parts of the path and reminded them to walk slowly. Visitors were advised to wait until the slippery areas were safe before continuing their walk.\n\nDuring the inspection, one team member recorded the rainfall in a notebook.'

const ENVIRONMENTAL_REPORT =
  "Maricangcang Lake is an important natural area in Barangay Quezon that provides a habitat for fish, birds, and other living organisms. It also offers a place where community members can appreciate nature and spend time outdoors.\n\nHowever, improper waste disposal can threaten the lake's natural environment. Plastic containers, food wrappers, and other discarded materials can accumulate near the water. When these wastes enter the lake, they can make the water dirty and affect the animals living in it. Waste left along the surrounding areas can also make the place unpleasant for visitors.\n\nProtecting Maricangcang Lake requires the cooperation of the entire community. Residents and visitors should dispose of their garbage properly, participate in community clean-up activities, and avoid activities that can damage the natural surroundings. Through responsible waste management and community participation, everyone can help maintain a clean and healthy environment for the lake's wildlife and future visitors."

export const SESSION_1: SessionLevelData = {
  id: 1,
  slug: 'maricangcang-lake',
  locationName: 'Maricangcang Lake',
  title: 'Level 1: Maricangcang Lake',
  competencyCode: 'EN5LR-I-2',
  competencyTitle: 'Outlining: Main Idea, Supporting Details & Inverted Pyramid',
  shortTopic: 'Main Idea & Inverted Pyramid',
  rewardPupId: 'max',
  skillId: 'main-topic',
  sceneImage: '/assets/quest/scene-level-1.webp',
  stages: {
    discussion: {
      id: 'discussion',
      title: 'Discussion: The Lake Information Board',
      subtitle: 'Learn Main Idea, Supporting Details, and the Inverted Pyramid',
      introMood: 'welcome',
      nextCtaLabel: 'Start Easy Level',
      completionTitle: 'Discussion Complete!',
      completionMessage:
        'You learned how to find the main idea, collect supporting details, and build an inverted pyramid!',
      steps: [
        {
          id: 's1-d-brief',
          kind: 'briefing',
          title: 'Destination: Maricangcang Lake',
          sceneImage: '/assets/quest/scene-level-1.webp',
          cardoMood: 'welcome',
          cardoPrompt:
            'Attention, junior rescuers! Visitors need to learn about Maricangcang Lake, but our information cards are mixed up. Read the story carefully and help us find the most important message and the details that explain it!',
          passageTitle: "The Team's Visit to Maricangcang Lake",
          passage: LAKE_STORY,
          body: 'Some cards tell us what the whole story is about, while others give specific facts. Let us sort out the message together!',
          ctaLabel: 'Start Learning',
        },
        {
          id: 's1-d-task1',
          kind: 'single-choice',
          title: 'Rescue Task 1: Find the Big Message',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt:
            'What is the most important message we want visitors to remember from the whole story?',
          passageTitle: "The Team's Visit to Maricangcang Lake",
          passage: LAKE_STORY,
          prompt: 'Choose the statement that tells what the whole story is mainly about:',
          options: [
            {
              id: 'a',
              text: 'Lakes provide habitats for fish.',
              feedback: 'That is only one small detail from the story. Look for the big message of the whole text.',
            },
            {
              id: 'b',
              text: 'Natural places should be appreciated and protected.',
            },
            {
              id: 'c',
              text: 'The team visited the lake on a sunny morning.',
              feedback: 'That tells when they visited, not the main lesson for visitors.',
            },
          ],
          correctId: 'b',
          hint: 'Think about why Cardo and his team asked visitors to put trash in the bins.',
          explanation:
            'Awesome! That is the Main Idea — the big message the whole story wants visitors to remember.',
          clueBadge: {
            title: 'Clue Discovered: Main Idea',
            definition:
              'The main idea is the most important message the author wants readers to understand about the topic. It tells what the whole text is mainly saying.',
          },
        },
        {
          id: 's1-d-task2',
          kind: 'multi-select',
          title: 'Rescue Task 2: Which Facts Support the Message?',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt:
            'Great job! Now tap the THREE sentences from the story that help explain why and how we protect the lake.',
          passageTitle: "The Team's Visit to Maricangcang Lake",
          passage: LAKE_STORY,
          prompt: 'Select the 3 supporting details:',
          selectCount: 3,
          items: [
            { id: '1', text: 'One sunny day, Cardo and his team visited Maricangcang Lake.' },
            { id: '2', text: 'They saw fish in the water and birds in the trees.' },
            { id: '3', text: 'Cardo said that trash can make the water dirty and hurt the animals.' },
            { id: '4', text: 'The team told visitors to put trash in the bins.' },
            { id: '5', text: 'They wanted everyone to keep the lake clean and protect the animals.' },
          ],
          correctIds: ['3', '4', '5'],
          hint: 'Look for the sentences that explain the problem with trash and what visitors should do.',
          retryFeedback:
            'Check closely! Does that sentence explain why or how the lake should be protected?',
          explanation:
            'Awesome job! Those important facts are Supporting Details — they explain and prove the main idea.',
          clueBadge: {
            title: 'Clue Discovered: Supporting Details',
            definition:
              'Supporting details are facts, examples, or explanations that help explain or support the main idea.',
          },
        },
        {
          id: 's1-d-task3',
          kind: 'pyramid',
          title: 'Task 3: Repair the Information Board',
          cardoMood: 'celebrate',
          cardoPrompt:
            'Now let us organize the information! Place each card into the Inverted Pyramid: Main Idea at the wide top, Supporting Detail in the middle, and Least Supporting Detail at the bottom.',
          prompt: 'Place each card in the right section of the inverted pyramid:',
          tiers: [
            { id: 'top', label: 'Main Idea' },
            { id: 'middle', label: 'Supporting Detail' },
            { id: 'bottom', label: 'Least Supporting Detail' },
          ],
          cards: [
            {
              id: 'c1',
              text: 'Lakes provide habitats for aquatic organisms.',
              correctTier: 'middle',
            },
            {
              id: 'c2',
              text: 'Cardo and his team visited the lake on a sunny day.',
              correctTier: 'bottom',
            },
            {
              id: 'c3',
              text: 'Natural places should be appreciated and protected.',
              correctTier: 'top',
            },
          ],
          hint: 'The biggest message goes at the top. A small detail like the sunny weather goes at the bottom.',
          explanation:
            'Fantastic work, team! An inverted-pyramid outline places the main idea at the wide top and arranges supporting details underneath it.',
          clueBadge: {
            title: 'Clue Discovered: Inverted Pyramid',
            definition:
              'An inverted pyramid puts the most important main idea at the top, followed by supporting details, and least important details at the narrow bottom.',
          },
        },
      ],
    },

    easy: {
      id: 'easy',
      title: 'Easy Level: Safety Information Board',
      subtitle: 'Mission 1 at Maricangcang Lake',
      introMood: 'welcome',
      nextCtaLabel: 'Continue to Medium Level',
      completionTitle: 'Easy Level Complete!',
      completionMessage:
        'Fantastic work, junior rescuer! You identified the topic, found the main message, and built the safety information board!',
      steps: [
        {
          id: 's1-e-brief',
          kind: 'briefing',
          title: 'Mission 1: Prepare the Safety Information Board',
          sceneImage: '/assets/quest/scene-level-1.webp',
          cardoMood: 'welcome',
          cardoPrompt:
            'Hi team! Some children and families will visit Maricangcang Lake, and we want them to stay safe. Read the passage carefully and help us sort the safety information cards!',
          passageTitle: 'A Safe Visit to Maricangcang Lake',
          passage: SAFE_VISIT_STORY,
          body: 'Read the short passage, then find the topic, the main idea, and the supporting details.',
          ctaLabel: 'Begin Rescue Tasks',
        },
        {
          id: 's1-e-t1',
          kind: 'single-choice',
          title: 'Rescue Task 1: Identify the Topic',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt: 'First, what is this passage mainly about?',
          passageTitle: 'A Safe Visit to Maricangcang Lake',
          passage: SAFE_VISIT_STORY,
          prompt: 'What is the passage mainly about?',
          options: [
            { id: 'a', text: "Cardo's Notebook" },
            { id: 'b', text: 'Safety During a Visit to Maricangcang Lake' },
            { id: 'c', text: "The Children's School Supplies" },
          ],
          correctId: 'b',
          hint: 'Look at the title and what the teacher gave the children before the trip.',
          explanation: 'Correct! The whole passage focuses on Safety During a Visit to Maricangcang Lake.',
        },
        {
          id: 's1-e-t2',
          kind: 'single-choice',
          title: 'Rescue Task 2: Find the Main Idea',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt: 'Now find the central message the author wants readers to understand.',
          passageTitle: 'A Safe Visit to Maricangcang Lake',
          passage: SAFE_VISIT_STORY,
          prompt:
            'What is the most important message that the author wants readers to understand from the passage?',
          options: [
            { id: 'a', text: 'Cardo brought a notebook during the visit.' },
            {
              id: 'b',
              text: 'Visitors should follow safety reminders to have a safe visit to Maricangcang Lake.',
            },
            { id: 'c', text: 'The children visited the lake with their teacher.' },
          ],
          correctId: 'b',
          hint: 'Look for the sentence that explains WHY the reminders were given.',
          explanation:
            'Well done! Following safety reminders to prevent accidents and keep everyone safe is the main idea.',
        },
        {
          id: 's1-e-t3',
          kind: 'multi-select',
          title: 'Rescue Task 3: Collect the Supporting Details',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Excellent! Now select the THREE details that support the importance of following safety reminders.',
          passageTitle: 'A Safe Visit to Maricangcang Lake',
          passage: SAFE_VISIT_STORY,
          prompt: 'Select the 3 supporting details:',
          selectCount: 3,
          items: [
            { id: '1', text: 'Stay with the group.' },
            { id: '2', text: 'Cardo brought his notebook.' },
            { id: '3', text: "Listen to the teacher's instructions." },
            { id: '4', text: 'Walk carefully along the lakeside path.' },
            { id: '5', text: 'The children visited the lake during the morning.' },
          ],
          correctIds: ['1', '3', '4'],
          hint: 'Pick the three actions the teacher reminded the children to do for safety.',
          explanation:
            'Great job! Walking carefully, staying with the group, and listening to the teacher all explain how to stay safe.',
        },
        {
          id: 's1-e-t4',
          kind: 'pyramid',
          title: 'Rescue Task 4: Complete the Information Pyramid',
          cardoMood: 'celebrate',
          cardoPrompt:
            'Place the information cards into the correct sections of the inverted pyramid!',
          prompt: 'Organize the 4 cards into Main Idea, Supporting Details, and Least Supporting Detail:',
          tiers: [
            { id: 'top', label: 'Main Idea' },
            { id: 'middle', label: 'Supporting Detail' },
            { id: 'bottom', label: 'Least Supporting Detail' },
          ],
          cards: [
            {
              id: 'p1',
              text: 'Walk carefully along the lakeside path.',
              correctTier: 'middle',
            },
            {
              id: 'p2',
              text: 'Cardo brought his notebook during the visit.',
              correctTier: 'bottom',
            },
            {
              id: 'p3',
              text: "Stay with the group and listen to the teacher's instructions.",
              correctTier: 'middle',
            },
            {
              id: 'p4',
              text: 'Visitors should follow safety reminders to have a safe visit to Maricangcang Lake.',
              correctTier: 'top',
            },
          ],
          hint: 'The big safety message goes on top, the safety steps in the middle, and Cardo’s notebook at the bottom.',
          explanation:
            'Spot on! You arranged the safety board from the most important message down to the least supporting detail.',
        },
      ],
    },

    medium: {
      id: 'medium',
      title: 'Medium Level: Visitor Route Guide',
      subtitle: 'Mission 2 at Maricangcang Lake',
      introMood: 'welcome',
      nextCtaLabel: 'Continue to Hard Level',
      completionTitle: 'Medium Level Complete!',
      completionMessage:
        'Amazing work, junior rescuer! You separated important details from unrelated facts and ranked them cleanly!',
      steps: [
        {
          id: 's1-m-brief',
          kind: 'briefing',
          title: 'Mission 2: Fix the Visitor Route Information',
          sceneImage: '/assets/quest/scene-level-1.webp',
          cardoMood: 'welcome',
          cardoPrompt:
            'Junior rescuer, after heavy rain some parts of the lakeside path became slippery. Read the passage carefully, separate supporting details from less important facts, and arrange them by importance!',
          passageTitle: 'After the Rain at Maricangcang Lake',
          passage: RAIN_STORY,
          body: 'Look closely at how each sentence relates to keeping visitors safe on the slippery path.',
          ctaLabel: 'Start Mission 2',
        },
        {
          id: 's1-m-t1',
          kind: 'single-choice',
          title: 'Rescue Task 1: Identify the Main Message',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'After reading the entire passage, what is the most important message visitors should understand?',
          passageTitle: 'After the Rain at Maricangcang Lake',
          passage: RAIN_STORY,
          prompt: 'Choose the main message:',
          options: [
            { id: 'a', text: 'The rescue team recorded the rainfall in a notebook.' },
            {
              id: 'b',
              text: 'Visitors should take precautions and follow safety reminders when the lakeside path becomes slippery.',
            },
            { id: 'c', text: 'Heavy rain happened near Maricangcang Lake.' },
          ],
          correctId: 'b',
          hint: 'Ask what the team wanted visitors to DO because of the wet and muddy path.',
          explanation:
            'Correct! The whole passage focuses on taking precautions and following safety reminders on the slippery path.',
        },
        {
          id: 's1-m-t2',
          kind: 'sort-groups',
          title: 'Rescue Task 2: Supporting or Least Important?',
          cardoMood: 'explain',
          cardoPrompt:
            'Sort each sentence card into Supporting Details or Least Important Details.',
          passageTitle: 'After the Rain at Maricangcang Lake',
          passage: RAIN_STORY,
          prompt: 'Sort all 6 sentences into the right category:',
          groups: [
            { id: 'supporting', label: 'Supporting Details', accent: 'turquoise' },
            { id: 'least', label: 'Least Important Details', accent: 'violet' },
          ],
          cards: [
            {
              id: 'g1',
              text: 'They noticed that some parts of the lakeside path were wet and muddy, making it difficult for visitors to walk safely.',
              correctGroupId: 'supporting',
            },
            {
              id: 'g2',
              text: 'To help visitors, the team placed warning signs near the slippery areas.',
              correctGroupId: 'supporting',
            },
            {
              id: 'g3',
              text: 'They also guided visitors to use the safer parts of the path and reminded them to walk slowly.',
              correctGroupId: 'supporting',
            },
            {
              id: 'g4',
              text: 'Visitors were advised to wait until the slippery areas were safe before continuing their walk.',
              correctGroupId: 'supporting',
            },
            {
              id: 'g5',
              text: 'After a heavy rain, the rescue team inspected the surroundings of Maricangcang Lake.',
              correctGroupId: 'least',
            },
            {
              id: 'g6',
              text: 'During the inspection, one team member recorded the rainfall in a notebook.',
              correctGroupId: 'least',
            },
          ],
          hint: 'Keep sentences that directly show the slippery danger or safety steps in Supporting Details.',
          explanation:
            'Excellent work! Not every sentence has the same importance — the four path-safety sentences directly support the main message.',
        },
        {
          id: 's1-m-t3',
          kind: 'order-rank',
          title: 'Rescue Task 3: Rank the Important Information',
          cardoMood: 'explain',
          cardoPrompt:
            'Arrange the four supporting details in logical order, starting with the problem followed by the team’s safety response.',
          prompt: 'Order from 1st (Problem) to 4th (Final Advice):',
          slotLabels: ['1st — Problem', '2nd — Warning', '3rd — Guidance', '4th — Advice'],
          cards: [
            {
              id: 'r3',
              text: 'Visitors were guided to use safer parts of the path and walk slowly.',
            },
            {
              id: 'r1',
              text: 'The lakeside path became wet and muddy after the rain.',
            },
            {
              id: 'r4',
              text: 'Visitors were advised to wait until slippery areas were safe before continuing.',
            },
            {
              id: 'r2',
              text: 'The team placed warning signs near slippery areas.',
            },
          ],
          correctOrder: ['r1', 'r2', 'r3', 'r4'],
          hint: 'Start with why the path is unsafe, then what signs went up, then how visitors walked.',
          explanation:
            'Great ranking! Following the problem first and the response next makes the guide easy to follow.',
        },
        {
          id: 's1-m-t4',
          kind: 'pyramid',
          title: 'Rescue Task 4: Repair the Inverted Pyramid',
          cardoMood: 'celebrate',
          cardoPrompt:
            'Place the most important message at the top, the four supporting details in the middle, and the least important detail at the bottom!',
          prompt: 'Complete the 6-card inverted pyramid:',
          tiers: [
            { id: 'top', label: 'Main Idea' },
            { id: 'middle', label: 'Supporting Details' },
            { id: 'bottom', label: 'Least Supporting Detail' },
          ],
          cards: [
            {
              id: 'mp1',
              text: 'The team placed warning signs near slippery areas.',
              correctTier: 'middle',
            },
            {
              id: 'mp2',
              text: 'One team member recorded the rainfall in a notebook.',
              correctTier: 'bottom',
            },
            {
              id: 'mp3',
              text: 'Visitors were guided to use safer parts of the path and walk slowly.',
              correctTier: 'middle',
            },
            {
              id: 'mp4',
              text: 'Visitors were advised to wait until slippery areas were safe.',
              correctTier: 'middle',
            },
            {
              id: 'mp5',
              text: 'Some parts of the path became wet and muddy after the rain.',
              correctTier: 'middle',
            },
            {
              id: 'mp6',
              text: 'Visitors should take precautions and follow safety reminders when the lakeside path becomes slippery.',
              correctTier: 'top',
            },
          ],
          hint: 'Main idea on top, the four safety/condition facts in the middle, and the rainfall notebook at the bottom.',
          explanation:
            'Our visitor route guide is now complete and cleanly organized!',
        },
      ],
    },

    hard: {
      id: 'hard',
      title: 'Hard Level: Environmental Report',
      subtitle: 'Mission 3 at Maricangcang Lake',
      introMood: 'welcome',
      completionTitle: 'Level 1 Mastered!',
      completionMessage:
        'Excellent work, junior rescuer! You completed all three missions at Maricangcang Lake!',
      steps: [
        {
          id: 's1-h-brief',
          kind: 'briefing',
          title: 'Mission 3: Saving Maricangcang Lake from Pollution',
          sceneImage: '/assets/quest/scene-level-1.webp',
          cardoMood: 'welcome',
          cardoPrompt:
            'The Barangay Environmental Office needs a clear report about Maricangcang Lake. Read all three paragraphs carefully, choose the central message, pick the strongest facts, and build the final inverted-pyramid outline!',
          passageTitle: 'The Environmental Condition of Maricangcang Lake',
          passage: ENVIRONMENTAL_REPORT,
          body: 'Some details are background facts while others explain the main problem and solution.',
          ctaLabel: 'Start Final Mission',
        },
        {
          id: 's1-h-t1',
          kind: 'single-choice',
          title: 'Rescue Task 1: Determine the Main Idea',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Our environmental report must communicate one central message. Which statement best represents the entire report?',
          passageTitle: 'The Environmental Condition of Maricangcang Lake',
          passage: ENVIRONMENTAL_REPORT,
          prompt: 'Which statement best represents the whole report?',
          options: [
            {
              id: 'a',
              text: 'Maricangcang Lake is a place where people can enjoy nature and spend time outdoors.',
            },
            {
              id: 'b',
              text: 'Plastic containers and food wrappers can accumulate near the lake.',
            },
            {
              id: 'c',
              text: 'Protecting Maricangcang Lake requires responsible waste management and cooperation from the community.',
            },
            {
              id: 'd',
              text: 'Fish, birds, and other living organisms depend on the lake.',
            },
          ],
          correctId: 'c',
          hint: 'Look at the message that connects the pollution problem and the community solution.',
          explanation:
            'Spot on! Protecting the lake through responsible waste management and community cooperation summarizes the entire report.',
        },
        {
          id: 's1-h-t2',
          kind: 'multi-select',
          title: 'Rescue Task 2: Evaluate the Supporting Information',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt:
            'Now select the FOUR most important supporting details that explain why and how the community should protect Maricangcang Lake.',
          passageTitle: 'The Environmental Condition of Maricangcang Lake',
          passage: ENVIRONMENTAL_REPORT,
          prompt: 'Select the 4 strongest supporting details:',
          selectCount: 4,
          items: [
            {
              id: '1',
              text: "Improper waste disposal can threaten the lake's natural environment.",
            },
            {
              id: '2',
              text: 'Plastic containers and food wrappers can accumulate near the water.',
            },
            {
              id: '3',
              text: 'Residents and visitors should dispose of garbage properly and participate in clean-up activities.',
            },
            {
              id: '4',
              text: 'Responsible waste management and community participation help maintain a healthy environment.',
            },
            { id: '5', text: 'The lake is located in Barangay Quezon.' },
            { id: '6', text: 'Community members enjoy spending time outdoors.' },
            { id: '7', text: 'The report was prepared for the Barangay Environmental Office.' },
            { id: '8', text: 'Fish and birds are among the animals found in the area.' },
          ],
          correctIds: ['1', '2', '3', '4'],
          hint: 'Choose the four cards that explain the waste threat and what residents and visitors should do.',
          explanation:
            'Great evaluation! Those four facts directly explain why protection is needed and how the community helps.',
        },
        {
          id: 's1-h-t3',
          kind: 'pyramid',
          title: 'Rescue Task 3: Build the Final Environmental Report',
          cardoMood: 'celebrate',
          cardoPrompt:
            'Organize all 7 cards independently from the most important central message at the top down to the additional background details at the bottom!',
          prompt: 'Build the complete Inverted Pyramid outline:',
          tiers: [
            { id: 'top', label: 'Main Idea' },
            { id: 'middle', label: 'Strong Supporting Details' },
            { id: 'bottom', label: 'Additional Details' },
          ],
          cards: [
            {
              id: 'hp1',
              text: 'Protecting Maricangcang Lake requires responsible waste management and cooperation from the community.',
              correctTier: 'top',
            },
            {
              id: 'hp2',
              text: "Improper waste disposal can threaten the lake's natural environment.",
              correctTier: 'middle',
            },
            {
              id: 'hp3',
              text: 'Plastic containers and food wrappers can accumulate near the water.',
              correctTier: 'middle',
            },
            {
              id: 'hp4',
              text: 'Residents and visitors should dispose of garbage properly and participate in community clean-up activities.',
              correctTier: 'middle',
            },
            {
              id: 'hp5',
              text: 'Fish and birds are among the animals found in the area.',
              correctTier: 'bottom',
            },
            {
              id: 'hp6',
              text: 'Community members enjoy spending time outdoors.',
              correctTier: 'bottom',
            },
            {
              id: 'hp7',
              text: 'Responsible waste management and community participation help maintain a healthy environment.',
              correctTier: 'middle',
            },
          ],
          hint: 'Main idea at the top, the 4 waste/action details in the middle, and the 2 general background facts at the bottom.',
          explanation:
            'Outstanding! Your environmental report outline is clear, accurate, and ready for the Barangay Environmental Office!',
        },
      ],
    },
  },
}
