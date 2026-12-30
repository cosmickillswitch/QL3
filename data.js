/* Starting content: skill constellations, mood activities, exercises, routines and a sample day plan. */
'use strict';
(() => {
  const N = (id, name, x, y, parent, req, desc) => ({ id, name, x, y, parent, req, desc: desc || '', on: !parent });
  Q.defaultSkills = () => [
    { id: 'str', name: 'Strength', icon: '🏋️', color: '#e8776a', auto: 'lift', blurb: 'Every exercise you log grows its own branch. Stars light up as you hit new weights.', nodes: [N('root', 'Strength', 500, 520, null, 0, 'The heart of the constellation.')] },
    { id: 'end', name: 'Endurance', icon: '🏃', color: '#f0a656', auto: 'cardio', blurb: 'Runs, rides and rows. Stars light up for distance in one session.', nodes: [N('root', 'Endurance', 500, 520, null, 0)] },
    { id: 'sch', name: 'Scholar', icon: '📚', color: '#5aa7e8', blurb: 'Study, reading and research. Earn XP with focus sessions in the library.', nodes: [
      N('root', 'Scholar', 500, 880, null, 0),
      N('focus', 'Focus', 300, 720, 'root', 2, 'Finish five focus sessions without leaving.'),
      N('deep', 'Deep work', 200, 540, 'focus', 4, 'Hold a 90-minute session.'),
      N('flow', 'Flow state', 260, 340, 'deep', 8, 'Lose track of time doing hard things.'),
      N('read', 'Reading', 500, 690, 'root', 2, 'Read every day for a week.'),
      N('annot', 'Annotation', 430, 520, 'read', 4, 'Margins full of questions.'),
      N('speed', 'Skimming', 580, 500, 'read', 5, 'Find the point of a paper in five minutes.'),
      N('notes', 'Note-taking', 720, 720, 'root', 2, 'A system you trust.'),
      N('srs', 'Spaced repetition', 820, 560, 'notes', 5, 'A daily review habit.'),
      N('teach', 'Teaching', 780, 380, 'srs', 9, 'Explain it simply to someone else.'),
      N('res', 'Research', 500, 330, 'annot', 7, 'Ask a question and chase it properly.'),
      N('lit', 'Literature review', 400, 170, 'res', 10, 'Map a field from its papers.'),
      N('meta', 'Meta-analysis', 600, 120, 'res', 14, 'Pool the evidence and weigh it.')] },
    { id: 'ani', name: 'Animation', icon: '🎞️', color: '#b07ee6', blurb: 'From timing charts to finished shorts. Use the studio for practice sessions.', nodes: [
      N('root', 'Animation', 500, 880, null, 0),
      N('tim', 'Timing & spacing', 300, 720, 'root', 2, 'Bouncing ball, pendulum, flour sack.'),
      N('p12', 'The 12 principles', 170, 560, 'tim', 4, 'Squash, anticipation, follow-through and the rest.'),
      N('act', 'Acting', 140, 380, 'p12', 8, 'A line of dialogue that feels alive.'),
      N('d2', '2D', 480, 680, 'root', 2, 'Drawn and cut-out animation.'),
      N('fbf', 'Frame by frame', 380, 500, 'd2', 4, 'A full walk cycle on paper or tablet.'),
      N('cut', 'Cut-out rigs', 540, 480, 'd2', 5, 'Puppets with bones and pivots.'),
      N('d3', '3D', 720, 690, 'root', 3, 'Into the third dimension.'),
      N('mod', 'Modelling', 640, 530, 'd3', 4, 'Clean shapes from primitives.'),
      N('sculpt', 'Sculpting', 820, 540, 'd3', 5, 'Characters in digital clay.'),
      N('rig', 'Rigging', 720, 380, 'mod', 6, 'Bones, weights and controls.'),
      N('wp', 'Weight painting', 600, 250, 'rig', 8, 'Shoulders that bend nicely.'),
      N('light', 'Lighting & render', 860, 340, 'sculpt', 8, 'Three-point lighting and mood.'),
      N('short', 'Short film', 760, 130, 'rig', 12, 'Ten seconds, start to finish.')] },
    { id: 'code', name: 'Code', icon: '💻', color: '#4fc1b0', blurb: 'HTML, Python, JavaScript and C++. Use the office for coding sessions.', nodes: [
      N('root', 'Code', 500, 880, null, 0),
      N('html', 'HTML', 220, 720, 'root', 2, 'Structure a page by hand.'),
      N('css', 'CSS', 150, 540, 'html', 3, 'Layouts with flex and grid.'),
      N('a11y', 'Accessible pages', 190, 360, 'css', 6, 'Keyboard and screen-reader friendly.'),
      N('js', 'JavaScript', 420, 690, 'root', 2, 'Variables, functions, loops.'),
      N('dom', 'The DOM', 360, 520, 'js', 4, 'Make a page react to clicks.'),
      N('canvas', 'Canvas & games', 450, 370, 'dom', 6, 'Draw and animate.'),
      N('pwa', 'Installable apps', 380, 200, 'canvas', 9, 'Ship your own PWA.'),
      N('py', 'Python', 630, 700, 'root', 2, 'Scripts that do your chores.'),
      N('data', 'Data analysis', 620, 520, 'py', 5, 'Tables, plots and statistics.'),
      N('auto', 'Automation', 720, 380, 'data', 8, 'Let the computer do it.'),
      N('cpp', 'C++', 820, 680, 'root', 4, 'Types, compilers and speed.'),
      N('mem', 'Memory & pointers', 880, 500, 'cpp', 7, 'Where the bytes live.'),
      N('perf', 'Performance', 860, 300, 'mem', 11, 'Measure, then make it fast.')] },
    { id: 'mind', name: 'Mind', icon: '🧘', color: '#7cc879', blurb: 'Check-ins, journaling and calm. XP for every mood entry and journal page.', nodes: [
      N('root', 'Mind', 500, 860, null, 0),
      N('check', 'Daily check-in', 300, 690, 'root', 2, 'Log how you feel each day.'),
      N('streak', 'Streak keeper', 220, 500, 'check', 4, 'Two weeks without a gap.'),
      N('know', 'Know thyself', 290, 320, 'streak', 8, 'Spot what lifts your mood.'),
      N('jour', 'Journaling', 520, 650, 'root', 2, 'Write it down.'),
      N('grat', 'Gratitude', 450, 470, 'jour', 3, 'Three good things.'),
      N('story', 'Storyteller', 580, 430, 'jour', 6, 'Turn a day into a story.'),
      N('med', 'Meditation', 730, 680, 'root', 2, 'Ten quiet minutes.'),
      N('calm', 'Calm under fire', 790, 470, 'med', 6, 'Breathe before you react.'),
      N('stoic', 'Philosopher', 650, 230, 'story', 10, 'Reflect like Marcus Aurelius.')] },
    { id: 'soc', name: 'Social', icon: '🫂', color: '#e07bb3', blurb: 'Time with your people. Bring someone along to a scene to earn XP here.', nodes: [
      N('root', 'Social', 500, 860, null, 0),
      N('listen', 'Good listener', 300, 700, 'root', 2, 'Ask, then really listen.'),
      N('friend', 'True friend', 220, 520, 'listen', 4, 'Turn up when it matters.'),
      N('oldf', 'Old friends', 280, 330, 'friend', 8, 'Reconnect with someone you miss.'),
      N('date', 'Date planner', 500, 660, 'root', 2, 'Plan a proper evening out.'),
      N('romance', 'Romantic', 440, 470, 'date', 5, 'Remember the little things.'),
      N('host', 'Host', 720, 700, 'root', 3, 'Have people round.'),
      N('party', 'Life of the party', 800, 510, 'host', 6, 'Get everyone laughing.'),
      N('org', 'Organiser', 690, 330, 'party', 9, 'Plan the trip everyone talks about.'),
      N('kind', 'Kindness', 520, 250, 'romance', 10, 'Do something nice, unasked.')] },
    { id: 'nut', name: 'Nutrition', icon: '🥗', color: '#e9cd5b', blurb: 'Logging meals and water earns XP here.', nodes: [
      N('root', 'Nutrition', 500, 860, null, 0),
      N('log', 'Food logger', 330, 690, 'root', 2, 'Log three meals a day.'),
      N('prot', 'Protein pro', 250, 500, 'log', 4, 'Hit your protein target for a week.'),
      N('h2o', 'Hydration', 500, 640, 'root', 2, 'Eight glasses a day.'),
      N('cook', 'Home cook', 690, 680, 'root', 2, 'Cook from scratch.'),
      N('prep', 'Meal prep', 770, 480, 'cook', 5, 'Sunday boxes for the week.'),
      N('chef', 'Chef', 680, 300, 'prep', 9, 'Cook for friends without a recipe.')] }
  ];

  Q.defaultActs = () => [
    ['fam', 'Family', '👪', 'Social'], ['fri', 'Friends', '👥', 'Social'], ['date', 'Date', '❤️', 'Social'], ['party', 'Party', '🎉', 'Social'],
    ['gym', 'Gym', '🏋️', 'Health'], ['walk', 'Walk', '🚶', 'Health'], ['run', 'Run', '🏃', 'Health'], ['sleep', 'Slept well', '🛏️', 'Health'], ['ate', 'Ate well', '🥗', 'Health'],
    ['study', 'Study', '📚', 'Mind'], ['read', 'Reading', '📖', 'Mind'], ['code', 'Coding', '💻', 'Mind'], ['anim', 'Animating', '🎞️', 'Mind'], ['med', 'Meditation', '🧘', 'Mind'],
    ['film', 'Film', '🎬', 'Fun'], ['game', 'Gaming', '🎮', 'Fun'], ['music', 'Music', '🎧', 'Fun'], ['dog', 'Dog walk', '🐕', 'Fun'],
    ['work', 'Work', '💼', 'Chores'], ['clean', 'Cleaning', '🧹', 'Chores'], ['shop', 'Shopping', '🛒', 'Chores'], ['cook', 'Cooking', '🍳', 'Chores']
  ].map(([id, name, icon, group]) => ({ id, name, icon, group }));

  // type: w = weight × reps, bw = bodyweight reps (optional added weight), time = seconds, cardio = km + minutes
  Q.defaultExercises = () => [
    ['bench', 'Bench Press', 'Chest', 'w'], ['incdb', 'Incline Dumbbell Press', 'Chest', 'w'], ['pushup', 'Push Up', 'Chest', 'bw'], ['dip', 'Dip', 'Chest', 'bw'],
    ['squat', 'Squat', 'Legs', 'w'], ['legpress', 'Leg Press', 'Legs', 'w'], ['rdl', 'Romanian Deadlift', 'Legs', 'w'], ['lunge', 'Lunge', 'Legs', 'w'], ['legcurl', 'Leg Curl', 'Legs', 'w'], ['legext', 'Leg Extension', 'Legs', 'w'], ['calf', 'Calf Raise', 'Legs', 'w'],
    ['dead', 'Deadlift', 'Back', 'w'], ['row', 'Barbell Row', 'Back', 'w'], ['pullup', 'Pull Up', 'Back', 'bw'], ['latpd', 'Lat Pulldown', 'Back', 'w'], ['cablerow', 'Seated Cable Row', 'Back', 'w'],
    ['ohp', 'Overhead Press', 'Shoulders', 'w'], ['latraise', 'Lateral Raise', 'Shoulders', 'w'], ['facepull', 'Face Pull', 'Shoulders', 'w'],
    ['curl', 'Dumbbell Curl', 'Arms', 'w'], ['tripd', 'Tricep Pushdown', 'Arms', 'w'], ['hammer', 'Hammer Curl', 'Arms', 'w'],
    ['plank', 'Plank', 'Core', 'time'], ['crunch', 'Crunch', 'Core', 'bw'], ['hang', 'Hanging Leg Raise', 'Core', 'bw'],
    ['run', 'Running', 'Cardio', 'cardio'], ['cycle', 'Cycling', 'Cardio', 'cardio'], ['rowerg', 'Rowing Machine', 'Cardio', 'cardio'], ['walk', 'Walking', 'Cardio', 'cardio']
  ].map(([id, name, cat, type]) => ({ id, name, cat, type }));

  Q.defaultRoutines = () => [
    { id: 'pushA', name: 'Push', ex: [['bench', 4], ['ohp', 3], ['incdb', 3], ['latraise', 3], ['tripd', 3]] },
    { id: 'pullA', name: 'Pull', ex: [['dead', 3], ['pullup', 3], ['row', 3], ['facepull', 3], ['curl', 3]] },
    { id: 'legsA', name: 'Legs', ex: [['squat', 4], ['rdl', 3], ['legpress', 3], ['legcurl', 3], ['calf', 4]] },
    { id: 'run5', name: 'Easy run', ex: [['run', 1]] }
  ].map(r => ({ id: r.id, name: r.name, ex: r.ex.map(([exId, sets]) => ({ exId, sets })) }));

  Q.sampleTasks = () => {
    const t = Q.today();
    const T = (title, icon, color, start, dur, rep, skill, place, date, act) => ({ id: Q.uid(), title, icon, color, date: date === undefined ? t : date, start, dur, rep: rep || 'none', skill: skill || '', place: place || '', act: act || '', notes: '', done: {} });
    return [
      T('Morning routine', '🪥', '#e9cd5b', '07:30', 20, 'daily', 'mind', 'bathroom'),
      T('Dog walk', '🐕', '#7cc879', '08:00', 30, 'daily', 'end', 'park', undefined, 'dog'),
      T('Study session', '📚', '#5aa7e8', '10:00', 50, 'weekdays', 'sch', 'library'),
      T('Lunch', '🍽️', '#f0a656', '13:00', 45, 'daily', 'nut', 'kitchen', undefined, 'cook'),
      T('Gym: Push day', '🏋️', '#e8776a', '17:30', 60, 'none', 'str', 'gym'),
      T('Animation practice', '🎞️', '#b07ee6', '19:30', 45, 'none', 'ani', 'office', undefined, 'animate'),
      T('Wind down', '🌙', '#7f83ea', '22:30', 30, 'daily', 'mind', 'bedroom', undefined, 'read'),
      T('Order more protein', '🛒', '#9aa3b5', '', 15, 'none', '', '', null)
    ];
  };
})();
