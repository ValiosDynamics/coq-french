// Course content. words: [french, english, emoji|null, [alt english]]
// sents: [french, english, [alt english], [alt french]]
'use strict';
const UNITS = [
{
  id: 'greet', title: 'Greetings', icon: '👋', color: '#3b6cff',
  tip: `<h3>Hello &amp; goodbye</h3>
<p><b>Bonjour</b> works all day; switch to <b>bonsoir</b> in the evening. <b>Salut</b> is casual (friends, family) and means both "hi" and "bye".</p>
<h3>Polite = vous</h3>
<p><b>S'il vous plaît</b> is the polite "please" (to strangers, or several people). With friends say <b>s'il te plaît</b>.</p>
<h3>Punctuation</h3>
<p>French puts a space before <b>? ! :</b> — <i>Comment ça va ?</i></p>
<h3>Key phrases</h3>`,
  words: [
    ['bonjour', 'hello', '☀️', ['hi', 'good morning', 'good day']],
    ['bonsoir', 'good evening', '🌙', ['evening']],
    ['salut', 'hi', '🙋', ['hello', 'bye']],
    ['au revoir', 'goodbye', '👋', ['bye']],
    ['merci', 'thank you', '🙏', ['thanks']],
    ["s'il vous plaît", 'please', null, []],
    ['oui', 'yes', '👍', []],
    ['non', 'no', '👎', []],
    ['pardon', 'excuse me', null, ['sorry', 'pardon']],
    ['de rien', "you're welcome", null, ['no problem']],
    ["je m'appelle", 'my name is', null, ['i am called']],
    ['madame', 'madam', null, ["ma'am", 'mrs']],
    ['monsieur', 'sir', null, ['mister', 'mr']],
  ],
  sents: [
    ['Bonjour, Marie !', 'Hello, Marie!', ['Hi, Marie!', 'Good morning, Marie!']],
    ['Merci beaucoup !', 'Thank you very much!', ['Thanks a lot!', 'Thank you so much!', 'Thanks very much!', 'Many thanks!']],
    ["Je m'appelle Paul.", 'My name is Paul.', ['I am Paul.', 'I am called Paul.']],
    ['Comment ça va ?', 'How are you?', ['How is it going?', 'How are things?', 'How are you doing?']],
    ['Ça va bien, merci.', 'I am fine, thanks.', ['I am fine, thank you.', 'I am well, thank you.', 'I am well, thanks.', 'Fine, thanks.', 'I am good, thanks.', 'It is going well, thanks.', 'Good, thanks.']],
    ['Au revoir, Paul !', 'Goodbye, Paul!', ['Bye, Paul!']],
    ["Oui, s'il vous plaît.", 'Yes, please.', [], ["Oui, s'il te plaît."]],
    ['Non, merci.', 'No, thank you.', ['No, thanks.']],
    ['Bonsoir, madame.', 'Good evening, madam.', ["Good evening, ma'am."]],
    ['De rien !', "You're welcome!", ['No problem!']],
    ['Pardon, monsieur.', 'Excuse me, sir.', ['Sorry, sir.', 'Pardon me, sir.']],
    ['Salut, Paul ! Ça va ?', 'Hi, Paul! How are you?', ['Hi, Paul! How is it going?', 'Hello, Paul! How are you?']],
  ],
},
{
  id: 'people', title: 'People', icon: '🧑', color: '#ef4135',
  tip: `<h3>Every noun has a gender</h3>
<p>Masculine nouns take <b>le</b> (the) / <b>un</b> (a). Feminine nouns take <b>la</b> / <b>une</b>. Before a vowel or silent h, le/la become <b>l'</b>: <i>l'homme, l'enfant</i>.</p>
<h3>être (to be)</h3>
<p><b>je suis</b> I am · <b>tu es</b> you are · <b>il/elle est</b> he/she is</p>
<h3>C'est vs il est</h3>
<p>To say "he is a boy", French uses <b>c'est</b> + noun: <i>C'est un garçon.</i></p>
<h3>Key phrases</h3>`,
  words: [
    ["l'homme", 'the man', '👨', []],
    ['la femme', 'the woman', '👩', ['the wife']],
    ['le garçon', 'the boy', '👦', []],
    ['la fille', 'the girl', '👧', ['the daughter']],
    ["l'enfant", 'the child', '🧒', ['the kid']],
    ['le bébé', 'the baby', '👶', []],
    ['je suis', 'i am', null, []],
    ['tu es', 'you are', null, []],
    ['il est', 'he is', null, ['it is']],
    ['elle est', 'she is', null, ['it is']],
    ['et', 'and', null, []],
    ['ici', 'here', '📍', []],
    ["c'est", 'it is', null, ['this is', 'that is', 'he is', 'she is']],
  ],
  sents: [
    ['Je suis un homme.', 'I am a man.'],
    ['Tu es une femme.', 'You are a woman.', [], ['Vous êtes une femme.']],
    ["C'est un garçon.", 'It is a boy.', ['He is a boy.', 'That is a boy.', 'This is a boy.']],
    ["C'est une fille.", 'It is a girl.', ['She is a girl.', 'That is a girl.', 'This is a girl.']],
    ["L'enfant et la femme.", 'The child and the woman.', ['The kid and the woman.']],
    ['Je suis un garçon.', 'I am a boy.'],
    ['Tu es un enfant.', 'You are a child.', ['You are a kid.'], ['Vous êtes un enfant.']],
    ["L'homme et le garçon.", 'The man and the boy.'],
    ['Il est ici.', 'He is here.', ['It is here.']],
    ['Elle est ici.', 'She is here.', ['It is here.']],
    ['Bonjour, je suis une fille.', 'Hello, I am a girl.', ['Hi, I am a girl.']],
    ["C'est un bébé.", 'It is a baby.', ['That is a baby.', 'This is a baby.', 'He is a baby.', 'She is a baby.']],
  ],
},
{
  id: 'food', title: 'Food & Drink', icon: '🥖', color: '#ff9600',
  tip: `<h3>Some = du / de la / de l'</h3>
<p>For things you can't count, French uses the partitive: <b>du</b> pain, <b>de la</b> soupe, <b>de l'</b>eau. English often drops it: <i>Je bois de l'eau</i> = I drink water.</p>
<h3>Present tense = two Englishes</h3>
<p><i>Je mange</i> means both "I eat" and "I am eating".</p>
<h3>manger &amp; boire</h3>
<p><b>je mange, tu manges, il/elle mange</b><br><b>je bois, tu bois, il/elle boit</b></p>
<h3>Key phrases</h3>`,
  words: [
    ['le pain', 'the bread', '🍞', []],
    ["l'eau", 'the water', '💧', []],
    ['la pomme', 'the apple', '🍎', []],
    ['le fromage', 'the cheese', '🧀', []],
    ['le café', 'the coffee', '☕', ['the café']],
    ['le lait', 'the milk', '🥛', []],
    ['le vin', 'the wine', '🍷', []],
    ["l'œuf", 'the egg', '🥚', []],
    ['la banane', 'the banana', '🍌', []],
    ['le croissant', 'the croissant', '🥐', []],
    ['je mange', 'i eat', '🍽️', ['i am eating']],
    ['je bois', 'i drink', '🥤', ['i am drinking']],
  ],
  sents: [
    ['Je mange une pomme.', 'I eat an apple.', ['I am eating an apple.']],
    ["Je bois de l'eau.", 'I drink water.', ['I am drinking water.', 'I drink some water.', 'I am drinking some water.']],
    ['Tu manges du pain.', 'You eat bread.', ['You are eating bread.', 'You eat some bread.', 'You are eating some bread.'], ['Vous mangez du pain.']],
    ['Elle boit du café.', 'She drinks coffee.', ['She is drinking coffee.', 'She drinks some coffee.', 'She is drinking some coffee.']],
    ['Le fromage et le vin.', 'The cheese and the wine.', ['Cheese and wine.']],
    ['Il mange un croissant.', 'He eats a croissant.', ['He is eating a croissant.']],
    ["L'enfant boit du lait.", 'The child drinks milk.', ['The kid drinks milk.', 'The child is drinking milk.', 'The child drinks some milk.', 'The kid is drinking milk.']],
    ['Je mange un œuf et une banane.', 'I eat an egg and a banana.', ['I am eating an egg and a banana.']],
    ['La femme mange du fromage.', 'The woman eats cheese.', ['The woman is eating cheese.', 'The woman eats some cheese.']],
    ['Je bois du vin.', 'I drink wine.', ['I am drinking wine.', 'I drink some wine.']],
    ["Le garçon mange du pain et boit de l'eau.", 'The boy eats bread and drinks water.', ['The boy is eating bread and drinking water.']],
  ],
},
{
  id: 'animals', title: 'Animals', icon: '🐱', color: '#2fbf71',
  tip: `<h3>Adjectives agree</h3>
<p>Adjectives match the noun: add <b>-e</b> for feminine, <b>-s</b> for plural. <i>un chat noir</i>, <i>une vache noire</i>. <b>blanc → blanche</b> is irregular.</p>
<h3>Position</h3>
<p>Most adjectives go <b>after</b> the noun (<i>un chien noir</i>), but short common ones like <b>petit, grand, beau</b> go before (<i>un petit lapin</i>).</p>
<h3>avoir (to have)</h3>
<p><b>j'ai</b> I have · <b>tu as</b> you have · <b>il/elle a</b> he/she has</p>
<h3>Key phrases</h3>`,
  words: [
    ['le chat', 'the cat', '🐱', []],
    ['le chien', 'the dog', '🐶', []],
    ["l'oiseau", 'the bird', '🐦', []],
    ['le cheval', 'the horse', '🐴', []],
    ['le poisson', 'the fish', '🐟', []],
    ['la vache', 'the cow', '🐄', []],
    ['le lapin', 'the rabbit', '🐰', ['the bunny']],
    ['la souris', 'the mouse', '🐭', []],
    ['petit', 'small', '🤏', ['little']],
    ['grand', 'big', null, ['tall', 'large']],
    ['noir', 'black', '⚫', []],
    ['blanc', 'white', '⚪', []],
    ["j'ai", 'i have', null, []],
  ],
  sents: [
    ['Le chat est noir.', 'The cat is black.'],
    ['Le chien est grand.', 'The dog is big.', ['The dog is large.', 'The dog is tall.']],
    ["J'ai un petit lapin.", 'I have a small rabbit.', ['I have a little rabbit.', 'I have a small bunny.', 'I have a little bunny.']],
    ['La vache est blanche.', 'The cow is white.'],
    ["L'oiseau mange.", 'The bird eats.', ['The bird is eating.']],
    ["Le cheval boit de l'eau.", 'The horse drinks water.', ['The horse is drinking water.', 'The horse drinks some water.']],
    ['Le chat mange le poisson.', 'The cat eats the fish.', ['The cat is eating the fish.']],
    ['Tu as un chien ?', 'Do you have a dog?', ['You have a dog?', 'Have you got a dog?'], ['Vous avez un chien ?', 'As-tu un chien ?']],
    ['La souris est petite.', 'The mouse is small.', ['The mouse is little.']],
    ["J'ai un chat blanc.", 'I have a white cat.'],
    ['Le petit oiseau est noir.', 'The little bird is black.', ['The small bird is black.']],
  ],
},
{
  id: 'family', title: 'Family', icon: '👪', color: '#a560e8',
  tip: `<h3>My = mon / ma / mes</h3>
<p><b>mon</b> + masculine (<i>mon père</i>), <b>ma</b> + feminine (<i>ma mère</i>), <b>mes</b> + plural (<i>mes parents</i>). Before a vowel use mon even for feminine: <i>mon amie</i>.</p>
<h3>Your = ton / ta / tes</h3>
<h3>They are = ils/elles sont</h3>
<p><i>Mes parents sont ici.</i> — My parents are here.</p>
<h3>Key phrases</h3>`,
  words: [
    ['la mère', 'the mother', '👩‍🍼', ['the mom', 'the mum']],
    ['le père', 'the father', '🧔', ['the dad']],
    ['le frère', 'the brother', '👦🏻', []],
    ['la sœur', 'the sister', '👧🏻', []],
    ['le fils', 'the son', null, []],
    ['les parents', 'the parents', '👫', []],
    ['le grand-père', 'the grandfather', '👴', ['the grandpa']],
    ['la grand-mère', 'the grandmother', '👵', ['the grandma']],
    ['la famille', 'the family', '👪', []],
    ['mon', 'my', null, []],
    ['ma', 'my', null, []],
    ['mes', 'my', null, []],
    ['voici', 'here is', '👉', ['this is', 'here are']],
  ],
  sents: [
    ['Ma mère et mon père.', 'My mother and my father.', ['My mom and my dad.', 'My mother and father.', 'My mom and dad.', 'My mum and my dad.', 'My mum and dad.']],
    ["J'ai un frère et une sœur.", 'I have a brother and a sister.'],
    ['Mon grand-père boit du café.', 'My grandfather drinks coffee.', ['My grandpa drinks coffee.', 'My grandfather is drinking coffee.', 'My grandpa is drinking coffee.']],
    ['Ma grand-mère est petite.', 'My grandmother is short.', ['My grandmother is small.', 'My grandma is short.', 'My grandma is small.']],
    ['Mes parents sont ici.', 'My parents are here.'],
    ['Voici ma famille.', 'Here is my family.', ['This is my family.']],
    ['Mon fils a un chien.', 'My son has a dog.'],
    ["Ta sœur s'appelle Marie ?", 'Is your sister called Marie?', ["Is your sister's name Marie?", "Your sister's name is Marie?", 'Your sister is called Marie?']],
    ['Voici mon frère, Paul.', 'Here is my brother, Paul.', ['This is my brother, Paul.']],
    ['Ma sœur est une enfant.', 'My sister is a child.', ['My sister is a kid.']],
    ['Mes parents mangent du pain.', 'My parents eat bread.', ['My parents are eating bread.', 'My parents eat some bread.']],
  ],
},
{
  id: 'numbers', title: 'Numbers & Age', icon: '🔢', color: '#00b5c9',
  tip: `<h3>1 – 10</h3>
<p>un, deux, trois, quatre, cinq, six, sept, huit, neuf, dix</p>
<h3>Age uses avoir</h3>
<p>French says "I <b>have</b> X years": <i>J'ai dix ans</i> = I am ten years old.</p>
<h3>How many? = combien de</h3>
<p><i>Combien de frères as-tu ?</i></p>
<h3>Key phrases</h3>`,
  words: [
    ['un', 'one', '1️⃣', ['a']],
    ['deux', 'two', '2️⃣', []],
    ['trois', 'three', '3️⃣', []],
    ['quatre', 'four', '4️⃣', []],
    ['cinq', 'five', '5️⃣', []],
    ['six', 'six', '6️⃣', []],
    ['sept', 'seven', '7️⃣', []],
    ['huit', 'eight', '8️⃣', []],
    ['neuf', 'nine', '9️⃣', ['new']],
    ['dix', 'ten', '🔟', []],
    ['combien', 'how many', null, ['how much']],
    ['les ans', 'the years', null, []],
  ],
  sents: [
    ["J'ai deux chats.", 'I have two cats.'],
    ['Il a dix ans.', 'He is ten years old.', ['He is ten.']],
    ["J'ai cinq ans.", 'I am five years old.', ['I am five.']],
    ["Trois pommes, s'il vous plaît.", 'Three apples, please.'],
    ['Combien de frères as-tu ?', 'How many brothers do you have?', ['How many brothers have you got?'], ['Tu as combien de frères ?', 'Combien de frères avez-vous ?']],
    ['Ma sœur a huit ans.', 'My sister is eight years old.', ['My sister is eight.']],
    ['Quatre et quatre font huit.', 'Four and four make eight.', ['Four plus four is eight.', 'Four and four is eight.', 'Four plus four equals eight.', 'Four and four are eight.', 'Four plus four makes eight.']],
    ['Nous avons six œufs.', 'We have six eggs.'],
    ['Sept, huit, neuf, dix !', 'Seven, eight, nine, ten!'],
    ['Combien de chiens ?', 'How many dogs?'],
    ["J'ai neuf poissons.", 'I have nine fish.', ['I have nine fishes.']],
  ],
},
{
  id: 'clothes', title: 'Colors & Clothes', icon: '👕', color: '#ff4b8b',
  tip: `<h3>Colors come after the noun</h3>
<p><i>une robe rouge</i>, <i>un chapeau noir</i>.</p>
<h3>And agree</h3>
<p><b>vert → verte</b>, <b>bleu → bleue</b>, plural adds <b>-s</b>: <i>des chaussures jaunes</i>. Colors ending in -e (rouge, jaune) don't change for feminine.</p>
<h3>porter = to wear</h3>
<p><b>je porte, tu portes, il/elle porte</b></p>
<h3>Key phrases</h3>`,
  words: [
    ['rouge', 'red', '🔴', []],
    ['bleu', 'blue', '🔵', []],
    ['vert', 'green', '🟢', []],
    ['jaune', 'yellow', '🟡', []],
    ['la chemise', 'the shirt', '👔', []],
    ['le pantalon', 'the pants', '👖', ['the trousers']],
    ['la robe', 'the dress', '👗', []],
    ['les chaussures', 'the shoes', '👟', []],
    ['le chapeau', 'the hat', '🎩', []],
    ['le manteau', 'the coat', '🧥', []],
    ['je porte', 'i wear', null, ['i am wearing']],
    ["j'aime", 'i like', '😍', ['i love']],
  ],
  sents: [
    ['Je porte une robe rouge.', 'I am wearing a red dress.', ['I wear a red dress.']],
    ['Il porte un chapeau noir.', 'He is wearing a black hat.', ['He wears a black hat.']],
    ['La chemise est bleue.', 'The shirt is blue.'],
    ['Mon pantalon est vert.', 'My pants are green.', ['My trousers are green.']],
    ['Elle porte des chaussures jaunes.', 'She is wearing yellow shoes.', ['She wears yellow shoes.']],
    ['Tu portes un manteau ?', 'Are you wearing a coat?', ['Do you wear a coat?', 'You are wearing a coat?'], ['Vous portez un manteau ?']],
    ['Le chapeau blanc est grand.', 'The white hat is big.', ['The white hat is large.']],
    ["J'aime la robe verte.", 'I like the green dress.', ['I love the green dress.']],
    ['Mon père porte une chemise blanche.', 'My father is wearing a white shirt.', ['My father wears a white shirt.', 'My dad is wearing a white shirt.', 'My dad wears a white shirt.']],
    ["J'aime le bleu.", 'I like blue.', ['I love blue.', 'I like the blue.']],
  ],
},
{
  id: 'home', title: 'At Home', icon: '🏠', color: '#8d6e63',
  tip: `<h3>Where things are</h3>
<p><b>dans</b> in · <b>sur</b> on · <b>sous</b> under</p>
<h3>There is / there are = il y a</h3>
<p><i>Il y a une chaise dans la chambre.</i> Same form for singular and plural.</p>
<h3>Where is…? = Où est… ?</h3>
<h3>Key phrases</h3>`,
  words: [
    ['la maison', 'the house', '🏠', ['the home']],
    ['la chambre', 'the bedroom', null, ['the room']],
    ['la cuisine', 'the kitchen', '🍳', ['the cooking']],
    ['la table', 'the table', null, []],
    ['la chaise', 'the chair', '🪑', []],
    ['le lit', 'the bed', '🛏️', []],
    ['la porte', 'the door', '🚪', []],
    ['la fenêtre', 'the window', '🪟', []],
    ['le jardin', 'the garden', '🌳', ['the yard']],
    ['dans', 'in', null, ['inside']],
    ['sur', 'on', null, []],
    ['sous', 'under', null, []],
    ['il y a', 'there is', null, ['there are']],
  ],
  sents: [
    ['Le chat est sur la table.', 'The cat is on the table.'],
    ['Le chien est sous le lit.', 'The dog is under the bed.'],
    ['Ma mère est dans la cuisine.', 'My mother is in the kitchen.', ['My mom is in the kitchen.', 'My mum is in the kitchen.']],
    ['La maison a une grande porte.', 'The house has a big door.', ['The house has a large door.']],
    ["J'ouvre la fenêtre.", 'I open the window.', ['I am opening the window.']],
    ['Il y a une chaise dans la chambre.', 'There is a chair in the bedroom.', ['There is a chair in the room.']],
    ['Les enfants sont dans le jardin.', 'The children are in the garden.', ['The kids are in the garden.', 'The children are in the yard.', 'The kids are in the yard.']],
    ['Où est mon lit ?', 'Where is my bed?'],
    ['Il y a un chat sous la chaise.', 'There is a cat under the chair.'],
    ['La maison est petite.', 'The house is small.', ['The house is little.']],
    ['Le pain est sur la table de la cuisine.', 'The bread is on the kitchen table.'],
  ],
},
{
  id: 'time', title: 'Days & Time', icon: '📅', color: '#1fa0a0',
  tip: `<h3>Days aren't capitalized</h3>
<p>lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche</p>
<h3>Le + day = every</h3>
<p><i>le vendredi</i> = on Fridays · <i>vendredi</i> = this Friday</p>
<h3>Telling time</h3>
<p><i>Quelle heure est-il ?</i> — <i>Il est huit heures.</i></p>
<h3>Key phrases</h3>`,
  words: [
    ['lundi', 'monday', null, []],
    ['mardi', 'tuesday', null, []],
    ['mercredi', 'wednesday', null, []],
    ['jeudi', 'thursday', null, []],
    ['vendredi', 'friday', null, []],
    ['samedi', 'saturday', null, []],
    ['dimanche', 'sunday', null, []],
    ["aujourd'hui", 'today', '📆', []],
    ['demain', 'tomorrow', '⏭️', []],
    ['hier', 'yesterday', '⏮️', []],
    ['le matin', 'the morning', '🌅', []],
    ['le soir', 'the evening', '🌆', ['the night']],
    ["l'heure", 'the hour', '⏰', ['the time']],
    ['la semaine', 'the week', null, []],
  ],
  sents: [
    ["Aujourd'hui, c'est lundi.", 'Today is Monday.', ['Today it is Monday.', 'It is Monday today.']],
    ["Demain, c'est samedi.", 'Tomorrow is Saturday.', ['It is Saturday tomorrow.']],
    ["Hier, c'était dimanche.", 'Yesterday was Sunday.', ['It was Sunday yesterday.']],
    ['Je travaille le matin.', 'I work in the morning.', ['I work mornings.', 'I work in the mornings.', 'I am working in the morning.']],
    ['À demain !', 'See you tomorrow!', ['Until tomorrow!']],
    ['Le vendredi soir, je mange du fromage.', 'On Friday evenings, I eat cheese.', ['On Friday evening, I eat cheese.', 'Friday evenings, I eat cheese.', 'On Friday nights, I eat cheese.', 'On Friday night, I eat cheese.']],
    ['Quelle heure est-il ?', 'What time is it?'],
    ['Il est huit heures.', 'It is eight o\'clock.', ['It is eight.']],
    ['Une semaine a sept jours.', 'A week has seven days.'],
    ['Mardi, je bois du café.', 'On Tuesday, I drink coffee.', ['Tuesday, I drink coffee.', 'On Tuesday, I am drinking coffee.']],
    ['Le soir, je suis à la maison.', 'In the evening, I am at home.', ['In the evening, I am home.', 'At night, I am at home.', 'I am at home in the evening.']],
  ],
},
{
  id: 'travel', title: 'Travel & the City', icon: '🚆', color: '#3b6cff',
  tip: `<h3>Directions</h3>
<p><b>à gauche</b> left · <b>à droite</b> right · <b>tout droit</b> straight ahead</p>
<h3>Commands with vous</h3>
<p><i>Allez !</i> Go! · <i>Tournez !</i> Turn! — drop the <i>vous</i> to give an instruction.</p>
<h3>aller (to go)</h3>
<p><b>je vais, tu vas, il/elle va</b> · by train/plane = <b>en</b> train / <b>en</b> avion</p>
<h3>Key phrases</h3>`,
  words: [
    ['la gare', 'the train station', '🚉', ['the station']],
    ['le train', 'the train', '🚆', []],
    ["l'hôtel", 'the hotel', '🏨', []],
    ['la rue', 'the street', '🛣️', ['the road']],
    ['le billet', 'the ticket', '🎫', []],
    ['où', 'where', '❓', []],
    ['à gauche', 'to the left', '⬅️', ['left', 'on the left']],
    ['à droite', 'to the right', '➡️', ['right', 'on the right']],
    ['tout droit', 'straight ahead', '⬆️', ['straight']],
    ['la voiture', 'the car', '🚗', []],
    ["l'avion", 'the plane', '✈️', ['the airplane']],
    ['la ville', 'the city', '🏙️', ['the town']],
  ],
  sents: [
    ['Où est la gare ?', 'Where is the train station?', ['Where is the station?']],
    ["L'hôtel est à gauche.", 'The hotel is on the left.', ['The hotel is to the left.']],
    ['Allez tout droit.', 'Go straight ahead.', ['Go straight on.', 'Go straight.']],
    ['Tournez à droite.', 'Turn right.', ['Turn to the right.'], ['Tourne à droite.']],
    ["Un billet de train, s'il vous plaît.", 'A train ticket, please.', ['One train ticket, please.']],
    ['Je vais à Paris en avion.', 'I am going to Paris by plane.', ['I go to Paris by plane.', 'I am flying to Paris.']],
    ['La voiture est dans la rue.', 'The car is in the street.', ['The car is on the street.', 'The car is in the road.']],
    ["J'aime cette ville.", 'I like this city.', ['I love this city.', 'I like this town.', 'I love this town.']],
    ['Le train est à huit heures.', 'The train is at eight o\'clock.', ['The train is at eight.']],
    ["Où est l'hôtel ?", 'Where is the hotel?'],
  ],
},
{
  id: 'cafe', title: 'Café & Restaurant', icon: '🍽️', color: '#ff9600',
  tip: `<h3>Ordering politely</h3>
<p><b>Je voudrais…</b> (I would like…) is softer than <i>je veux</i> (I want).</p>
<h3>The menu</h3>
<p><b>la carte</b> is the menu; <i>le menu</i> usually means a set meal deal.</p>
<h3>The bill</h3>
<p><i>L'addition, s'il vous plaît !</i></p>
<h3>Key phrases</h3>`,
  words: [
    ['je voudrais', 'i would like', '🙋‍♂️', []],
    ["l'addition", 'the bill', '🧾', ['the check']],
    ['la carte', 'the menu', '📜', ['the card', 'the map']],
    ['le poulet', 'the chicken', '🍗', []],
    ['la soupe', 'the soup', '🍲', []],
    ['le dessert', 'the dessert', '🍰', []],
    ['délicieux', 'delicious', '😋', ['tasty']],
    ['la salade', 'the salad', '🥗', []],
    ['le thé', 'the tea', '🍵', []],
    ['chaud', 'hot', '🔥', ['warm']],
    ['froid', 'cold', '🧊', []],
    ['le serveur', 'the waiter', '🤵', ['the server']],
    ['avec', 'with', null, []],
  ],
  sents: [
    ["Je voudrais un café, s'il vous plaît.", 'I would like a coffee, please.'],
    ["L'addition, s'il vous plaît.", 'The bill, please.', ['The check, please.']],
    ['La soupe est délicieuse.', 'The soup is delicious.', ['The soup is tasty.']],
    ["Une table pour deux, s'il vous plaît.", 'A table for two, please.'],
    ['Je voudrais le poulet avec une salade.', 'I would like the chicken with a salad.'],
    ['Le thé est trop chaud.', 'The tea is too hot.'],
    ['Vous avez la carte ?', 'Do you have the menu?', ['You have the menu?', 'Have you got the menu?'], ['Tu as la carte ?', 'Avez-vous la carte ?']],
    ["L'eau est froide.", 'The water is cold.'],
    ['Qu\'est-ce que vous voulez comme dessert ?', 'What would you like for dessert?', ['What do you want for dessert?']],
    ['Le serveur est très gentil.', 'The waiter is very nice.', ['The waiter is very kind.', 'The server is very nice.']],
    ['Je voudrais du thé avec du lait.', 'I would like tea with milk.', ['I would like some tea with milk.', 'I would like tea with some milk.']],
  ],
},
{
  id: 'verbs', title: 'Activities', icon: '⚽', color: '#2fbf71',
  tip: `<h3>Regular -er verbs</h3>
<p>Drop -er and add: <b>je -e, tu -es, il -e, nous -ons, vous -ez, ils -ent</b>.<br><i>parler → je parle, nous parlons, vous parlez</i></p>
<h3>aimer + infinitive</h3>
<p><i>J'aime nager</i> = I like swimming / I like to swim.</p>
<h3>on = we (casual)</h3>
<p><i>On va au cinéma ?</i> — Shall we go to the movies?</p>
<h3>Key phrases</h3>`,
  words: [
    ['parler', 'to speak', '🗣️', ['to talk']],
    ['aimer', 'to like', '❤️', ['to love']],
    ['aller', 'to go', '🚶', []],
    ['regarder', 'to watch', '📺', ['to look at']],
    ['écouter', 'to listen', '🎧', ['to listen to']],
    ['lire', 'to read', '📖', []],
    ['jouer', 'to play', '🎮', []],
    ['travailler', 'to work', '💼', []],
    ['nager', 'to swim', '🏊', []],
    ['chanter', 'to sing', '🎤', []],
    ['la musique', 'the music', '🎵', []],
    ['le livre', 'the book', '📚', []],
    ['le film', 'the movie', '🎬', ['the film']],
  ],
  sents: [
    ['Je parle français.', 'I speak French.', ['I am speaking French.']],
    ['Tu aimes la musique ?', 'Do you like music?', ['You like music?', 'Do you love music?'], ['Vous aimez la musique ?', 'Est-ce que tu aimes la musique ?', 'Aimes-tu la musique ?']],
    ['Nous regardons un film.', 'We are watching a movie.', ['We watch a movie.', 'We are watching a film.', 'We watch a film.'], ['On regarde un film.']],
    ['Elle écoute la radio.', 'She is listening to the radio.', ['She listens to the radio.']],
    ['Il lit un livre.', 'He is reading a book.', ['He reads a book.']],
    ['Les enfants jouent au football.', 'The children are playing soccer.', ['The kids are playing soccer.', 'The children play soccer.', 'The children are playing football.', 'The children play football.', 'The kids play soccer.', 'The kids play football.', 'The kids are playing football.']],
    ["J'aime nager.", 'I like to swim.', ['I like swimming.', 'I love to swim.', 'I love swimming.']],
    ["Vous travaillez aujourd'hui ?", 'Are you working today?', ['Do you work today?', 'You are working today?'], ["Tu travailles aujourd'hui ?"]],
    ['On va au cinéma ?', 'Shall we go to the movies?', ['Are we going to the movies?', 'Shall we go to the cinema?', 'Should we go to the cinema?', 'Should we go to the movies?', 'Are we going to the cinema?']],
    ['Ma sœur aime chanter.', 'My sister likes to sing.', ['My sister likes singing.', 'My sister loves to sing.', 'My sister loves singing.']],
    ['Je parle avec mon frère.', 'I am talking with my brother.', ['I talk with my brother.', 'I am speaking with my brother.', 'I speak with my brother.', 'I am talking to my brother.', 'I talk to my brother.']],
  ],
},
{
  id: 'weather', title: 'Weather & Seasons', icon: '☀️', color: '#ffb100',
  tip: `<h3>Weather uses faire</h3>
<p><i>Il fait chaud</i> (it's hot), <i>il fait froid</i> (it's cold), <i>il fait beau</i> (it's nice out).</p>
<h3>Rain &amp; snow are verbs</h3>
<p><i>Il pleut</i> (it's raining), <i>il neige</i> (it's snowing).</p>
<h3>Seasons</h3>
<p><b>en</b> été, <b>en</b> automne, <b>en</b> hiver — but <b>au</b> printemps.</p>
<h3>Key phrases</h3>`,
  words: [
    ['il fait chaud', 'it is hot', '🥵', ['it is warm']],
    ['il fait froid', 'it is cold', '🥶', []],
    ['il pleut', 'it is raining', '🌧️', ['it rains']],
    ['il neige', 'it is snowing', '❄️', ['it snows']],
    ['le soleil', 'the sun', '☀️', []],
    ['le vent', 'the wind', '💨', []],
    ["l'été", 'the summer', '🏖️', []],
    ["l'hiver", 'the winter', '⛄', []],
    ['le printemps', 'the spring', '🌷', []],
    ["l'automne", 'the autumn', '🍂', ['the fall']],
    ['beau', 'beautiful', null, ['nice', 'handsome']],
    ['le temps', 'the weather', '🌦️', ['the time']],
  ],
  sents: [
    ["Il fait beau aujourd'hui.", 'The weather is nice today.', ['It is nice today.', 'It is nice out today.', 'It is beautiful today.', 'The weather is beautiful today.', 'It is nice weather today.']],
    ['En hiver, il neige.', 'In winter, it snows.', ['It snows in winter.', 'In the winter, it snows.', 'In winter it snows.']],
    ['Il pleut à Paris.', 'It is raining in Paris.', ['It rains in Paris.']],
    ["J'aime l'été.", 'I like summer.', ['I love summer.', 'I like the summer.', 'I love the summer.']],
    ['Il fait froid ce matin.', 'It is cold this morning.'],
    ['Quel temps fait-il ?', 'What is the weather like?', ['How is the weather?']],
    ['Le soleil est chaud.', 'The sun is hot.', ['The sun is warm.']],
    ['Au printemps, il y a des fleurs.', 'In spring, there are flowers.', ['There are flowers in spring.', 'In the spring, there are flowers.']],
    ["En automne, il y a du vent.", 'In autumn, it is windy.', ['In the fall, it is windy.', 'In fall, it is windy.', 'In the autumn, it is windy.', 'It is windy in autumn.', 'It is windy in the fall.']],
    ['Il fait chaud en été.', 'It is hot in summer.', ['It is hot in the summer.', 'It is warm in summer.', 'It is warm in the summer.']],
  ],
},
{
  id: 'feelings', title: 'Feelings', icon: '😊', color: '#ff4b8b',
  tip: `<h3>Hunger &amp; thirst use avoir</h3>
<p><i>J'ai faim</i> (I'm hungry — literally "I have hunger"), <i>j'ai soif</i> (I'm thirsty).</p>
<h3>Feelings agree too</h3>
<p><i>Il est content / Elle est contente</i> · <i>fatigué / fatiguée</i></p>
<h3>Because = parce que</h3>
<p>Becomes <b>parce qu'</b> before a vowel: <i>parce qu'il a un chien</i>.</p>
<h3>Key phrases</h3>`,
  words: [
    ['content', 'happy', '😊', ['glad', 'pleased']],
    ['triste', 'sad', '😢', []],
    ['fatigué', 'tired', '😴', []],
    ['malade', 'sick', '🤒', ['ill']],
    ["j'ai faim", 'i am hungry', '🍔', []],
    ["j'ai soif", 'i am thirsty', '🥤', []],
    ['en colère', 'angry', '😠', ['mad']],
    ['très', 'very', null, []],
    ['un peu', 'a little', null, ['a bit']],
    ['aussi', 'also', null, ['too']],
    ['mais', 'but', null, []],
    ['parce que', 'because', null, []],
  ],
  sents: [
    ['Je suis très fatigué.', 'I am very tired.', [], ['Je suis très fatiguée.']],
    ['Elle est un peu triste.', 'She is a little sad.', ['She is a bit sad.', 'She is slightly sad.']],
    ["J'ai faim et j'ai soif.", 'I am hungry and I am thirsty.', ['I am hungry and thirsty.']],
    ['Tu es malade ?', 'Are you sick?', ['Are you ill?', 'You are sick?', 'You are ill?'], ['Vous êtes malade ?', 'Es-tu malade ?']],
    ["Il est content parce qu'il a un chien.", 'He is happy because he has a dog.', ['He is glad because he has a dog.']],
    ['Je suis content, mais fatigué.', 'I am happy, but tired.', ['I am happy but tired.'], ['Je suis contente, mais fatiguée.']],
    ['Mon père est en colère.', 'My father is angry.', ['My dad is angry.', 'My father is mad.', 'My dad is mad.']],
    ['Moi aussi !', 'Me too!', ['Me also!']],
    ["Je suis triste parce qu'il pleut.", 'I am sad because it is raining.', ['I am sad because it rains.']],
    ['Les enfants sont très contents.', 'The children are very happy.', ['The kids are very happy.']],
  ],
},
{
  id: 'past', title: 'The Past', icon: '⏪', color: '#a560e8',
  tip: `<h3>Passé composé</h3>
<p>Most verbs: <b>avoir</b> + past participle. <i>J'ai mangé</i> = I ate / I have eaten.<br>-er verbs → <b>-é</b> (mangé, parlé). Irregulars: <b>bu</b> (boire), <b>vu</b> (voir), <b>fait</b> (faire), <b>fini</b> (finir).</p>
<h3>Movement verbs use être</h3>
<p><i>Je suis allé</i> (I went), <i>je suis arrivé</i> (I arrived). The participle agrees: <i>elle est allée</i>.</p>
<h3>Key phrases</h3>`,
  words: [
    ["j'ai mangé", 'i ate', '🍕', ['i have eaten']],
    ["j'ai bu", 'i drank', '🍹', ['i have drunk']],
    ["j'ai vu", 'i saw', '👀', ['i have seen']],
    ["j'ai fait", 'i did', null, ['i made', 'i have done', 'i have made']],
    ["j'ai parlé", 'i spoke', '💬', ['i talked', 'i have spoken']],
    ['je suis allé', 'i went', '🚶‍♂️', ['i have gone', 'i have been']],
    ['je suis arrivé', 'i arrived', '🛬', ['i have arrived']],
    ["j'ai acheté", 'i bought', '🛍️', ['i have bought']],
    ["j'ai fini", 'i finished', '🏁', ['i have finished']],
    ['hier soir', 'last night', '🌃', ['yesterday evening']],
    ['déjà', 'already', null, ['yet']],
    ['dernier', 'last', null, []],
  ],
  sents: [
    ["Hier, j'ai mangé une pizza.", 'Yesterday, I ate a pizza.', ['Yesterday I ate pizza.', 'I ate a pizza yesterday.', 'I ate pizza yesterday.', 'Yesterday, I ate pizza.']],
    ["J'ai vu un film hier soir.", 'I saw a movie last night.', ['I saw a film last night.', 'I watched a movie last night.', 'I watched a film last night.']],
    ['Elle est allée à Paris.', 'She went to Paris.', ['She has gone to Paris.', 'She has been to Paris.']],
    ['Nous avons fini le travail.', 'We finished the work.', ['We have finished the work.', 'We finished the job.', 'We have finished the job.']],
    ['Tu as déjà mangé ?', 'Have you already eaten?', ['Did you already eat?', 'Have you eaten already?', 'Have you eaten yet?', 'Did you eat already?'], ['Vous avez déjà mangé ?', 'As-tu déjà mangé ?']],
    ["J'ai acheté du pain.", 'I bought bread.', ['I bought some bread.', 'I have bought bread.', 'I have bought some bread.']],
    ['Il est arrivé la semaine dernière.', 'He arrived last week.'],
    ["J'ai parlé avec ma mère.", 'I spoke with my mother.', ['I talked with my mother.', 'I talked to my mother.', 'I spoke to my mother.', 'I talked to my mom.', 'I spoke with my mom.', 'I talked with my mom.', 'I spoke to my mom.']],
    ["J'ai bu un café ce matin.", 'I drank a coffee this morning.', ['I had a coffee this morning.', 'I drank coffee this morning.']],
    ['Je suis allé à la gare.', 'I went to the train station.', ['I went to the station.', 'I have gone to the station.'], ['Je suis allée à la gare.']],
  ],
},
];

