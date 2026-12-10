/* Lab of One - the 25 experiments.
   Each experiment: what research suggests, what to try, an honest evidence grade,
   one key study (linked through Google Scholar), what to measure, and a built-in tool. */

window.LAB = window.LAB || {};

LAB.categories = {
  learn:  { name: "Reprogram your brain",     icon: "🧠" },
  joy:    { name: "Build everyday happiness", icon: "☀️" },
  drive:  { name: "Confidence and motivation", icon: "🔥" },
  body:   { name: "Body and energy",          icon: "🌿" },
  people: { name: "Relationships and future", icon: "🤝" }
};

LAB.grades = {
  strong:   { label: "Strong evidence",   text: "Many studies, often combined in reviews, point the same way." },
  moderate: { label: "Moderate evidence", text: "Good experiments support it, but effects can be small or vary between studies." },
  early:    { label: "Early evidence",    text: "Promising but based on fewer or smaller studies, or on associations that do not prove cause." }
};

LAB.measures = {
  mood:       "How good do you feel right now?",
  calm:       "How calm do you feel right now?",
  focus:      "How clear and focused is your mind right now?",
  confidence: "How confident do you feel right now?",
  motivation: "How motivated do you feel right now?",
  energy:     "How much energy do you have right now?",
  connection: "How connected to other people do you feel right now?",
  memory:     "How well do you know this material right now?"
};

