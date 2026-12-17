'use strict';

const humanitiesExamBank = (() => {
  const cards = [];
  function add(id, topic, group, prompt, answer, alternatives, explanation, media = {}) {
    cards.push({ id, topic, group, prompt, options: [answer, ...alternatives], explanation, ...media });
  }
  const literature = (group, rows) => rows.forEach(([id, prompt, answer, alternatives, explanation]) =>
    add(id, 'Literature', group, prompt, answer, alternatives, explanation));
  literature('Mixed-Up Files', [
    ['files-purpose','What are Claudia and Jamie trying to discover about the angel statue?', 'Whether Michelangelo made it', ['Whether it belongs to Harriet','Whether it was carried across the Atlantic'], 'The children look for evidence about the sculptor of the museum’s angel.'],
    ['files-evidence','Someone says Michelangelo made the angel because it looks old. Which clue would best test that claim?', 'An old letter describing this statue and naming its maker', ['A visitor’s opinion that the angel is beautiful','A record of how many visitors saw it today'], 'A record connecting the maker to this particular statue is evidence. Beauty and popularity do not identify an artist.'],
    ['files-theme','Which action best fits the lesson of From the Mixed-Up Files?', 'Keep looking for evidence before deciding what is true', ['Choose the first answer that sounds interesting','Repeat what a stranger says without checking'], 'Claudia and Jamie’s investigation models patience and seeking truth through evidence.']
  ]);
  literature('Night Riders', [
    ['night-luther','In Spy for the Night Riders, why is Martin Luther willing to stand by his teaching?', 'He believes it agrees with Scripture', ['He hopes to win an official title','He wants Karl to decide for him'], 'Luther believes he must stand by the truth of Scripture.'],
    ['night-karl','Which character’s actions should you review for examples of courage and loyalty in Spy for the Night Riders?', 'Karl', ['Puck','Eustace'], 'Karl is the character the class guide asks you to study for courage and loyalty.'],
    ['night-evidence','Which detail from a story would best support a claim that Karl acted bravely?', 'A choice he made to help someone even though he faced a risk', ['The color of his coat','The name of the street he walked down'], 'An example of courage should show what Karl chose and what was at risk.']
  ]);
  literature('Dawn Treader', [
    ['dawn-restores','Who restores Eustace to human form in The Voyage of the Dawn Treader?', 'Aslan', ['Puddleglum','Prince Rilian'], 'Aslan removes Eustace’s dragon skin and restores him.'],
    ['dawn-evidence','What best shows that the change in Eustace goes deeper than his appearance?', 'He becomes more humble and willing to help', ['He looks human and keeps putting himself first','He asks the others to admire him'], 'Aslan’s help changes how Eustace acts, not only how he looks.'],
    ['dawn-order','Which order fits what happens to Eustace?', 'He acts selfishly, Aslan restores him, and he becomes more helpful', ['He helps others, becomes selfish, and then meets Aslan','Aslan restores him, he becomes helpful, and then he first turns into a dragon'], 'The order highlights the change brought about by Aslan’s help.']
  ]);
  literature('Silver Chair', [
    ['chair-search','Whom do Jill, Eustace, and Puddleglum set out to find?', 'Prince Rilian', ['Prince Caspian','Demetrius'], 'The travelers search for the lost Prince Rilian.'],
    ['chair-truth','Something looks convincing but conflicts with one of Aslan’s signs. What choice fits the lesson of The Silver Chair?', 'Check what they see against the sign Aslan gave them', ['Ignore the sign because the new idea feels easier','Change the sign to fit what they want'], 'The signs give them something trustworthy even when appearances are confusing.'],
    ['chair-eustace','Which action would show how Eustace has grown between the two Narnia books?', 'He helps his companions when the search becomes difficult', ['He insists everyone should serve him first','He abandons the group as soon as he is uncomfortable'], 'Later Eustace acts more humbly and helps his companions in their search.']
  ]);
  literature('Midsummer', [
    ['dream-person','Who does Puck mistake for Demetrius?', 'Lysander', ['Hermia','Harriet'], 'Puck puts the love potion on Lysander after mistaking him for Demetrius.'],
    ['dream-chain','Why does Puck’s attempt to help create more confusion?', 'He uses the potion on the wrong person', ['Hermia forgets which person she loves before the potion','He correctly identifies Demetrius and gives him the potion first'], 'Puck’s wrong identification causes the mix-up.'],
    ['dream-conflict','Which situation sets up Hermia’s problem?', 'She loves Lysander, and her father wants her to marry Demetrius', ['She loves Demetrius, and her father wants her to marry Lysander','She has already chosen Demetrius and no one objects'], 'Hermia’s wishes conflict with her father’s choice.']
  ]);
  literature('Emma', [
    ['emma-error','What mistake does Emma make when she tries to help Harriet?', 'She assumes she knows what is best for Harriet', ['She listens carefully and lets Harriet choose','She asks Harriet to teach her about the museum'], 'Emma often assumes she knows what Harriet should do.'],
    ['emma-change','What could Emma do differently to show kindness and humility?', 'Ask Harriet what she wants and respect her decision', ['Choose for Harriet before asking her','Stop listening once Harriet disagrees'], 'Kindness includes listening and respecting another person’s choices.'],
    ['emma-evidence','Which action would best show Emma has learned from her mistakes?', 'She hears Harriet’s reasons even when they differ from her own', ['She offers the same advice more loudly','She tells Harriet to agree so they can remain friends'], 'Listening even when they disagree shows that Emma is learning humility.']
  ]);

  const history = (group, rows) => rows.forEach(([id,prompt,answer,alternatives,explanation]) =>
    add(id,'History',group,prompt,answer,alternatives,explanation));
  history('Timeline', [
    ['hist-1492','Where did Columbus reach land in 1492?', 'The Caribbean in the Americas', ['The mainland of what is now the United States','The coast of India'], 'The guide identifies the Caribbean as the destination reached on the 1492 voyage.'],
    ['hist-1517','What happened in 1517?', 'Luther’s Ninety-Five Theses challenged church practices', ['Luther answered at the Diet of Worms','Columbus reached the Caribbean'], 'The theses are dated 1517. The Diet of Worms came in 1521.'],
    ['hist-1521','What took place in 1521?', 'Luther was asked to recant at the Diet of Worms', ['Columbus reached the Caribbean','Luther first issued the Ninety-Five Theses'], 'The Diet of Worms came four years after the theses.'],
    ['hist-order','Which timeline puts the three events in the right order?', 'Columbus reaches the Caribbean → Ninety-Five Theses → Diet of Worms', ['Ninety-Five Theses → Columbus reaches the Caribbean → Diet of Worms','Diet of Worms → Ninety-Five Theses → Columbus reaches the Caribbean'], 'The dates are 1492, 1517, and 1521, in that order.'],
    ['hist-correction','A label says the Diet of Worms took place in 1517. What is the correct change?', 'Change it to 1521. The theses came in 1517.', ['Change it to 1492. The theses came in 1521.','Keep 1517. Both events were in the same year.'], 'In 1517 Luther issued the theses. In 1521 he was asked to recant.']
  ]);
  history('People and terms', [
    ['hist-recant','At the Diet of Worms, what did Luther have to do if he agreed to recant?', 'Take back his teachings', ['Repeat his teachings word for word','Translate his teachings into a different language'], 'To recant is to take back a statement or belief.'],
    ['hist-worms','Why did Luther refuse to recant in 1521?', 'He believed his teachings agreed with Scripture and could not go against his conscience', ['He thought the officials had asked him to paint a portrait','He believed he had never expressed his views'], 'His refusal was tied to Scripture and conscience.'],
    ['hist-david','Which artist sculpted David?', 'Michelangelo', ['Leonardo da Vinci','Martin Luther'], 'Michelangelo sculpted David and painted the Sistine Chapel ceiling.'],
    ['hist-pair','Which two museum labels have the correct artists?', 'David by Michelangelo and The Last Supper by Leonardo da Vinci', ['David by Leonardo da Vinci and The Last Supper by Michelangelo','Both David and The Last Supper by Michelangelo'], 'Leonardo painted The Last Supper. Michelangelo sculpted David.'],
    ['hist-leonardo','Which pair belongs in an exhibit about Leonardo da Vinci?', 'Mona Lisa and The Last Supper', ['David and the Sistine Chapel ceiling','Mona Lisa and the Sistine Chapel ceiling'], 'Both works in the correct pair are examples of Leonardo’s art in the guide.']
  ]);

  const states=Object.entries(capitalPairs);
  states.forEach(([name, capital],i)=>{
    const nearby=[states[(i+1)%states.length],states[(i+4)%states.length],states[(i+7)%states.length]];
    const line=capital+' is the capital of '+name+'.';
    add('capital-'+i,'Geography','Capitals: state to capital','What is the capital of '+name+'?',capital,nearby.map(x=>x[1]),line);
    add('state-'+i,'Geography','Capitals: capital to state','Which state has '+capital+' as its capital?',name,nearby.map(x=>x[0]),line);
  });
  const mapChoices = [
    ['California',['Texas','Georgia','Virginia']],['Texas',['California','Mississippi','Tennessee']],
    ['Illinois',['Indiana','Ohio','Kentucky']],['Indiana',['Illinois','Ohio','Kentucky']],['Ohio',['Indiana','Pennsylvania','Kentucky']],
    ['Tennessee',['Kentucky','Mississippi','Alabama']],['Virginia',['West Virginia','North Carolina','Kentucky']],
    ['Pennsylvania',['New York','Ohio','Virginia']],['Georgia',['Alabama','South Carolina','Florida']],
    ['North Carolina',['Virginia','South Carolina','Tennessee']],['West Virginia',['Virginia','Ohio','Kentucky']],
    ['Mississippi',['Alabama','Georgia','Tennessee']]
  ];
  studyStates.forEach((state,i)=>{
    const alternatives=mapChoices.find(([name])=>name===state)?.[1] ||
      [1,3,5].map(offset=>studyStates[(i+offset)%studyStates.length]);
    add('map-'+i,'Geography','Map','Which state is highlighted?',state,alternatives,'The highlighted shape is '+state+'.',{mapState:state});
  });

  const bible = [
    ['bible-gifts','Romans 12 teaches that people have different gifts. What should they do with them?', 'Use them to serve others', ['Keep them to themselves','Use them to show they are better than everyone else'], 'Romans 12 calls believers to use their particular gifts in service.'],
    ['bible-humility','You win a game. Which response best shows the humility Romans 12 calls for?', 'Thank the others and recognize something they did well', ['Tell everyone you are the only one who played well','Make sure the other players know they were lucky to be there'], 'Humility includes honoring others and thinking soberly about yourself.'],
    ['bible-love','A child is left out of a group. Which choice best shows sincere love?', 'Invite the child to join and listen to what they need', ['Pretend to be kind only while the teacher is watching','Wait until someone offers you a reward for helping'], 'Romans 12 teaches sincere love and honoring others.'],
    ['bible-mind','In Romans 12:2, how are believers to be transformed?', 'By the renewing of their minds', ['By copying the pattern of this world','By expecting to have every gift'], 'Romans 12:2 connects transformation with the renewing of the mind.']
  ];
  bible.forEach(row=>add(row[0],'Bible and memory work','Romans 12',...row.slice(1)));
  [
    ['mem-remember','According to the assigned recitation from The Silver Chair, when should Jill say the signs to herself?', 'On waking, at bedtime, and if she wakes during the night', ['Only at bedtime after a good day','Only once, before leaving home'], 'The passage tells her to say them repeatedly, including in the middle of the night.'],
    ['mem-appear','What does the assigned recitation tell Jill to do when strange things happen?', 'Keep the signs in mind and follow them', ['Give up the signs when appearances change','Wait until the signs feel easy to follow'], 'The passage stresses holding to the signs even when appearances are confusing.'],
    ['mem-believe','What should Jill trust when appearances and the signs seem to conflict?', 'The signs she was given', ['Whatever looks easiest','What she wishes the signs had said'], 'The assigned passage calls her to remember and believe the signs.']
  ].forEach(row=>add(row[0],'Bible and memory work','Recitation',...row.slice(1)));

  [
    ['dict-hear','Listen to the assigned phrase. Which choice writes it as it appears in the passage?', 'Through the dark underground kingdom,', ['Through the dark under ground kingdom,','Through the dark underground kingdom.'], 'Underground is one word. The opening phrase ends with a comma.',{audio:'assigned-0.mp3'}],
    ['dict-truth','Listen to the assigned phrase. Choose the wording used in the passage.', 'for he remembered the truth.', ['for he remember the truth.','for he remembered the truce.'], 'The phrase ends with the past-tense verb remembered and the word truth.',{audio:'assigned-3.mp3'}],
    ['dict-persuade','Listen to the assigned phrase. Which choice uses the correct word and ending punctuation?', 'even when others try to persuade us.', ['even when others try to perswade us.','even when others try to persuade us,'], 'Persuade is spelled with -suade. The phrase ends the sentence with a period.',{audio:'assigned-5.mp3'}]
  ].forEach(row=>add(row[0],'Dictation and writing','Passage',...row.slice(1)));
  [
    ['dict-capitals','Which sentence writes the names and ending punctuation correctly?', 'Puddleglum stood firmly against the Witch.', ['puddleglum stood firmly against the witch.','Puddleglum stood firmly against the Witch,'], 'Puddleglum and Witch are capitalized in the assigned passage. This standalone statement ends with a period.'],
    ['dict-phrase','Which sentence puts the comma after the opening phrase?', 'Through the dark underground kingdom, the brave travelers searched.', ['Through the dark, underground kingdom the brave travelers searched.','Through the dark underground kingdom the brave travelers, searched.'], 'The whole phrase comes before the comma, followed by the main part of the sentence.'],
    ['dict-paragraph','Which plan gives the strongest evidence for a short paragraph about a book character?', 'Name an action from the book, explain what happened next, and describe what it shows', ['List the character’s name three times','Write only that the character is your favorite'], 'A strong paragraph uses a specific event as evidence and explains what it shows.']
  ].forEach(row=>add(row[0],'Dictation and writing','Writing',...row.slice(1)));
  return cards;
})();