const STORIES = [
  {
    id: 'cafe', title: 'Un café, s\'il vous plaît', emoji: '☕', req: 2,
    cast: { N: ['📖', 'Narrator', 1.0], L: ['👩', 'Léa', 1.25], S: ['🤵', 'Serveur', 0.8] },
    lines: [
      ['N', 'Léa entre dans un café.', 'Léa walks into a café.'],
      ['S', 'Bonjour, madame !', 'Hello, madam!'],
      ['L', "Bonjour ! Un café, s'il vous plaît.", 'Hello! A coffee, please.'],
      ['S', 'Un café… et un croissant ?', 'A coffee… and a croissant?'],
      { q: 'What does Léa order?', o: ['A coffee', 'A croissant', 'A glass of milk'], a: 0 },
      ['L', 'Non, merci. Je mange une pomme.', "No, thanks. I'm eating an apple."],
      { q: "Why doesn't Léa want a croissant?", o: ["She's eating an apple", "She doesn't like bread", 'She has no money'], a: 0 },
      ['S', 'Voici votre café.', 'Here is your coffee.'],
      ['L', 'Merci beaucoup !', 'Thank you very much!'],
      ['S', 'De rien. Bonne journée !', "You're welcome. Have a nice day!"],
      { q: "How does the waiter answer 'Merci beaucoup'?", o: ['De rien', 'Au revoir', 'Bonsoir'], a: 0 },
    ],
  },
  {
    id: 'chien', title: 'Le nouveau chien', emoji: '🐶', req: 4,
    cast: { N: ['📖', 'Narrator', 1.0], H: ['👦', 'Hugo', 1.4], M: ['👩', 'Maman', 1.1] },
    lines: [
      ['N', 'Hugo et sa mère sont dans le jardin.', 'Hugo and his mother are in the garden.'],
      ['H', 'Maman, regarde ! Un petit chien !', 'Mom, look! A little dog!'],
      ['M', 'Oh, il est noir et blanc.', "Oh, he's black and white."],
      { q: 'What color is the dog?', o: ['Black and white', 'Brown', 'All black'], a: 0 },
      ['H', "Il boit de l'eau. Il est à qui ?", "He's drinking water. Whose is he?"],
      ['M', "Je ne sais pas. Il n'a pas de famille.", "I don't know. He has no family."],
      ['H', 'Maintenant, ma famille est sa famille !', 'Now my family is his family!'],
      ['M', "D'accord… Comment il s'appelle ?", "Okay… What's his name?"],
      ['H', "Il s'appelle Biscuit !", 'His name is Biscuit!'],
      { q: 'What does Hugo name the dog?', o: ['Biscuit', 'Croissant', 'Paul'], a: 0 },
      { q: 'Where are Hugo and his mother?', o: ['In the garden', 'In the kitchen', 'At the train station'], a: 0 },
    ],
  },
  {
    id: 'gare', title: 'Où est la gare ?', emoji: '🚉', req: 9,
    cast: { N: ['📖', 'Narrator', 1.0], T: ['🧔', 'Tom', 0.9], D: ['👵', 'Une dame', 1.2] },
    lines: [
      ['N', 'Tom est à Lyon. Il cherche la gare.', "Tom is in Lyon. He's looking for the train station."],
      ['T', "Pardon, madame. Où est la gare, s'il vous plaît ?", 'Excuse me, madam. Where is the train station, please?'],
      ['D', 'La gare ? Allez tout droit, puis tournez à gauche.', 'The station? Go straight ahead, then turn left.'],
      { q: 'Where does Tom want to go?', o: ['The train station', 'The hotel', 'A café'], a: 0 },
      ['T', "Tout droit, puis à gauche. C'est loin ?", 'Straight ahead, then left. Is it far?'],
      ['D', "Non, c'est à cinq minutes.", "No, it's five minutes away."],
      { q: 'Which way should Tom turn?', o: ['Left', 'Right', "He doesn't turn"], a: 0 },
      ['T', "Merci ! J'ai un billet pour Paris à huit heures.", 'Thanks! I have a ticket to Paris at eight.'],
      ['D', 'Il est sept heures et demie. Vite !', "It's half past seven. Hurry!"],
      { q: "What time is Tom's train?", o: ['8:00', '7:30', '5:00'], a: 0 },
    ],
  },
  {
    id: 'pluie', title: 'Un samedi pluvieux', emoji: '🌧️', req: 12,
    cast: { N: ['📖', 'Narrator', 1.0], C: ['👧', 'Chloé', 1.45], P: ['👨', 'Papa', 0.8] },
    lines: [
      ['N', "C'est samedi matin. Il pleut.", "It's Saturday morning. It's raining."],
      ['C', 'Papa, il pleut ! Je suis triste.', "Dad, it's raining! I'm sad."],
      ['P', 'Pourquoi ? On peut lire un livre.', 'Why? We can read a book.'],
      ['C', "Non, j'aime jouer dans le jardin.", 'No, I like playing in the garden.'],
      { q: 'How does Chloé feel?', o: ['Sad', 'Happy', 'Hungry'], a: 0 },
      ['P', 'Alors, on regarde un film et on mange du pop-corn ?', 'So, shall we watch a movie and eat popcorn?'],
      ['C', 'Oui ! Et du chocolat chaud aussi !', 'Yes! And hot chocolate too!'],
      { q: 'What does Papa suggest?', o: ['Watching a movie', 'Going swimming', 'Going to the station'], a: 0 },
      ['N', "L'après-midi, le soleil arrive. Chloé est très contente.", 'In the afternoon, the sun comes out. Chloé is very happy.'],
      { q: 'What happens in the afternoon?', o: ['The sun comes out', 'It snows', 'Chloé goes to school'], a: 0 },
    ],
  },
  {
    id: 'hier', title: 'Le week-end de Sam', emoji: '🎒', req: 14,
    cast: { N: ['📖', 'Narrator', 1.0], A: ['👩‍🦰', 'Anna', 1.2], S: ['🧑', 'Sam', 0.95] },
    lines: [
      ['A', "Salut, Sam ! Qu'est-ce que tu as fait ce week-end ?", 'Hi, Sam! What did you do this weekend?'],
      ['S', 'Samedi, je suis allé à Paris en train.', 'On Saturday, I went to Paris by train.'],
      { q: 'How did Sam travel to Paris?', o: ['By train', 'By plane', 'By car'], a: 0 },
      ['A', "Super ! Qu'est-ce que tu as vu ?", 'Great! What did you see?'],
      ['S', "J'ai vu la tour Eiffel et j'ai mangé un croissant délicieux.", 'I saw the Eiffel Tower and ate a delicious croissant.'],
      ['A', 'Et dimanche ?', 'And Sunday?'],
      ['S', "Dimanche, il a plu. J'ai lu un livre à l'hôtel.", 'On Sunday it rained. I read a book at the hotel.'],
      { q: 'What did Sam do on Sunday?', o: ['Read a book', 'Went swimming', 'Saw the Eiffel Tower'], a: 0 },
      ['A', "Moi, j'ai travaillé tout le week-end…", 'Me, I worked all weekend…'],
      { q: 'What did Anna do this weekend?', o: ['She worked', 'She went to Paris', 'She watched a movie'], a: 0 },
    ],
  },
];

