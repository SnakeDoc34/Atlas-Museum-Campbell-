'use strict';

const moonPhases=['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon','Waning Gibbous','Third Quarter','Waning Crescent'];
const capitalPairs={
  Alabama:'Montgomery',Connecticut:'Hartford',Delaware:'Dover',Florida:'Tallahassee',Georgia:'Atlanta',
  Kentucky:'Frankfort',Maine:'Augusta',Maryland:'Annapolis',Massachusetts:'Boston',Mississippi:'Jackson',
  'New Hampshire':'Concord','New Jersey':'Trenton','New York':'Albany','North Carolina':'Raleigh',
  Pennsylvania:'Harrisburg','Rhode Island':'Providence','South Carolina':'Columbia',Tennessee:'Nashville',
  Texas:'Austin',Vermont:'Montpelier',Virginia:'Richmond','West Virginia':'Charleston'
};
const studyStates=[...Object.keys(capitalPairs),'California','Illinois','Indiana','Ohio'].sort();
const allCases=[
  {
    id:'science',subject:'Science',wing:'Observatory',art:'observatory',mark:'☾',title:'The Missing Moon Rock',
    brief:'The Moon Rock display is empty. Its travel crate left a sky photo, a rolling mark, and a page torn from an observing log.',
    clueTypes:['Sky photo','Cart trail','Log stamp'],
    suspects:[
      ['East Gallery','Waning crescent','Curved trail','Jupiter log'],
      ['Cold Vault','Waxing crescent','Curved trail','Jupiter log'],
      ['Loading Bay','Waxing crescent','Straight trail','Jupiter log'],
      ['Lens Room','Waxing crescent','Curved trail','Moon log']
    ],
    solution:1,ending:'The rock is safe in the Cold Vault. The conservator moved it there before opening and left the trail so it could be found.',
    artifact:'Moon Rock',
    clues:[
      {id:'sky',title:'The night photo',type:'order',prompt:'Rebuild the Moon strip from New Moon to the phase just before the next New Moon.',
       options:moonPhases,moon:true,hint:'The lit part grows until Full Moon. Then it shrinks. Waxing is right-lit in these classroom drawings.',
       explain:'The Moon reflects sunlight. Its phases show how much of its sunlit half we can see from Earth.',
       note:'The crate photo matches the thin sliver lit on the right.',value:'Waxing crescent'},
      {id:'cart',title:'The cart’s trail',type:'path',prompt:'The cart rolled off a flat ledge. Trace the path you expect it to leave.',
       options:['Straight across','Straight down','Curves down while moving forward'],answer:2,
       hint:'The cart already has forward motion. Gravity acts downward at the same time.',
       explain:'A projectile keeps moving forward while gravity pulls it down, making a curved path.',
       note:'The recovered paper shows a curved trail from the ledge.',value:'Curved trail'},
      {id:'log',title:'The telescope log',type:'pick',prompt:'Which observation showed that some objects orbit something other than Earth?',
       options:['Sunspots changed shape','Moons moved around Jupiter','Mountains cast shadows on the Moon'],answer:1,
       hint:'Look for something seen traveling around another planet.',
       explain:'Galileo observed moons orbiting Jupiter through an improved telescope.',
       note:'The recovered log stamp is from the Jupiter log.',value:'Jupiter log'}
    ]
  },
  {
    id:'grammar',subject:'Grammar',wing:'Print Shop',art:'print-shop',mark:'¶',title:'The Mislabeled Crate',
    brief:'The museum’s silver seal never reached the display. A smudged transfer slip and two witness notes can tell you where it went.',
    clueTypes:['Recipient','Object','Route'],
    suspects:[
      ['Print Shop','Iris','Silver seal','Gallery passage'],
      ['Map Room','Felix','Brass key','Gallery passage'],
      ['Blue Gallery','Felix','Silver seal','Gallery passage'],
      ['Main Stairwell','Felix','Silver seal','West stairs']
    ],
    solution:2,ending:'The silver seal is waiting in the Blue Gallery. Felix took the gallery passage when the west stairs closed.',
    artifact:'Silver Seal',
    clues:[
      {id:'recipient',title:'The smudged transfer slip',type:'tag',prompt:'Who received the object? Tap the indirect object.',
       sentence:['Iris','handed','Felix','the','silver','seal','.'],answer:2,
       hint:'First ask what was handed over. Then ask to whom it was handed.',
       explain:'Iris is the subject, handed is the verb, and seal is the direct object. Felix received the seal.',
       note:'The recipient on the slip was Felix.',value:'Felix'},
      {id:'object',title:'The witness note',type:'tag',prompt:'What did Felix carry? Tap the direct object.',
       sentence:['Felix','carried','the','silver','seal','past','the','desk','.'],answer:4,
       hint:'Ask “Felix carried what?” The phrase past the desk tells where.',
       explain:'Seal receives the action of the verb carried. Desk is the object of the preposition past.',
       note:'He carried the silver seal.',value:'Silver seal'},
      {id:'route',title:'The torn route note',type:'pick',prompt:'“The west stairs were closed, ___ Felix took the gallery passage.” Which word shows the result?',
       options:['but','or','so'],answer:2,hint:'The closing caused him to take a different route.',
       explain:'So shows a result. A comma goes before it here because both sides are complete thoughts.',
       note:'The route was the gallery passage.',value:'Gallery passage'}
    ]
  },
  {
    id:'humanities',subject:'Humanities',wing:'Archive',art:'archive',mark:'✧',title:'The Lost Exhibition Ledger',
    brief:'An exhibit ledger was filed under three tags. Rebuild its timeline, trace the courier’s map, and match its book exhibit before the Archive opens.',
    clueTypes:['History tag','Courier state','Book exhibit'],
    suspects:[
      ['Book Vault','1521','Massachusetts','Museum mystery'],
      ['Map Cabinet','1517','Massachusetts','Museum mystery'],
      ['Green Archive','1521','Connecticut','Museum mystery'],
      ['Reading Room','1521','Massachusetts','Renaissance art']
    ],
    solution:0,ending:'The ledger is in the Book Vault, filed with the museum mystery exhibit. Your evidence brought all three tags together.',
    artifact:'Exhibition Ledger',
    clues:[
      {id:'timeline',title:'The cut-up timeline',type:'order',
       prompt:'Place the three events from earliest to latest. The ledger needs the date of the latest event.',
       options:['Columbus reaches the Caribbean','Luther’s Ninety-Five Theses','Diet of Worms'],hint:'Columbus reached the Caribbean first. Luther was asked to recant after publishing his theses.',
       explain:'1492 was Columbus’s voyage, 1517 was the theses, and 1521 was the Diet of Worms.',
       note:'The latest date is 1521.',value:'1521'},
      {id:'courier',title:'The courier’s map',type:'map',prompt:'The courier started in Boston. Which state should you mark on the map?',
       target:'Massachusetts',options:['Connecticut','Massachusetts','New York','Vermont'],
       hint:'Boston is on the Atlantic coast, in a narrow state just south of New Hampshire.',
       explain:'Boston is the capital of Massachusetts. The courier’s state tag belongs with that state.',
       note:'The map identifies Massachusetts.',value:'Massachusetts'},
      {id:'exhibit',title:'The book exhibit',type:'pick',
       prompt:'The exhibit shows two children investigating who made an angel statue. Which exhibit inspired it?',
       options:['Renaissance art workshop','Museum mystery','Night Riders expedition'],answer:1,
       hint:'Think of Claudia and Jamie following clues about the statue.',
       explain:'In From the Mixed-Up Files of Mrs. Basil E. Frankweiler, Claudia and Jamie seek evidence about the statue’s maker.',
       note:'The ledger belongs to the museum mystery exhibit.',value:'Museum mystery'}
    ]
  }
];