LAB.experiments = [
  {
    id: 1, cat: "learn", title: "Study like you will teach it",
    finding: "Expecting to teach something can help you learn it, even if you never actually teach it.",
    why: "When people study expecting to explain the material to someone else, they tend to organize it better and recall more of the key points. Researchers link this to the protégé effect.",
    tryIt: "Before you study something, decide that you will explain it to a 10-year-old. Study to teach, not just to remember.",
    grade: "moderate", measure: "memory",
    study: { who: "Nestojko, Bui, Kornell and Bjork", year: 2014, title: "Expecting to teach enhances learning and organization of knowledge in free recall of text passages", journal: "Memory and Cognition" },
    tool: { type: "journal", heading: "Teach-it-back sheet", fields: [
      { key: "topic", label: "What am I learning?", kind: "text", ph: "Example: how the heart pumps blood" },
      { key: "simple", label: "Explain it to a 10-year-old in three sentences", kind: "area", ph: "Use simple words. No jargon." },
      { key: "example", label: "One example or picture that makes it click", kind: "area", ph: "" },
      { key: "question", label: "A question a curious kid would ask me", kind: "text", ph: "" }
    ] }
  },
  {
    id: 2, cat: "learn", title: "Talk to yourself by name",
    finding: "Using your own name instead of \"I\" can help you calm down and think more clearly under stress.",
    why: "Speaking to yourself in the third person creates a little psychological distance, a bit like giving advice to a friend. In experiments, people who did this felt less anxious and performed better on stressful tasks.",
    tryIt: "Instead of asking \"Why am I so worried?\", ask \"What does [your name] need to do next?\"",
    grade: "moderate", measure: "calm",
    study: { who: "Kross and colleagues", year: 2014, title: "Self-talk as a regulatory mechanism: How you do it matters", journal: "Journal of Personality and Social Psychology" },
    tool: { type: "thirdperson" }
  },
  {
    id: 3, cat: "learn", title: "Close the book and recall",
    finding: "Pulling information out of your memory strengthens it more than reading it again.",
    why: "This is called retrieval practice, and it is one of the best-supported findings in learning research. The effort of remembering makes the memory easier to reach next time.",
    tryIt: "After reading a page, close the book and write or say everything you remember. Then check what you missed.",
    grade: "strong", measure: "memory",
    study: { who: "Roediger and Karpicke", year: 2006, title: "Test-enhanced learning: Taking memory tests improves long-term retention", journal: "Psychological Science" },
    tool: { type: "journal", heading: "Recall sheet", fields: [
      { key: "source", label: "What did I just read or study?", kind: "text", ph: "Book, chapter, page" },
      { key: "recall", label: "Everything I remember, without looking", kind: "area", ph: "Write fast. Do not peek." },
      { key: "missed", label: "After checking: what I missed or got wrong", kind: "area", ph: "" }
    ] }
  },
  {
    id: 4, cat: "learn", title: "Rehearse it in your mind",
    finding: "Practicing a skill in your imagination can improve how you perform it.",
    why: "A review of many studies found that mental practice improves performance, though less than real practice. Imagining a movement uses some of the same brain systems as doing it, which makes it a useful add-on to real practice.",
    tryIt: "Spend five minutes mentally performing a hard musical passage, speech, or athletic move slowly and exactly right, then do it for real.",
    grade: "moderate", measure: "confidence",
    study: { who: "Driskell, Copper and Moran", year: 1994, title: "Does mental practice enhance performance?", journal: "Journal of Applied Psychology" },
    tool: { type: "timer", heading: "Five-minute mental rehearsal", minutes: 5, steps: [
      "Close your eyes. Picture where you are and what you are holding.",
      "Go through the skill slowly. See it, hear it, and feel it in your body.",
      "Fix any mistake in your mind and run that part again, correctly.",
      "Now run the whole thing at full speed, exactly right.",
      "Open your eyes and try it for real."
    ] }
  },
  {
    id: 5, cat: "learn", title: "Guess before you study",
    finding: "Trying to answer and getting it wrong can help you learn, as long as you then see the right answer.",
    why: "Experiments show that making a guess before learning the answer improves later memory, even when the guess is wrong. The wrong attempt seems to prepare the brain to hold on to the correction.",
    tryIt: "Before you study something new, test yourself on it first. Write your best guesses, then learn the real answers.",
    grade: "moderate", measure: "memory",
    study: { who: "Kornell, Hays and Bjork", year: 2009, title: "Unsuccessful retrieval attempts enhance subsequent learning", journal: "Journal of Experimental Psychology: Learning, Memory, and Cognition" },
    tool: { type: "journal", heading: "Guess-first sheet", fields: [
      { key: "topic", label: "What am I about to learn?", kind: "text", ph: "" },
      { key: "guesses", label: "My best guesses before studying", kind: "area", ph: "Wrong answers are welcome here." },
      { key: "surprise", label: "After studying: what surprised me most", kind: "area", ph: "" }
    ] }
  },
  {
    id: 6, cat: "joy", title: "Spend a little on someone else",
    finding: "Spending money on other people can lift your mood more than spending it on yourself.",
    why: "In a well-known experiment, people given money to spend on others ended the day happier than those who spent it on themselves. Later research suggests the effect is real but modest, and strongest when you can see the good it does.",
    tryIt: "Set aside $5 this week to surprise someone with something small.",
    grade: "moderate", measure: "mood",
    study: { who: "Dunn, Aknin and Norton", year: 2008, title: "Spending money on others promotes happiness", journal: "Science" },
    tool: { type: "journal", heading: "Generosity plan", fields: [
      { key: "who", label: "Who will I surprise?", kind: "text", ph: "" },
      { key: "what", label: "What small thing will I do or give?", kind: "text", ph: "A coffee, a note, flowers, paying it forward" },
      { key: "when", label: "When?", kind: "text", ph: "" },
      { key: "saw", label: "Afterward: what did I see or hear?", kind: "area", ph: "" }
    ] }
  },
  {
    id: 7, cat: "joy", title: "Always have something to look forward to",
    finding: "Looking forward to a good experience can make you happy long before it happens.",
    why: "Research suggests that thinking about future experiences stirs up more emotion than remembering past ones. Studies of vacationers found that some of the biggest happiness boost came before the trip.",
    tryIt: "Keep at least one thing on your calendar that you are excited about, even if it is free.",
    grade: "moderate", measure: "mood",
    study: { who: "Van Boven and Ashworth", year: 2007, title: "Looking forward, looking back: Anticipation is more evocative than retrospection", journal: "Journal of Experimental Psychology: General" },
    tool: { type: "journal", heading: "Something to look forward to", fields: [
      { key: "what", label: "What am I looking forward to?", kind: "text", ph: "A walk with a friend, a trip, a movie night" },
      { key: "date", label: "When is it?", kind: "date", ph: "" },
      { key: "best", label: "The part I am most excited about", kind: "area", ph: "" }
    ] }
  },
  {
    id: 8, cat: "joy", title: "Imagine life without it",
    finding: "Briefly imagining your life without something good can make you appreciate it more.",
    why: "Researchers call this mental subtraction. In experiments, people who imagined how life might have gone without a positive event felt better than people who simply thought about the event itself.",
    tryIt: "Pick someone or something you love. Imagine, in detail, how your life might have gone if it had never happened.",
    grade: "early", measure: "mood",
    study: { who: "Koo, Algoe, Wilson and Gilbert", year: 2008, title: "It's a wonderful life: Mentally subtracting positive events improves people's affective states", journal: "Journal of Personality and Social Psychology" },
    tool: { type: "journal", heading: "Mental subtraction", fields: [
      { key: "blessing", label: "The person, place, or event I am thankful for", kind: "text", ph: "" },
      { key: "without", label: "How my life might have gone without it", kind: "area", ph: "Be specific: where would I be, who would I know?" },
      { key: "now", label: "What I want to say or do about it now", kind: "area", ph: "" }
    ] }
  },
  {
    id: 9, cat: "joy", title: "Help someone feel capable",
    finding: "Helping others because you want to, not because you have to, can strengthen your own sense of meaning.",
    why: "Research based on self-determination theory found that helping out of real choice improved well-being for both the helper and the person helped. Feeling connected and useful are basic psychological needs.",
    tryIt: "Find one thing you know well and give that knowledge to someone who can use it.",
    grade: "early", measure: "connection",
    study: { who: "Weinstein and Ryan", year: 2010, title: "When helping helps: Autonomous motivation for prosocial behavior and its influence on well-being for the helper and recipient", journal: "Journal of Personality and Social Psychology" },
    tool: { type: "journal", heading: "Knowledge gift", fields: [
      { key: "skill", label: "Something I know well", kind: "text", ph: "" },
      { key: "who", label: "Who could use it?", kind: "text", ph: "" },
      { key: "how", label: "How I will share it", kind: "area", ph: "A quick lesson, a written tip, a phone call" }
    ] }
  },
  {
    id: 10, cat: "joy", title: "Pause the good stuff",
    finding: "Taking breaks from something you enjoy can make it feel enjoyable again.",
    why: "People get used to pleasures, so the good feeling fades. Experiments found that short interruptions, even ad breaks during TV shows, can restore some of that enjoyment.",
    tryIt: "Take a short break from a favorite song, food, or activity so that coming back to it feels special.",
    grade: "early", measure: "mood",
    study: { who: "Nelson and Meyvis", year: 2008, title: "Interrupted consumption: Disrupting adaptation to hedonic experiences", journal: "Journal of Marketing Research" },
    tool: { type: "journal", heading: "Pleasure pause", fields: [
      { key: "what", label: "What will I pause?", kind: "text", ph: "Favorite coffee, a show, a song" },
      { key: "length", label: "For how long?", kind: "text", ph: "Three days, one week" },
      { key: "return", label: "When I came back to it, how did it feel?", kind: "area", ph: "" }
    ] }
  },
  {
    id: 11, cat: "drive", title: "Collect evidence that you can",
    finding: "Confidence grows from real experiences of success, not just from positive self-talk.",
    why: "Psychologist Albert Bandura found that mastery experiences, actually getting through something hard, are the strongest source of self-efficacy: your belief that you can do something. Writing them down makes them easier to remember when doubt shows up.",
    tryIt: "Keep an \"Evidence That I Can\" notebook. Every time you get through something hard, write it down.",
    grade: "strong", measure: "confidence",
    study: { who: "Bandura", year: 1977, title: "Self-efficacy: Toward a unifying theory of behavioral change", journal: "Psychological Review" },
    tool: { type: "journal", heading: "Evidence That I Can", fields: [
      { key: "hard", label: "The hard thing I got through", kind: "text", ph: "" },
      { key: "how", label: "What I did that worked", kind: "area", ph: "" },
      { key: "proves", label: "What this proves I can do", kind: "text", ph: "I can..." }
    ] }
  },
  {
    id: 12, cat: "drive", title: "Bundle the hard with the fun",
    finding: "Saving a treat for when you do a hard task can help you show up more often.",
    why: "In a gym study, people who could only listen to gripping audiobooks while exercising went to the gym more often. A larger follow-up found a smaller effect, so think of this as a helpful nudge, not magic.",
    tryIt: "Only let yourself enjoy a favorite podcast or audiobook while exercising, cleaning, or doing a task you avoid.",
    grade: "moderate", measure: "motivation",
    study: { who: "Milkman, Minson and Volpp", year: 2014, title: "Holding the Hunger Games hostage at the gym: An evaluation of temptation bundling", journal: "Management Science" },
    tool: { type: "bundle" }
  },
  {
    id: 13, cat: "drive", title: "Decide when and where",
    finding: "Deciding exactly when and where you will do something makes you much more likely to do it.",
    why: "These \"if-then\" plans are called implementation intentions. A review of nearly a hundred studies found they meaningfully improve follow-through, because the decision is already made before the moment comes.",
    tryIt: "Replace \"I'll exercise more\" with \"After breakfast on Monday, Wednesday, and Friday, I will walk for 20 minutes.\"",
    grade: "strong", measure: "motivation",
    study: { who: "Gollwitzer and Sheeran", year: 2006, title: "Implementation intentions and goal achievement: A meta-analysis of effects and processes", journal: "Advances in Experimental Social Psychology" },
    tool: { type: "plan" }
  },
  {
    id: 14, cat: "drive", title: "Call stress fuel",
    finding: "Seeing your racing heart as your body getting ready can help you perform better under pressure.",
    why: "In experiments, people taught to view stress arousal as helpful did better on tests and showed healthier heart and blood vessel responses than people who were not.",
    tryIt: "Before a hard moment, tell yourself: \"My body is getting me ready to do something important.\"",
    grade: "moderate", measure: "confidence",
    study: { who: "Jamieson, Nock and Mendes", year: 2012, title: "Mind over matter: Reappraising arousal improves cardiovascular and cognitive responses to stress", journal: "Journal of Experimental Psychology: General" },
    tool: { type: "journal", heading: "Stress reframe", fields: [
      { key: "event", label: "The hard moment coming up", kind: "text", ph: "A performance, interview, test, or talk" },
      { key: "body", label: "What my body does when I am nervous", kind: "text", ph: "Fast heart, shaky hands, butterflies" },
      { key: "reframe", label: "How each of those is helping me get ready", kind: "area", ph: "My fast heart is sending more oxygen to my brain..." }
    ] }
  },
  {
    id: 15, cat: "drive", title: "Dream, then plan for the obstacle",
    finding: "Only imagining success can sometimes lower your motivation. Pairing the dream with its obstacle works better.",
    why: "Researcher Gabriele Oettingen found that positive fantasies can feel so good that they take the place of action. Imagining the goal, then the main obstacle, then a plan for it (called mental contrasting) helps people follow through.",
    tryIt: "Picture your goal. Name the biggest thing inside you that could stop you. Decide exactly what you will do when it shows up.",
    grade: "moderate", measure: "motivation",
    study: { who: "Oettingen and Mayer", year: 2002, title: "The motivating function of thinking about the future: Expectations versus fantasies", journal: "Journal of Personality and Social Psychology" },
    tool: { type: "obstacle" }
  },
  {
    id: 16, cat: "body", title: "Walk after you eat",
    finding: "A short, easy walk after meals can reduce blood sugar spikes.",
    why: "Working muscles use sugar from the blood. Reviews of studies found that even a few minutes of light walking after eating lowers the rise in blood sugar compared with sitting.",
    tryIt: "When you can, take a 5 to 15 minute easy walk after a meal.",
    grade: "strong", measure: "energy", health: true,
    study: { who: "Buffey and colleagues", year: 2022, title: "The acute effects of interrupting prolonged sitting time in adults with standing and light-intensity walking on biomarkers of cardiometabolic health", journal: "Sports Medicine" },
    tool: { type: "timer", heading: "After-meal walk timer", minutes: 10, steps: [
      "Put on comfortable shoes.",
      "Walk at an easy pace. You should be able to talk comfortably.",
      "Look around. Notice three things you have not noticed before.",
      "Head back home at the same easy pace."
    ] }
  },
  {
    id: 17, cat: "body", title: "Add tiny bursts of effort",
    finding: "A few minutes of vigorous everyday activity, spread through the day, has been linked to a longer life.",
    why: "A large study using activity trackers found that people who did short bursts of vigorous activity in daily life, like climbing stairs quickly, had lower risks of early death. This is an association and does not prove the bursts caused the benefit.",
    tryIt: "If your doctor says it is safe for you, add a few short bursts each day: take the stairs briskly or walk fast for a minute.",
    grade: "early", measure: "energy", health: true,
    study: { who: "Stamatakis and colleagues", year: 2022, title: "Association of wearable device-measured vigorous intermittent lifestyle physical activity with mortality", journal: "Nature Medicine" },
    tool: { type: "journal", heading: "Burst log", fields: [
      { key: "bursts", label: "Bursts I did today", kind: "area", ph: "Stairs at work, fast walk to the mailbox" },
      { key: "feel", label: "How my body felt", kind: "text", ph: "" }
    ] }
  },
  {
    id: 18, cat: "body", title: "Breathe out longer",
    finding: "A few minutes of slow breathing with long exhales can calm your body and improve your mood.",
    why: "In a study comparing breathing methods, a few minutes a day of \"cyclic sighing\" (a double inhale, then a long, slow exhale) improved mood and lowered breathing rate more than mindfulness meditation.",
    tryIt: "Breathe in through your nose, add a small second sip of air, then breathe out slowly through your mouth. Repeat gently for a few minutes. Stop if you feel dizzy.",
    grade: "early", measure: "calm", health: true,
    study: { who: "Balban and colleagues", year: 2023, title: "Brief structured respiration practices enhance mood and reduce physiological arousal", journal: "Cell Reports Medicine" },
    tool: { type: "breathe" }
  },
  {
    id: 19, cat: "body", title: "Get outside to refocus",
    finding: "Time in nature can help a tired mind focus again.",
    why: "In one experiment, people did better on an attention test after walking in a park than after walking on a busy city street. Natural settings seem to let focused attention rest and recover.",
    tryIt: "When your mind is worn out, spend 20 minutes outside with your phone put away.",
    grade: "moderate", measure: "focus",
    study: { who: "Berman, Jonides and Kaplan", year: 2008, title: "The cognitive benefits of interacting with nature", journal: "Psychological Science" },
    tool: { type: "timer", heading: "20-minute nature reset", minutes: 20, steps: [
      "Put your phone on silent and out of sight.",
      "Walk or sit somewhere with trees, grass, water, or open sky.",
      "Let your eyes wander. Notice clouds, leaves, light, and sounds.",
      "If your mind drifts to tasks, gently bring it back to what you can see."
    ] }
  },
  {
    id: 20, cat: "body", title: "Catch morning light",
    finding: "Daylight early in the day helps set your body clock.",
    why: "Light is the main signal that sets your circadian rhythm, the internal clock that shapes sleep timing, alertness, and hormones. Morning light helps keep that clock on schedule.",
    tryIt: "Spend some time outside soon after you wake up. Never look directly at the sun.",
    grade: "strong", measure: "energy", health: true,
    study: { who: "Blume, Garbazza and Spitschan", year: 2019, title: "Effects of light on human circadian rhythms, sleep and mood", journal: "Somnologie" },
    tool: { type: "journal", heading: "Morning light log", fields: [
      { key: "time", label: "When I went outside", kind: "text", ph: "7:15 am" },
      { key: "minutes", label: "How many minutes", kind: "text", ph: "" },
      { key: "sleep", label: "How I slept that night", kind: "text", ph: "" }
    ] }
  },
  {
    id: 21, cat: "people", title: "Celebrate their good news",
    finding: "How you respond to someone's good news matters for the relationship, maybe as much as how you support them in bad times.",
    why: "Researchers call it active constructive responding: showing real interest and enthusiasm when someone shares good news. Couples who respond this way report stronger, happier relationships.",
    tryIt: "When someone shares good news, ask questions and let them tell the story, instead of just saying \"That's great.\"",
    grade: "moderate", measure: "connection",
    study: { who: "Gable, Reis, Impett and Asher", year: 2004, title: "What do you do when things go right? The intrapersonal and interpersonal benefits of sharing positive events", journal: "Journal of Personality and Social Psychology" },
    tool: { type: "journal", heading: "Celebration questions", fields: [
      { key: "who", label: "Whose good news?", kind: "text", ph: "" },
      { key: "news", label: "What happened?", kind: "text", ph: "" },
      { key: "questions", label: "Questions I asked (or will ask)", kind: "area", ph: "How did you find out? What was the best moment? Who did you tell first?" }
    ] }
  },
  {
    id: 22, cat: "people", title: "Send the thank-you",
    finding: "People underestimate how much others value being thanked.",
    why: "In experiments, people who wrote thank-you letters expected the receiver to feel awkward. In reality, receivers felt much happier and less awkward than predicted.",
    tryIt: "Send a message to someone who changed your life. Say specifically what they did and what it meant.",
    grade: "moderate", measure: "connection",
    study: { who: "Kumar and Epley", year: 2018, title: "Undervaluing gratitude: Expressers misunderstand the consequences of showing appreciation", journal: "Psychological Science" },
    tool: { type: "gratitude" }
  },
  {
    id: 23, cat: "people", title: "Meet your future self",
    finding: "Feeling connected to your future self can lead to better long-term choices.",
    why: "In studies, people who saw aged images of themselves chose to save more for retirement. Feeling that your future self is a real person, not a stranger, makes it easier to care for them now.",
    tryIt: "Write a letter from your 80-year-old self, thanking you for the choices you are making today.",
    grade: "moderate", measure: "motivation",
    study: { who: "Hershfield and colleagues", year: 2011, title: "Increasing saving behavior through age-progressed renderings of the future self", journal: "Journal of Marketing Research" },
    tool: { type: "letter" }
  },
  {
    id: 24, cat: "people", title: "Notice the thought",
    finding: "You can loosen the grip of a negative thought without arguing with it.",
    why: "Cognitive defusion, a technique from Acceptance and Commitment Therapy, helps you see thoughts as passing mental events rather than facts. In experiments it reduced how believable and upsetting negative self-thoughts felt.",
    tryIt: "Change \"I'm going to fail\" into \"I'm having the thought that I'm going to fail.\" Notice how it feels different.",
    grade: "moderate", measure: "calm",
    study: { who: "Masuda, Hayes, Sackett and Twohig", year: 2004, title: "Cognitive defusion and self-relevant negative thoughts: Examining the impact of a ninety year old technique", journal: "Behaviour Research and Therapy" },
    tool: { type: "defusion" }
  },
  {
    id: 25, cat: "people", title: "Find your daily why",
    finding: "Having a strong sense of purpose is linked to better health and a longer life.",
    why: "Several large studies have found that people who report a stronger sense of purpose have lower risk of death over the following years. These are associations, so they do not prove purpose causes better health, but the pattern is consistent.",
    tryIt: "Each morning, ask yourself: \"Whose life can I make better today?\"",
    grade: "moderate", measure: "motivation",
    study: { who: "Alimujiang and colleagues", year: 2019, title: "Association between life purpose and mortality among US adults older than 50 years", journal: "JAMA Network Open" },
    tool: { type: "journal", heading: "Morning purpose", fields: [
      { key: "who", label: "Whose life can I make better today?", kind: "text", ph: "" },
      { key: "how", label: "One small way I will do it", kind: "text", ph: "" },
      { key: "did", label: "Tonight: what actually happened", kind: "area", ph: "" }
    ] }
  }
];

LAB.challenge = [
  { day: 1, task: "Write down five pieces of evidence that you are capable.", exp: 11 },
  { day: 2, task: "Teach someone something useful.", exp: 9 },
  { day: 3, task: "Thank someone who changed your life.", exp: 22 },
  { day: 4, task: "Mentally rehearse a skill you want to master.", exp: 4 },
  { day: 5, task: "Imagine your life without three of your greatest blessings.", exp: 8 },
  { day: 6, task: "Do an unexpected act of generosity.", exp: 6 },
  { day: 7, task: "Write a letter from your 80-year-old self.", exp: 23 }
];

LAB.scholarLink = function (study) {
  return "https://scholar.google.com/scholar?q=" + encodeURIComponent('"' + study.title + '"');
};
