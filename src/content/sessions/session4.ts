import type { SessionLevelData } from './types'

const SPECIAL_TABLE =
  "At Tabogs Restaurant, a waiter arranges eight chairs around a large table. He places eight plates and glasses on it. A staff member checks a note that says '6:00 PM, party of eight.' The waiter looks at the clock, which shows 5:50 PM."

const UNFINISHED_PREP =
  'At Tabogs Restaurant, the manager checks the dining area before a reserved group arrives. A note on the counter says that ten guests will arrive at 7:00 PM. The waiter has arranged ten chairs around a long table, but only eight plates and eight glasses are on it. Two clean plates and two glasses remain on a nearby tray. The clock shows 6:55 PM, and the waiter is helping another customer.'

export const SESSION_4: SessionLevelData = {
  id: 4,
  slug: 'quezon-tabogs-restaurant',
  locationName: 'Quezon Tabogs Restaurant',
  title: 'Level 4: Quezon Tabogs Restaurant',
  competencyCode: 'EN5LR-I-2',
  competencyTitle: 'Drawing Conclusions from Clues and Prior Knowledge',
  shortTopic: 'Drawing Conclusions',
  rewardPupId: 'waffle',
  skillId: 'wh-questions',
  sceneImage: '/assets/quest/scene-level-4.webp',
  stages: {
    discussion: {
      id: 'discussion',
      title: 'Discussion: Conclusion Detectives',
      subtitle: 'Learn how to use clues and what you know to draw conclusions',
      introMood: 'welcome',
      nextCtaLabel: 'Start Easy Level',
      completionTitle: 'Drawing Conclusions Discussion Complete!',
      completionMessage:
        'Great work, Junior Reporter! You learned how to spot clues and combine them with what you know to draw a reasonable conclusion!',
      steps: [
        {
          id: 's4-d-brief',
          kind: 'briefing',
          title: 'Destination: Tabogs Restaurant',
          sceneImage: '/assets/quest/scene-level-4.webp',
          cardoMood: 'welcome',
          cardoPrompt:
            'Welcome to Tabogs Restaurant, Junior Reporters! Some things here are not stated directly, so your mission is to become Conclusion Detectives: look at the clues and choose what makes the most sense!',
          body: 'Let us investigate three restaurant scenes one at a time before solving our first mystery.',
          ctaLabel: 'Inspect Scene 1',
        },
        {
          id: 's4-d-pic1-a',
          kind: 'single-choice',
          title: 'Scene 1: The Empty Plate',
          clueImage: '/assets/quest/clue-level-4-plate.webp',
          clueImageAlt:
            'An empty ceramic plate with a fork and folded napkin on a wooden dining table.',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt: 'Read the situation carefully, Junior Reporter. What do you think is happening?',
          passageTitle: 'The Waiting Customer',
          passage:
            'A customer has been sitting at a table for several minutes. The plate in front of the customer is empty. The customer looks toward the kitchen several times and checks the table.',
          prompt: 'What can you conclude about the customer?',
          options: [
            { id: 'a', text: 'The customer is waiting for food.' },
            { id: 'b', text: 'The customer is already eating.' },
            { id: 'c', text: 'The customer is cleaning the table.' },
          ],
          correctId: 'a',
          hint: 'Look at the empty plate and why the customer keeps glancing toward the kitchen.',
          explanation:
            'Good thinking! The customer has an empty plate and keeps looking toward the kitchen, so the customer is probably waiting for food.',
        },
        {
          id: 's4-d-pic1-b',
          kind: 'single-choice',
          title: 'Scene 1 Check: Stated Directly?',
          clueImage: '/assets/quest/clue-level-4-plate.webp',
          clueImageAlt:
            'An empty ceramic plate with a fork and folded napkin on a wooden dining table.',
          mode: 'guided',
          cardoMood: 'explain',
          passageTitle: 'The Waiting Customer',
          passage:
            'A customer has been sitting at a table for several minutes. The plate in front of the customer is empty. The customer looks toward the kitchen several times and checks the table.',
          prompt: "Look closely: Does the text actually say, 'The customer is waiting for food'?",
          options: [
            { id: 'yes', text: 'YES' },
            { id: 'no', text: 'NO' },
          ],
          correctId: 'no',
          hint: 'Check every word in the short passage above.',
          explanation:
            'Correct! We figured it out using details like empty plate, looks toward the kitchen, and checks the table!',
          clueBadge: {
            title: 'Clue Discovered: CLUES',
            definition:
              'Clues are important details that help us understand what is happening when a text does not tell us everything directly.',
          },
        },
        {
          id: 's4-d-pic2-a',
          kind: 'single-choice',
          title: 'Scene 2: The Waiter with Food',
          clueImage: '/assets/quest/clue-level-4-tray.webp',
          clueImageAlt: 'A wooden serving tray with two steaming bowls and a covered dish.',
          mode: 'guided',
          cardoMood: 'explain',
          passageTitle: 'The Waiter Approaching',
          passage: 'A waiter is carrying plates of hot food and walking steadily toward a table.',
          prompt: 'What do you think will happen next?',
          options: [
            { id: 'a', text: 'The waiter will probably bring the food to the table.' },
            { id: 'b', text: 'The waiter will probably close the restaurant.' },
            { id: 'c', text: 'The waiter will probably clean the empty table.' },
          ],
          correctId: 'a',
          hint: 'Think about what a waiter does when carrying plates of food toward a table.',
          explanation:
            'Excellent! Since the waiter is carrying food toward the table, the food will probably be served.',
        },
        {
          id: 's4-d-pic2-b',
          kind: 'single-choice',
          title: 'Scene 2 Check: Stated Directly?',
          clueImage: '/assets/quest/clue-level-4-tray.webp',
          clueImageAlt: 'A wooden serving tray with two steaming bowls and a covered dish.',
          mode: 'guided',
          cardoMood: 'explain',
          prompt: 'Did the scene directly say, "The food will be served to the customers"?',
          options: [
            { id: 'yes', text: 'YES' },
            { id: 'no', text: 'NO' },
          ],
          correctId: 'no',
          hint: 'Check if those exact words appeared in the scene.',
          explanation: 'That is right! We used clues to figure out what will probably happen next.',
        },
        {
          id: 's4-d-pic3-a',
          kind: 'single-choice',
          title: 'Scene 3: The Wet Umbrellas',
          clueImage: '/assets/quest/clue-level-4-umbrellas.webp',
          clueImageAlt:
            'Wet umbrellas and rain boots on a damp entrance mat while rain falls outside.',
          mode: 'guided',
          cardoMood: 'explain',
          passageTitle: 'At the Doorway',
          passage:
            'A family is standing near the restaurant door. They are holding wet umbrellas, and the floor near the entrance is wet.',
          prompt: 'What can you conclude?',
          options: [
            { id: 'a', text: 'It is probably raining outside.' },
            { id: 'b', text: 'The family just came from swimming.' },
            { id: 'c', text: 'The family is preparing to eat.' },
          ],
          correctId: 'a',
          hint: 'Think about why people carry wet umbrellas.',
          explanation:
            'Good thinking! Wet umbrellas and a wet entrance floor tell us it is probably raining outside.',
        },
        {
          id: 's4-d-pic3-b',
          kind: 'single-choice',
          title: 'Discovery Moment',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt: 'Look at what you just did across all three restaurant scenes!',
          prompt: 'What did you use to figure out what was probably happening?',
          options: [
            { id: 'a', text: 'Clues from the scene and what I already know' },
            { id: 'b', text: 'A random guess' },
            { id: 'c', text: 'Information that was not shown' },
          ],
          correctId: 'a',
          hint: 'You combined visible details with everyday knowledge.',
          explanation: 'Exactly! Real detectives rely on clues, never random guesses.',
        },
        {
          id: 's4-d-meal',
          kind: 'multi-select',
          title: 'Mission: Find the Clues in The Missing Meal',
          mode: 'guided',
          cardoMood: 'explain',
          cardoPrompt:
            'Now read this situation and select the TWO important clues that help us understand what is happening!',
          passageTitle: 'The Missing Meal',
          passage:
            'A family is sitting at a table at Tabogs Restaurant. Their drinks have already arrived, but their plates are still empty. The father looks toward the kitchen several times. He checks the table and then looks at the waiter.',
          prompt: 'Select the 2 important clues:',
          selectCount: 2,
          items: [
            { id: 'a', text: 'The family is sitting at a table.' },
            { id: 'b', text: 'Their drinks have already arrived.' },
            { id: 'c', text: 'Their plates are still empty.' },
            { id: 'd', text: 'The father looks toward the kitchen several times.' },
          ],
          correctIds: ['c', 'd'],
          retryFeedback:
            'Look again, Junior Reporter! Ask yourself: Does this detail help me understand what the family is waiting for?',
          hint: 'Pick the two details showing that the food has not arrived yet.',
          explanation:
            'Excellent! Empty plates and looking toward the kitchen are the key clues!',
          clueBadge: {
            title: 'DRAWING A CONCLUSION',
            definition:
              'CLUES → THINK → CONCLUSION. Find the important clues, think about what they tell you, and choose the idea that makes the most sense.',
          },
        },
        {
          id: 's4-d-final',
          kind: 'single-choice',
          title: 'The Final Order Clue',
          mode: 'guided',
          cardoMood: 'celebrate',
          cardoPrompt: 'Before we finish our lesson, use what you learned on this last scene!',
          passageTitle: 'Final Situation',
          passage:
            'The waiter walks toward the customer’s table carrying a plate of food. The customer smiles and moves the empty plate aside.',
          prompt: 'What can you conclude?',
          options: [
            { id: 'a', text: "The customer's food has arrived." },
            { id: 'b', text: 'The customer is leaving the restaurant.' },
            { id: 'c', text: 'The waiter is going to clean the floor.' },
          ],
          correctId: 'a',
          hint: 'Notice the plate of food, the smile, and moving the empty plate aside.',
          explanation:
            "Excellent! Those clues show that the customer's food has arrived. Now you are ready for the Easy Level!",
        },
      ],
    },

    easy: {
      id: 'easy',
      title: 'Easy Level: The Missing Order',
      subtitle: 'Find clues, draw conclusions, and match evidence',
      introMood: 'welcome',
      nextCtaLabel: 'Continue to Medium Level',
      completionTitle: 'Easy Level Complete!',
      completionMessage:
        'Congratulations, Junior Detectives! You solved the first restaurant mystery at Tabogs Restaurant!',
      steps: [
        {
          id: 's4-e-m1',
          kind: 'multi-select',
          title: 'Mission 1: Find the Clues!',
          mode: 'graded',
          cardoMood: 'explain',
          cardoPrompt: 'Find the TWO clues that tell us what the boy might be waiting for!',
          passageTitle: 'At the Table',
          passage:
            'A boy is sitting at a table. His plate is empty. He looks toward the kitchen several times.',
          prompt: 'Select exactly TWO clues:',
          selectCount: 2,
          items: [
            { id: '1', text: 'The boy is sitting at a table.' },
            { id: '2', text: 'His plate is empty.' },
            { id: '3', text: 'He looks toward the kitchen several times.' },
            { id: '4', text: 'The restaurant has wooden chairs.' },
          ],
          correctIds: ['2', '3'],
          hint: 'Which two details show he has not received his meal yet?',
          explanation: 'Great! Empty plate and looking toward the kitchen are the two strongest clues.',
        },
        {
          id: 's4-e-m2',
          kind: 'single-choice',
          title: 'Mission 2: Choose the Conclusion!',
          mode: 'graded',
          cardoMood: 'explain',
          passageTitle: 'At the Table',
          passage:
            'A boy is sitting at a table. His plate is empty. He looks toward the kitchen several times.',
          prompt: 'What can you conclude about the boy?',
          options: [
            { id: 'a', text: 'He is waiting for his food.' },
            { id: 'b', text: 'He has finished eating.' },
            { id: 'c', text: 'He wants to leave the restaurant.' },
          ],
          correctId: 'a',
          hint: 'Use the two clues you just found: empty plate + looking toward the kitchen.',
          explanation: 'Correct! Those clues reasonably point to him waiting for his food.',
        },
        {
          id: 's4-e-m3',
          kind: 'multi-select',
          title: 'Mission 3: Match the Clues!',
          mode: 'graded',
          cardoMood: 'celebrate',
          passageTitle: 'Situation & Conclusion',
          passage:
            'Situation: A waiter is carrying a glass of water toward a customer who has raised an empty glass.\nConclusion: The customer probably asked for more water.',
          prompt: 'Which TWO clues support this conclusion?',
          selectCount: 2,
          items: [
            { id: 'a', text: 'The waiter is carrying water.' },
            { id: 'b', text: 'The customer has raised an empty glass.' },
            { id: 'c', text: 'The restaurant has many tables.' },
            { id: 'd', text: 'The waiter is wearing black shoes.' },
          ],
          correctIds: ['a', 'b'],
          hint: 'Pick the two details directly connected to water and the empty glass.',
          explanation: 'Great job! You matched both supporting clues to the conclusion!',
        },
      ],
    },

    medium: {
      id: 'medium',
      title: 'Medium Level: The Mixed-Up Reservation',
      subtitle: 'Investigate the table, collect evidence, and spot guesses',
      introMood: 'welcome',
      nextCtaLabel: 'Continue to Hard Level',
      completionTitle: 'Medium Level Complete!',
      completionMessage:
        'Excellent work! You found the supporting clues and avoided unsupported guesses!',
      steps: [
        {
          id: 's4-m-m1',
          kind: 'single-choice',
          title: 'Mission 1: Investigate the Table',
          mode: 'graded',
          cardoMood: 'explain',
          passageTitle: 'The Special Table',
          passage: SPECIAL_TABLE,
          prompt: 'What can you reasonably conclude?',
          options: [
            { id: 'a', text: 'Eight guests are expected to arrive soon.' },
            { id: 'b', text: 'The restaurant is closing at 6:00 PM.' },
            { id: 'c', text: 'The waiter is preparing a table for two people.' },
            { id: 'd', text: 'Eight customers have already finished eating.' },
          ],
          correctId: 'a',
          hint: 'Check the note ("6:00 PM, party of eight") and the clock (5:50 PM).',
          explanation: 'Correct! With 10 minutes until 6:00 PM and eight place settings ready, eight guests will arrive soon.',
        },
        {
          id: 's4-m-m2',
          kind: 'multi-select',
          title: 'Mission 2: Collect the Evidence',
          mode: 'graded',
          cardoMood: 'explain',
          passageTitle: 'The Special Table',
          passage: SPECIAL_TABLE,
          prompt: 'Select the THREE clues that support the conclusion that eight guests are arriving soon:',
          selectCount: 3,
          items: [
            { id: 'a', text: 'Eight chairs are arranged around the table.' },
            { id: 'b', text: 'Eight plates and glasses are placed on the table.' },
            { id: 'c', text: 'The reservation note says "6:00 PM, party of eight."' },
            { id: 'd', text: 'The restaurant has a kitchen.' },
            { id: 'e', text: 'The waiter is wearing a uniform.' },
          ],
          correctIds: ['a', 'b', 'c'],
          hint: 'Pick the three clues about the chairs, plates/glasses, and reservation note.',
          explanation: 'Spot on! Those three clues all point directly to a party of eight arriving soon.',
        },
        {
          id: 's4-m-m3',
          kind: 'sort-groups',
          title: 'Mission 3: Conclusion or Guess?',
          cardoMood: 'celebrate',
          passageTitle: 'The Special Table',
          passage: SPECIAL_TABLE,
          prompt: 'Sort each statement into Supported Conclusion or Unsupported Guess:',
          groups: [
            { id: 'supported', label: 'Supported Conclusion', accent: 'lime' },
            { id: 'guess', label: 'Unsupported Guess', accent: 'coral' },
          ],
          cards: [
            {
              id: 's1',
              text: 'The staff is preparing for a group of eight guests.',
              correctGroupId: 'supported',
            },
            {
              id: 's2',
              text: 'The guests are famous singers.',
              correctGroupId: 'guess',
            },
            {
              id: 's3',
              text: 'The expected guests will probably arrive soon.',
              correctGroupId: 'supported',
            },
            {
              id: 's4',
              text: 'The guests ordered eight chocolate cakes.',
              correctGroupId: 'guess',
            },
          ],
          hint: 'Only ideas backed by the note, clock, and table setup are supported conclusions!',
          explanation: 'Excellent! You separated evidence-based conclusions from wild guesses!',
        },
      ],
    },

    hard: {
      id: 'hard',
      title: "Hard Level: The Restaurant's Big Mystery",
      subtitle: 'Final investigation, evidence vault, and mystery solution',
      introMood: 'welcome',
      completionTitle: 'Level 4 Mastered!',
      completionMessage:
        'Outstanding, Junior Reporter! You solved the final mystery at Quezon Tabogs Restaurant by carefully examining all the evidence!',
      steps: [
        {
          id: 's4-h-m1',
          kind: 'single-choice',
          title: 'Mission 1: The Final Investigation',
          mode: 'graded',
          cardoMood: 'explain',
          passageTitle: 'The Unfinished Preparation',
          passage: UNFINISHED_PREP,
          prompt: 'What is the most reasonable conclusion?',
          options: [
            { id: 'a', text: 'The table is not yet fully prepared for the ten guests.' },
            { id: 'b', text: 'Two guests have canceled their reservations.' },
            { id: 'c', text: 'The restaurant does not have enough plates and glasses.' },
            { id: 'd', text: 'The manager wants to cancel the reservation.' },
          ],
          correctId: 'a',
          hint: 'Compare the 10 chairs with the 8 plates/glasses on the table and 2 clean ones still on the tray.',
          explanation:
            'Correct! There are ten chairs, eight plates/glasses on the table, and two still waiting on a nearby tray.',
        },
        {
          id: 's4-h-m2',
          kind: 'multi-select',
          title: 'Mission 2: The Evidence Vault',
          mode: 'graded',
          cardoMood: 'explain',
          passageTitle: 'The Unfinished Preparation',
          passage: UNFINISHED_PREP,
          prompt: 'Choose the TWO strongest clues supporting that the table is not yet fully prepared:',
          selectCount: 2,
          items: [
            { id: 'a', text: 'The reservation is for ten guests.' },
            { id: 'b', text: 'Only eight plates and glasses are on the table.' },
            { id: 'c', text: 'The restaurant has a manager.' },
            { id: 'd', text: 'The waiter is helping another customer.' },
          ],
          correctIds: ['a', 'b'],
          hint: 'Pick the two numbers that do not match yet (10 guests vs. 8 plates and glasses).',
          explanation: 'Right! Ten guests expected versus eight place settings proves two settings are still missing.',
        },
        {
          id: 's4-h-m3',
          kind: 'single-choice',
          title: 'Mission 3: Solve the Mystery!',
          mode: 'graded',
          cardoMood: 'celebrate',
          passageTitle: 'New Evidence',
          passage:
            'The waiter returns to the table, takes the two clean plates and glasses from the nearby tray, and places them in the two empty spaces. The manager checks the table and gives a thumbs-up.',
          prompt: 'What can you now conclude?',
          options: [
            { id: 'a', text: 'The waiter has probably completed the table preparation.' },
            { id: 'b', text: 'The guests have already eaten their meals.' },
            { id: 'c', text: 'The manager has decided to close the restaurant.' },
            { id: 'd', text: 'The waiter has forgotten about the reservation.' },
          ],
          correctId: 'a',
          hint: 'The last two plates and glasses were placed and the manager gave a thumbs-up.',
          explanation:
            'Mystery solved! Placing the last two settings and getting the manager’s thumbs-up shows the table is ready!',
        },
      ],
    },
  },
}