const fieldNotes={
  science:[
    ['Why does the Moon shine?',['It reflects sunlight','It makes its own light','City light reaches it'],0,'The Moon reflects sunlight.'],
    ['What causes day and night?',['Earth spinning on its axis','Earth orbiting the Sun','The Moon passing across the sky'],0,'Rotation is the spin that turns parts of Earth toward and away from sunlight.'],
    ['Which shows the correct orbits?',['Sun around Earth, Earth around Moon','Earth around Sun, Moon around Earth','Moon and Sun both around Earth'],1,'Earth revolves around the Sun, and the Moon revolves around Earth.'],
    ['Which correctly orders our cosmic address from smallest to largest?',['Earth → Milky Way → Solar System → Universe','Earth → Solar System → Milky Way → Universe','Earth → Solar System → Universe → Milky Way'],1,'Our solar system is part of the Milky Way, which is one galaxy in the universe.'],
    ['What does a light-year measure?',['Time','Brightness','Distance'],2,'A light-year is the distance light travels in one year.'],
    ['What did Copernicus propose?',['A Sun-centered model','An Earth-centered model','A Moon-centered model'],0,'Heliocentric means Sun-centered. Geocentric means Earth-centered.'],
    ['With very little air resistance, how did Galileo say heavy and light objects fall?',['Heavy objects accelerate faster','Both have the same downward acceleration','Light objects accelerate faster'],1,'Without a meaningful difference from air resistance, objects in the same place fall with the same gravitational acceleration.'],
    ['Why does a ball slow on a tabletop?',['Friction acts against its motion','The table stops gravity','The ball uses up its forward force'],0,'Friction and other resistance act against motion.'],
    ['Which record is an observation?',['The ball must have been pushed harder','The ball landed beyond the mat','The air probably slowed the ball'],1,'A landing place you noticed is an observation. A possible explanation is an inference.'],
    ['What did the thermoscope show?',['An exact numbered temperature','Changes in warmth','A precise time interval'],1,'It showed changes in temperature. Galileo could use a water clock to compare short time intervals.'],
    ['What did craters and mountains challenge?',['The idea that the Moon’s surface was perfectly smooth','The idea that the Moon reflects light','The idea that Jupiter has moons'],0,'Shadows revealed an uneven surface.']
  ],
  grammar:[
    ['“Wow! The careful guard quietly walked through the hall, but she stopped.” What is “Wow”?',['Interjection','Adverb','Noun'],0,'Wow expresses a sudden feeling.'],
    ['In that sentence, what is “careful”?',['Adjective','Adverb','Pronoun'],0,'Careful describes the noun guard.'],
    ['In that sentence, what is “quietly”?',['Adjective','Adverb','Conjunction'],1,'Quietly tells how the guard walked.'],
    ['In that sentence, what is “through”?',['Adjective','Verb','Preposition'],2,'Through begins the phrase through the hall.'],
    ['In that sentence, what is “she”?',['Noun','Pronoun','Conjunction'],1,'She takes the place of a noun phrase, the guard.'],
    ['“Mina sent a map to Theo.” What job does “Theo” have?',['Indirect object','Object of a preposition','Subject'],1,'Theo follows the preposition to here. Compare “Mina sent Theo a map.”'],
    ['Which sentence is edited correctly?',['We searched the hall, but the case was empty.','We searched the hall but, the case was empty.','we searched the hall but the case was empty.'],0,'Capitalize the first word and put the comma before but when it joins two complete thoughts.'],
    ['“The hallway was a tunnel of shadows.” What figure of speech is this?',['Simile','Metaphor','Interjection'],1,'It compares a hallway to a tunnel directly.'],
    ['“The glass glimmered like ice.” Which two things are compared?',['Glass and ice','Light and glass','Light and ice'],0,'Like marks this comparison between glass and ice.'],
    ['What type of sentence is “Bring the ledger here.”?',['Interrogative','Declarative','Imperative'],2,'It gives a command.']
  ],
  humanities:[
    ['What makes Claudia and Jamie’s investigation convincing?',['They gather evidence about the statue','They choose the first explanation they hear','They guess from the statue’s size'],0,'Their search depends on clues and evidence.'],
    ['Which character must show bravery and loyalty in Spy for the Night Riders?',['Karl','Puck','Harriet'],0,'Think of a particular decision Karl makes in the story and explain why it matters.'],
    ['How does Eustace change after Aslan restores him in The Voyage of the Dawn Treader?',['He becomes more humble and helpful','He becomes more proud','He stays exactly the same'],0,'His change shows grace leading to humility and helping others.'],
    ['What must Jill and her friends remember in The Silver Chair?',['Which ship to board','Aslan’s signs','Where the museum closes'],1,'They must hold to the signs even when appearances confuse them.'],
    ['What causes confusion in A Midsummer Night’s Dream?',['Puck uses the potion on the wrong man','Hermia forgets who her father is','Harriet refuses to read a letter'],0,'Puck mistakes Lysander for Demetrius.'],
    ['What lesson fits Emma’s treatment of Harriet?',['Make choices for everyone else','Keep all your thoughts secret','Listen and respect others’ choices'],2,'Emma often assumes she knows what is best for Harriet.'],
    ['What does “recant” mean?',['Hide a letter','Take back a statement or belief','Make a speech louder'],1,'At the Diet of Worms, Luther was asked to take back his teachings.'],
    ['Who painted the Mona Lisa?',['Michelangelo','Leonardo da Vinci','Martin Luther'],1,'Leonardo painted the Mona Lisa. Michelangelo is known for David and the Sistine Chapel ceiling.'],
    ['What does Romans 12 teach about how to use our gifts?',['Use them to serve others','Only use a gift if you have all the gifts','Keep them for yourself'],0,'Romans 12 calls believers to use their different gifts and show sincere love.'],
    ['Someone says Michelangelo made the angel because it looks old. What would Claudia and Jamie need to make a stronger case?',['A vote from the visitors','A record linking Michelangelo to the statue','A guess about when the museum opened'],1,'A record that connects an artist to the statue is stronger evidence than its appearance or a guess.'],
    ['What makes Karl’s courage in Spy for the Night Riders different from simply taking a risk?',null,null,'Name a choice Karl actually makes in the book. Explain what he risked and whom or what he was trying to protect. Courage serves something worth protecting.'],
    ['Eustace looks human again after Aslan helps him. What would best show he has changed on the inside?',['He asks everyone to admire him.','He keeps his best things for himself.','He helps someone even when it costs him.'],2,'His later humility and helpfulness show a deeper change than his appearance alone.'],
    ['How does Eustace in The Silver Chair differ from Eustace before Aslan helps him in The Voyage of the Dawn Treader?',null,null,'Earlier, Eustace puts himself first. Later, he helps Jill and Puddleglum in their search for Rilian. Give a detail from one of the books that shows the difference.'],
    ['Why do Aslan’s signs matter when things look different from what Jill expected?',null,null,'Appearances can mislead. The signs give Jill and her friends something trustworthy to remember and follow when they are confused.'],
    ['Puck thought he was helping, but used the potion on the wrong man. What was the first mistake in that chain?',['He used it on Lysander, thinking he was Demetrius.','He used it on Demetrius, thinking he was Lysander.','He forgot that Hermia was in the forest.'],0,'Puck mistook Lysander for Demetrius. The wrong identification caused the mix-up.'],
    ['How could Emma have helped Harriet without making the decision for her?',null,null,'Emma could listen to what Harriet wants, ask questions, and respect Harriet’s choice. Use a scene you remember to explain what Emma might have done differently.'],
    ['A label says Luther refused to take back his teachings in 1517. How should you correct it?',['1517 was the Diet of Worms.','1521 was the Diet of Worms. The Ninety-Five Theses came in 1517.','1492 was when Luther published the theses.'],1,'In 1517 Luther’s theses challenged church practices. In 1521 he was asked to recant at the Diet of Worms.'],
    ['What is the difference between what Luther did in 1517 and what he was asked to do in 1521?',null,null,'In 1517 he challenged church practices with the Ninety-Five Theses. In 1521 at the Diet of Worms he was asked to take back his teachings. He refused because he believed they agreed with Scripture.'],
    ['A museum label says Columbus reached the mainland of what is now the United States in 1492. Which change makes it accurate?',['Change the date to 1521.','Change the destination to Spain.','Change the destination to the Caribbean in the Americas.'],2,'Columbus crossed the Atlantic and reached the Caribbean in 1492.'],
    ['The labels for David and The Last Supper fell off. Which pair puts them back correctly?',['David — Michelangelo. The Last Supper — Leonardo da Vinci.','David — Leonardo da Vinci. The Last Supper — Michelangelo.','Both were made by Leonardo da Vinci.'],0,'Michelangelo sculpted David. Leonardo da Vinci painted The Last Supper.'],
    ['You are good at explaining instructions, and a friend is struggling. How could you put Romans 12 into practice?',null,null,'Use your gift to serve. You might explain the steps kindly and let your friend try. Scripture calls believers to use their different gifts and show sincere love.'],
    ['Two notes appear in Claudia and Jamie’s file. Which TWO would help them find out who made the angel?',
      ['Visitors say it is their favorite statue.','An old receipt names the sculptor.','A letter from the workshop describes that statue.','The museum entrance is busy.'],[1,2],
      'The receipt and the letter connect the statue to a maker. Popularity and crowds tell us nothing about who made it.',{type:'select',count:2,topic:'Literature'}],
    ['Put the changes in Eustace’s story in order, starting with what happened first.',
      ['He begins selfish and proud.','Aslan removes his dragon skin.','He becomes more humble and helpful.'],[0,1,2],
      'Eustace begins by putting himself first. Aslan restores him, and afterward his behavior changes.',{type:'order',topic:'Literature'}],
    ['Jill hears a persuasive suggestion that conflicts with a sign she was given. What choice best follows the lesson of The Silver Chair?',
      ['Follow the suggestion because it sounds confident.','Remember the sign and check the suggestion against it.','Change the sign to match what she wants.'],1,
      'Jill must hold to what she was told even when appearances are confusing.',{topic:'Literature'}],
    ['Which detail would best support the claim that Karl shows courage and loyalty in Spy for the Night Riders?',
      ['A scene where he risks something to help someone he serves.','A description of the clothes he wears.','A sentence that only tells us where he lives.'],0,
      'Evidence for courage should show what he chose to do and what it cost or risked.',{topic:'Literature'}],
    ['Put the events in A Midsummer Night’s Dream in cause-and-effect order.',
      ['Puck mistakes Lysander for Demetrius.','Puck puts the potion on Lysander.','The mistake causes confusion about whom Lysander loves.'],[0,1,2],
      'Puck’s mistake about the man’s identity comes first. The potion goes on the wrong person, which changes what happens next.',{type:'order',topic:'Literature'}],
    ['Emma wants to help Harriet with a difficult choice. Which TWO actions show what Emma needs to learn?',
      ['Ask Harriet what she wants.','Tell Harriet she is too young to decide.','Respect Harriet’s decision.','Choose for Harriet before hearing her.'],[0,2],
      'Emma can care for Harriet by listening and respecting her choices.',{type:'select',count:2,topic:'Literature'}],
    ['Fill in the museum label. In which year did Luther’s Ninety-Five Theses challenge church practices?',
      null,['1517'],'1517 is the date of the Ninety-Five Theses. The Diet of Worms came later, in 1521.',{type:'typed',numeric:true,topic:'History'}],
    ['At the Diet of Worms, Luther was asked to take back his teachings. Type the word that means “take back a belief or statement.”',
      null,['recant','to recant'],'To recant means to take back a statement or belief.',{type:'typed',topic:'History'}],
    ['Put these events on the timeline, earliest to latest.',
      ['Columbus reaches the Caribbean.','Luther’s Ninety-Five Theses challenge church practices.','Luther is asked to recant at the Diet of Worms.'],[0,1,2],
      'The dates are 1492, 1517, and 1521, in that order.',{type:'order',topic:'History'}],
    ['Which TWO display labels belong in the Michelangelo exhibit?',
      ['David','Mona Lisa','Sistine Chapel ceiling','The Last Supper'],[0,2],
      'Michelangelo sculpted David and painted the Sistine Chapel ceiling. Leonardo da Vinci painted the Mona Lisa and The Last Supper.',{type:'select',count:2,topic:'History'}],
    ['A friend is left out at the museum. Which TWO responses show the humility and sincere love taught in Romans 12?',
      ['Invite the friend to join your group.','Help only if someone promises you a reward.','Listen to what the friend says they need.','Tell the group you deserve credit for helping.'],[0,2],
      'Romans 12 calls believers to love sincerely and honor others. Including someone and listening are concrete ways to do that.',{type:'select',count:2,topic:'Bible'}],
    ['Which sentence correctly writes the first phrase and the rest of the sentence?',
      ['Beneath the museum stairs, Felix found the lantern.','Beneath the museum stairs Felix, found the lantern.','beneath the museum stairs, felix found the lantern.'],0,
      'Capitalize the first word and the name Felix. Put the comma after the opening phrase and the period at the end.',{topic:'Dictation'}]
  ]
};

const scienceRecall=[
  ['What is science?','Learning about the world around us.'],
  ['Who helped us learn about the sky?','Copernicus and Galileo helped us learn more about the stars.'],
  ['What do we do in science?','Test ideas and see what happens.'],
  ['How do we learn about stars?','Look with our eyes and special tools like telescopes.'],
  ['Why is it important to test ideas?','Testing helps us learn new things.'],
  ['How do discoveries show God’s greatness?','We see how wonderfully God made everything.']
];
const dictation={
  assigned:['Through the dark underground kingdom,','the brave travelers searched for the lost prince.','Puddleglum stood firmly against the Witch,','for he remembered the truth.','We must hold fast to what is true,','even when others try to persuade us.'],
  fresh:['Beneath the museum stairs,','the quiet curator opened a blue cabinet.','Felix carried the seal inside,','but he left the lantern by the door.','When the hall grew dark,','we followed the light back to the desk.']
};