// Extra tap-hints for common grammar words that aren't vocabulary entries.
const EXTRA_HINTS = {
  le: 'the', la: 'the', les: 'the', "l'": 'the', un: 'a / one', une: 'a / one', des: 'some', du: 'some / of the', de: 'of / from',
  je: 'I', "j'": 'I', tu: 'you', il: 'he / it', elle: 'she / it', nous: 'we', vous: 'you', ils: 'they', elles: 'they', on: 'we / one',
  suis: 'am', es: 'are', est: 'is', sont: 'are', a: 'has', as: 'have', ai: 'have', avons: 'have', avez: 'have', ont: 'have',
  ça: 'it / that', va: 'goes', bien: 'well', beaucoup: 'a lot', comment: 'how', ta: 'your', ton: 'your', tes: 'your', sa: 'his / her', votre: 'your',
  mange: 'eat(s)', manges: 'eat', mangent: 'eat', boit: 'drinks', mangez: 'eat',
  petite: 'small', blanche: 'white', noire: 'black', grande: 'big', bleue: 'blue', verte: 'green', jaunes: 'yellow', contente: 'happy', contents: 'happy',
  font: 'make', avons: 'have', ans: 'years', pour: 'for', trop: 'too', ce: 'this', cette: 'this', au: 'to the', à: 'to / at / in', en: 'in / by',
  porte: 'wear(s) / door', portes: 'wear', heures: "o'clock / hours", jours: 'days', fleurs: 'flowers', puis: 'then', vite: 'quickly',
  'qu\'est-ce': 'what', que: 'that / what', quel: 'what / which', quelle: 'what / which', jouent: 'play', regardons: 'watch', écoute: 'listens',
  lit: 'reads / bed', travaille: 'work', travaillez: 'work', aimes: 'like', parle: 'speak', allez: 'go', tournez: 'turn', vais: 'go', voulez: 'want',
  'est-il': 'is it', "c'était": 'it was', pas: 'not', ne: 'not', "n'a": "doesn't have", gentil: 'nice', fait: 'does / makes', pleut: 'rains',
  'fait-il': 'is it', "s'appelle": 'is called', "m'appelle": 'am called', allée: 'went', arrivé: 'arrived', fini: 'finished', mangé: 'eaten',
  vu: 'seen', bu: 'drunk', acheté: 'bought', parlé: 'spoken', "j'ouvre": 'I open', ouvre: 'open', dernière: 'last', football: 'soccer',
  radio: 'radio', cinéma: 'cinema', français: 'French', pizza: 'pizza', travail: 'work', chez: 'at the home of', très: 'very',
};
