// Every sentence Genouille can say. User-facing copy, in French.
//
// Placeholders are written {name} and filled by celebrate.ts / guilt.ts. Lines
// must not agree in gender with the user: they are addressed to anyone.
//
// A line's identity is its bank name and its index in the bank, so append new
// lines at the end of a bank rather than inserting them in the middle.

export type Bank = readonly string[];

/* ------------------------------------------------------------------------ */
/* Celebrations                                                              */
/* ------------------------------------------------------------------------ */

export const HEADLINES: Bank = [
  'Coâ-lossal !',
  'Ça plie !',
  'Et hop !',
  'Bim !',
  'Magnifique.',
  'Rotule d’or !',
  'Quelle séance !',
  'Chapeau.',
  'Coâ de maître !',
  'Ça, c’est fait !',
  'Bravo !',
  'Splendide.',
  'Yes !',
  'Ovation de la mare',
  'Du grand art',
  'Imparable.',
  'Genou 1 – Raideur 0',
  'Médaille de la mare',
  'Formidable.',
  'Boum !',
  'Et une de plus !',
  'Carton plein',
  'La classe.',
  'Joli pli !',
  'Sauté, plié, validé',
  'Respect.',
  'Triple coâ !',
  'Mission accomplie',
  'Ça, c’est du genou !',
  'Standing ovation',
  'Bien joué !',
  'Impeccable.',
  'Nénuphar d’honneur',
  'Victoire !',
  'Aux petits oignons',
  'Du solide.',
  'Quel talent !',
  'Tadaaa !',
  'Olé !',
  'Coâ-ntinue comme ça !',
];

/** {min}: formatted duration. {de_ex}: "de flexion", "d’étirements". */
export const GENERIC: Bank = [
  '{min} {de_ex} dans la besace. Ton genou vient de t’envoyer un cœur. Enfin, un petit craquement affectueux.',
  'Encore une séance que la raideur ne t’enlèvera pas. Elle boude dans son coin, tant mieux.',
  'Ton kiné vient de sourire sans savoir pourquoi. C’est toi. C’est grâce à toi.',
  'Je coasse de joie. Les voisins du nénuphar se plaignent, je m’en fiche.',
  'Quelque part, une adhérence vient de lâcher prise en pleurant. Bien fait pour elle.',
  '{min} bien investies. Le canapé peut aller se rhabiller.',
  'Si la rééducation était un sport olympique, tu serais en train d’écouter l’hymne.',
  'Ton genou note cette séance cinq étoiles : « personnel motivé, je reviendrai ».',
  'Un petit pas pour toi, un grand pli pour ton genou.',
  'Les confettis sont virtuels, ta progression est bien réelle. Tout va bien.',
  'Voilà, c’est fait, et personne ne pourra dire le contraire. C’est écrit ici, noir sur vert.',
  'Tu viens de faire ce que 100 % des gens qui abandonnent ne font pas.',
  'Ton futur toi, celui qui descend les escaliers sans y penser, te remercie chaleureusement.',
  'Je valide. Le conseil des grenouilles valide. La mare entière valide.',
  'Ton genou vient de gagner un peu de liberté. Il ne dit pas merci, mais il le pense très fort.',
  '{min} {de_ex} : c’est noté, tamponné, archivé au grand registre de la mare.',
  'Pendant que d’autres scrollaient, toi tu pliais. Respect.',
  'Chaque séance est une brique. Tu es en train de construire un genou tout neuf, tranquillement.',
  'On applaudit des deux pattes. Des quatre, même.',
  'La paresse a perdu ce round. Par K.-O., en {min}.',
  'Ton genou de la semaine prochaine te dit merci d’avance.',
  'Travail propre, sans bavure. Tu peux regarder ton genou dans les yeux.',
  'Séance enregistrée. Culpabilité désactivée jusqu’à nouvel ordre.',
  'Je range mes reproches au placard. Ils n’ont servi à rien aujourd’hui, et c’est très bien comme ça.',
  'Tu as fait le plus dur : commencer. Et aussi le reste, d’ailleurs. Bravo pour le tout.',
  'Ce n’était peut-être pas agréable, mais c’était utile. Comme les brocolis, en plus courageux.',
  'Les rappels culpabilisants repartent bredouilles. Ils sont très déçus. Moi, je suis ravie.',
  'Encore {min} au compteur. À force, ce genou va finir par plier comme un origami.',
  'Tes ligaments font la ola.',
  'Ça, c’est du sérieux. On avait dit rééducation sérieuse : contrat rempli.',
  'Un jour, tu courras après le bus en repensant à cette séance. Ou pas. Mais tu courras.',
  'Ton genou a dit « aïe », puis « merci ». Dans cet ordre, comme d’habitude.',
  'Discipline 1, flemme 0. Le match retour est demain, garde la forme.',
  'Je viens de tenter un salto arrière sur mon nénuphar. Presque réussi.',
  'Petite séance deviendra grande flexion. Proverbe de grenouille.',
  'La régularité, c’est ton super-pouvoir. La cape est en option.',
  'Ton genou vient de faire un pas vers la sortie de la rééducation. En pliant bien, s’il te plaît.',
  'Franchement ? Classe. Rien à ajouter. Si : bravo.',
  '{min} de plus à la banque du genou. Les intérêts sont versés en degrés de flexion.',
  'C’est avec des séances comme celle-là qu’on finit par oublier lequel des deux genoux était le mauvais.',
  'Hop, une de plus. Tu les enchaînes comme une grenouille enchaîne les nénuphars.',
  'La mare entière a entendu la nouvelle. Les libellules en parlent déjà.',
  'Tu n’avais peut-être pas envie. Tu l’as fait quand même. C’est exactement ça, la définition.',
  'Ton genou vient de recevoir sa dose. Prochaine ordonnance : la même, bientôt.',
  'Du bel ouvrage. De l’artisanat de genou, fait main.',
  'Les têtards prennent des notes. Tu sers d’exemple à toute la jeunesse amphibie.',
  'Je te décerne la rotule d’or du jour. Elle est imaginaire, mais elle brille.',
  'Chaque minute compte. Ton genou vient d’en recevoir un joli paquet.',
  'Ce genou revient de loin, et il revient bien. Grâce à qui ? Grâce à toi.',
  'Séance bouclée. Tu peux reprendre une activité normale, avec la conscience tranquille en prime.',
  'Coâ coâ coâ ! (Traduction : c’est très bien, continue comme ça.)',
  'Si je pouvais, je te ferais un check. Mais j’ai les pattes palmées, ça glisse.',
  'Ton genou plie, la raideur recule. C’est mathématique, et un peu magique.',
  'Le plus beau moment de ma journée de grenouille, c’est quand tu appuies sur ce bouton.',
  'Aujourd’hui, tu as choisi ton genou. Il s’en souviendra.',
  'Voilà une séance qui n’est plus à faire. Elle est derrière toi, comme la flemme.',
  'Ménisques, ligaments, rotule : toute l’équipe te félicite. Le quadriceps a même versé une larme.',
  'Solide. Régulier. Efficace. On dirait une pub pour une voiture allemande, mais c’est toi.',
  'Tu viens d’acheter un peu de souplesse avec {min} de ta vie. Excellent taux de change.',
  'Ton genou progresse même quand ça ne se voit pas. Surtout quand ça ne se voit pas.',
  'Pas de triche, pas d’excuse, juste le travail. La mare est fière.',
  'Je l’ajoute à ta légende. Chapitre du jour : « Et le genou plia encore ».',
  'Rien ne résiste à quelqu’un qui revient tous les jours. Surtout pas un genou.',
  'La raideur avait prévu de s’installer. Tu viens de lui refuser le bail.',
  'Bien joué. Maintenant, bois un verre d’eau et savoure : c’est mérité.',
  'Ton genou vient de liker cette séance.',
  'C’est en pliant qu’on devient pliant. Vieux dicton de la mare.',
  '{min}, et pas une de volée. Du travail d’orfèvre.',
  'Encore une petite victoire. Empilées, elles font une grande guérison.',
  'Le nénuphar tremble sous mes sauts de joie. Heureusement, il est assuré tous risques.',
];

export const FIRST_EVER: Bank = [
  'Première séance enregistrée. C’est ici que tout commence : dans quelques semaines, tu reliras cette ligne avec un genou qui plie.',
  'Le plus dur, c’est la première. Elle est faite. Bienvenue dans la mare, on va bien s’occuper de ce genou.',
];

/** {flexion}: new best angle. {gain}: improvement over the previous best. */
export const RECORD_FLEXION: Bank = [
  '{flexion}° ! Nouveau record de flexion, {gain}° de mieux que ton précédent sommet. Ton genou explore des territoires inconnus.',
  'Record battu : {flexion}°. Ces {gain}° de plus, tu les as arrachés un par un. Ils sont à toi, personne ne te les reprendra.',
  '{flexion}° ! Du jamais vu sur ce genou. Je fais sonner les cloches de la mare.',
  'Nouveau record : {flexion}°. À ce rythme, ton talon va bientôt pouvoir saluer ta fesse.',
  '+{gain}° d’un coup, record à {flexion}°. Ton kiné va vouloir encadrer ce chiffre.',
  '{flexion}°. Je répète : {flexion}°. C’est ton meilleur angle de tous les temps, et ce n’est pas fini.',
];

export const FIRST_FLEXION: Bank = [
  'Première mesure de flexion : {flexion}°. C’est ton point de départ officiel. Retiens bien ce chiffre, on va le ridiculiser.',
];

/** {distance}: new best distance. {gain}: centimetres won. */
export const RECORD_DISTANCE: Bank = [
  '{distance} cm entre le pied et la hanche : record ! {gain} cm de gagnés. Ils se rapprochent, c’est beau comme des retrouvailles.',
  'Nouveau record : {distance} cm. Ton pied n’a jamais été aussi près de ta hanche. Ils vont finir par se tutoyer.',
  '{gain} cm de mieux, record à {distance} cm. Centimètre après centimètre, ce genou rend les armes.',
  'Record de distance : {distance} cm. Le mètre ruban n’en revient pas, moi non plus.',
  '{distance} cm ! Le fossé se referme. Ton pied et ta hanche préparent leur réunion au sommet.',
];

export const FIRST_DISTANCE: Bank = [
  'Première mesure pied–hanche : {distance} cm. Voilà la ligne de départ. On va grignoter ça centimètre par centimètre.',
];

/** {serie}: consecutive days. */
export const STREAK: Bank = [
  '{serie} jours d’affilée. Ce n’est plus de la motivation, c’est une habitude. Et une habitude, ça ne se discute pas.',
  'Série de {serie} jours ! La régularité est en train de faire son œuvre, et ton genou le sait.',
  '{serie} jours sans en rater un. Les rappels culpabilisants sont au chômage technique.',
  '{serie} jours de suite. Je commence à croire que ta tête est plus dure que ta raideur.',
  'Et de {serie} ! Une série pareille, ça se protège. À demain, donc.',
];

/** {total}: number of sessions logged so far. */
export const COUNT: Bank = [
  '{total}e séance au compteur ! Chacune a compté, et celle-ci arrondit joliment le total.',
  'Séance numéro {total}. Mises bout à bout, ça ferait un sacré chemin. Attends : c’est exactement ce que tu es en train de faire.',
  '{total} séances. Tu te souviens de la première ? Ton genou, oui. Il mesure le chemin parcouru.',
];

/** {cap}: "la première heure", "les 10 heures". */
export const HOURS: Bank = [
  'Tu viens de franchir {cap} de rééducation cumulée. C’est du temps offert à ton genou, et il te le rendra en escaliers descendus sans y penser.',
  'Cap franchi : {cap} d’exercices au total. À ce niveau, tu peux réclamer un diplôme de la mare.',
];

/** {absence}: days since the previous session. */
export const COMEBACK: Bank = [
  'De retour après {absence} jours ! Je ne dis rien sur l’absence. L’important, c’est d’être là, et ton genou est bien d’accord.',
  'Le retour ! {absence} jours de pause et te revoilà. Les reproches sont annulés, les confettis sont de sortie.',
  '{absence} jours sans nouvelles, puis cette séance. Tout est pardonné. Enfin presque : reviens demain et ce sera tout à fait pardonné.',
];

export const SECOND_TODAY: Bank = [
  'Deuxième séance de la journée ! Tu fais du zèle, et j’adore ça.',
  'Encore toi ? Deux séances aujourd’hui. Ton genou n’avait pas été aussi gâté depuis longtemps.',
  'Et de deux pour aujourd’hui. La raideur n’a même pas eu le temps de se réinstaller.',
];

/** {nb}: sessions logged today. */
export const MANY_TODAY: Bank = [
  '{nb}e séance du jour. Là, on n’est plus dans la rééducation, on est dans la démonstration.',
  '{nb} séances aujourd’hui ! Pense quand même à garder un peu de genou pour demain.',
  '{nb} fois dans la journée. Même moi, je ne saute pas autant, et je suis une grenouille.',
];

export const EARLY: Bank = [
  'Avant même que la mare soit réveillée ! Genou du matin, pli chagrin, mais il plie. Bravo.',
  'Séance à l’aube. Les oiseaux n’ont pas fini leur café et toi, tu as déjà fait le travail.',
];

export const LATE: Bank = [
  'À cette heure-ci ! Tu aurais pu aller dormir avec ta culpabilité. Tu as préféré dormir avec ta fierté.',
  'Séance nocturne. Les grenouilles chantent la nuit, toi tu plies la nuit. Chacun son art.',
];

export const LONG: Bank = [
  '{min} d’un coup ! Ce n’est plus une séance, c’est un stage intensif.',
  '{min}. Tu as pris ton temps et ton genou a pris des forces. Échange équitable.',
  'Une séance de {min} : ton genou demande une pause, moi je demande un rappel.',
];

export const SHORT: Bank = [
  '{min}, c’est court, et c’est infiniment plus que zéro. Les petites séances font les grandes habitudes.',
  'Courte, mais faite. Une petite séance réelle bat toujours une grande séance imaginaire.',
];

/** Lines tied to the built-in exercise types, by exercise id. */
export const BY_EXERCISE: Readonly<Record<string, Bank>> = {
  flexion: [
    'De la flexion pure. Ton genou a rouspété, puis il a plié. C’est toujours lui qui cède à la fin.',
    'Plier, tenir, relâcher, recommencer. Tu connais la chanson, et tu viens de la chanter jusqu’au bout.',
  ],
  extension: [
    'L’extension, c’est la moitié du genou qu’on oublie toujours. Pas toi. Jambe droite, tête haute.',
  ],
  quadriceps: [
    'Ton quadriceps se réveille. Bientôt, il portera ce genou à bout de bras, si j’ose dire.',
  ],
  etirements: [
    'Étiré, détendu, assoupli. Tu es à deux doigts de devenir un chat. Ou une grenouille, c’est mieux.',
  ],
  velo: ['Ça pédale ! Un tour de pédalier, c’est une flexion déguisée en balade. Malin.'],
  marche: [
    'Un pas, puis un autre. C’est comme ça qu’on va loin, et c’est exactement ce que tu viens de faire.',
  ],
  kine: [
    'Séance de kiné validée. Ton kiné a fait souffrir ce genou avec méthode, toi tu as encaissé avec panache.',
  ],
  glace: ['Glaçage fait. Ton genou est au frais, comme une boisson bien méritée.'],
};

/* ------------------------------------------------------------------------ */
/* Reminders                                                                 */
/* ------------------------------------------------------------------------ */

export interface Nag {
  title: string;
  body: string;
}

export type NagBank = readonly Nag[];

/** Nothing logged yet today, first half of the day. {heure}: "12 h". */
export const NAG_MIDDAY: NagBank = [
  {
    title: '{heure}. Zéro séance.',
    body: 'Ton genou a regardé l’horloge toute la matinée. Il ne dit rien, mais il n’en pense pas moins.',
  },
  {
    title: 'Coâ ?',
    body: 'C’est Genouille. Je ne juge pas. Enfin si, un peu. Dix minutes de flexion et on n’en parle plus.',
  },
  { title: 'Ton kiné vient d’avoir un frisson', body: 'Il ne sait pas pourquoi. Toi, si.' },
  {
    title: 'La matinée est passée',
    body: 'Ton genou, lui, n’a pas bougé. Littéralement.',
  },
  {
    title: 'Rappel amical (pour l’instant)',
    body: 'Rien d’enregistré aujourd’hui. Le prochain rappel sera nettement moins amical.',
  },
  {
    title: 'Ton genou rouille',
    body: 'Chaque heure sans exercice, c’est un petit degré de flexion qui part en vacances sans toi.',
  },
  {
    title: 'Pause déjeuner, pause genou ?',
    body: 'Même une grenouille plie les pattes avant de manger. Cinq minutes, allez.',
  },
  {
    title: 'Je m’ennuie sur mon nénuphar',
    body: 'Aucune séance à célébrer depuis ce matin. J’avais préparé des confettis, pourtant.',
  },
  {
    title: 'Petite question',
    body: 'Tu comptes le plier quand, ce genou ? Je demande pour une amie grenouille.',
  },
  {
    title: 'Bilan de {heure}',
    body: 'Exercices faits : 0. Excuses trouvées : probablement plusieurs.',
  },
  {
    title: 'Ton futur toi t’écrit',
    body: '« Merci de ne pas avoir fait tes exercices ce matin », dit-il en boitant.',
  },
  {
    title: 'Les adhérences, elles, bossent',
    body: 'Elles n’ont pas pris leur matinée. Toi non plus, tu n’aurais pas dû.',
  },
  {
    title: 'Ça ne se fera pas tout seul',
    body: 'J’ai vérifié : un genou ne fait pas ses exercices par télépathie.',
  },
  {
    title: 'Psst',
    body: 'Ton tapis de sol se sent délaissé. Il n’ose pas te le dire, alors je m’en charge.',
  },
];

/** Nothing logged at all today, second half of the day. */
export const NAG_EVENING: NagBank = [
  {
    title: '{heure}. Toujours rien.',
    body: 'La journée se termine et ton genou n’a pas vu l’ombre d’un exercice. Il te reste la soirée pour sauver l’honneur.',
  },
  {
    title: 'Dernier appel',
    body: 'Embarquement immédiat pour dix minutes de rééducation. Après, la porte ferme et la culpabilité décolle.',
  },
  { title: 'Genouille est déçue', body: 'Pas en colère. Déçue. C’est pire.' },
  {
    title: 'Journée blanche en vue',
    body: 'Zéro séance aujourd’hui. Ton genou va s’en souvenir demain matin, au réveil, avec la raideur.',
  },
  {
    title: 'Le canapé peut attendre',
    body: 'Lui ne perdra pas de degrés de flexion cette nuit. Ton genou, si.',
  },
  {
    title: 'Tu sais ce que tu n’as pas fait ?',
    body: 'Moi, oui. Et ton kiné le verra à la prochaine séance. Il voit tout.',
  },
  {
    title: 'Dis-moi que c’est un oubli',
    body: 'Une journée entière sans plier ce genou. Je préfère croire à un oubli. Prouve-le-moi.',
  },
  {
    title: 'Ton genou fait la tête',
    body: 'Il a attendu toute la journée. Dix minutes maintenant et il te pardonne. Peut-être.',
  },
  {
    title: 'Encore une chance',
    body: 'Il n’est pas trop tard. Il est juste tard. La nuance est importante, mais elle rétrécit.',
  },
  {
    title: 'Coâ. (Soupir.)',
    body: 'J’ai attendu sur mon nénuphar toute la journée. Je ne dis rien. Je coasse tristement, c’est tout.',
  },
  {
    title: 'Bilan du jour : 0 minute',
    body: 'On peut encore transformer ce zéro en quelque chose. N’importe quoi d’autre qu’un zéro.',
  },
  {
    title: 'Ton genou a écrit',
    body: '« Cher humain, je ne me plierai pas tout seul. Cordialement, ton genou. »',
  },
  {
    title: 'Demain, tu diras « j’aurais dû »',
    body: 'Ou alors tu le fais maintenant, et demain tu diras « heureusement ». À toi de voir.',
  },
  {
    title: 'Les confettis prennent la poussière',
    body: 'Ils étaient prêts depuis ce matin. Ce serait dommage de les ranger sans avoir servi.',
  },
];

/** Strict mode: something was done earlier today, but not since the last reminder. */
export const NAG_FOLLOW_UP: NagBank = [
  {
    title: 'Et depuis ?',
    body: 'Tout à l’heure, c’était bien. Depuis, plus rien. Ton genou a la mémoire courte : rappelle-lui que tu existes.',
  },
  {
    title: 'Une séance, c’est bien',
    body: 'Deux, c’est mieux. Tu avais dit « sérieuse », la rééducation. Je ne fais que citer.',
  },
  {
    title: 'Ton genou refroidit',
    body: 'La séance de tout à l’heure est déjà loin. Un petit rappel de flexion avant qu’il oublie tout ?',
  },
  {
    title: 'Coâ ? (bis)',
    body: 'Tu as bien commencé la journée. Ce serait dommage de la finir sur le canapé sans un dernier effort.',
  },
  {
    title: 'On ne s’arrête pas en si bon chemin',
    body: 'Rien depuis le dernier rappel. Dix minutes, et tu pourras dire que tu as fait la journée complète.',
  },
];

/** The last session was two days ago: yesterday was skipped. */
export const NAG_TWO_DAYS: NagBank = [
  {
    title: 'Hier rien. Aujourd’hui rien ?',
    body: 'Ton genou commence à se demander si tu ne l’as pas confondu avec l’autre.',
  },
  {
    title: 'Deuxième jour sans séance',
    body: 'Une fois, c’est un accident. Deux fois, c’est une habitude. Casse-la maintenant.',
  },
  {
    title: 'Ça commence à se voir',
    body: 'Rien hier, rien aujourd’hui. La raideur, elle, ne prend pas de jours de repos.',
  },
  {
    title: 'Genouille s’inquiète',
    body: 'Pas une séance hier, pas une aujourd’hui. J’ai gardé tes confettis au frais, mais ils ne tiendront pas éternellement.',
  },
  {
    title: 'Ton kiné va poser des questions',
    body: '« Alors, ces exercices à la maison ? » Prépare une meilleure réponse que le silence d’hier.',
  },
  {
    title: 'Rappel : tu as un genou',
    body: 'Il est toujours là, au milieu de ta jambe. Il attend depuis hier.',
  },
];

/** Three or four days since the last session. {n}: days elapsed. */
export const NAG_FEW_DAYS: NagBank = [
  {
    title: '{n} jours que ton genou attend',
    body: 'À ce rythme, il va demander à être adopté par quelqu’un de plus motivé.',
  },
  {
    title: 'Ça fait {n} jours',
    body: 'Je ne coasse plus. Je fixe l’horizon depuis mon nénuphar. Reviens.',
  },
  {
    title: 'Avis de recherche',
    body: 'Vu pour la dernière fois il y a {n} jours, en train de ne pas faire ses exercices. Si tu te reconnais, plie un genou.',
  },
  {
    title: 'Ton genou perd espoir',
    body: '{n} jours qu’il attend. Il parle de toi au passé. Fais-le mentir.',
  },
  {
    title: 'Les degrés s’envolent',
    body: '{n} jours sans plier : la flexion gagnée à la sueur de ton front est en train de filer. Rattrape-la.',
  },
  {
    title: 'Sérieusement ?',
    body: '{n} jours. Une rééducation « sérieuse », c’était bien ton mot, non ?',
  },
  {
    title: 'Lettre recommandée',
    body: 'Objet : {n} jours d’absence injustifiée. Signé : ton genou, ton kiné et une grenouille.',
  },
];

/** Five to seven days. */
export const NAG_WEEK: NagBank = [
  {
    title: '{n} jours. On en parle ?',
    body: 'Ton genou a commencé à rédiger ses mémoires : « Abandonné en pleine rééducation ».',
  },
  {
    title: 'Genouille fait ses valises',
    body: '{n} jours sans toi. Je ne pars pas vraiment, je n’ai pas de valise. Mais l’intention y est.',
  },
  {
    title: 'Toujours en vie ?',
    body: '{n} jours de silence. Si tu lis ceci, plie le genou deux fois pour dire oui. Puis continue dix minutes.',
  },
  {
    title: 'Le nénuphar est bien vide',
    body: '{n} jours que je t’attends. Même les têtards me demandent où tu es.',
  },
  {
    title: 'Ton kiné a le cœur brisé',
    body: '{n} jours sans exercice. Il t’avait pourtant tout bien expliqué, avec les petits dessins.',
  },
  {
    title: 'Ceci n’est pas un exercice',
    body: 'Justement. Ça fait {n} jours que rien n’est un exercice.',
  },
];

/** More than a week. */
export const NAG_LONG: NagBank = [
  {
    title: '{n} jours…',
    body: 'Je ne te culpabilise plus. Je constate. Ton genou, lui, constate chaque matin en se levant.',
  },
  {
    title: 'Bouteille à la mare',
    body: '{n} jours sans séance. Si quelqu’un trouve ce message, dites-lui que son genou l’attend toujours.',
  },
  {
    title: 'On repart de zéro ?',
    body: '{n} jours d’arrêt, ce n’est pas la fin. Cinq minutes aujourd’hui et je range les reproches. Promis.',
  },
  {
    title: 'Souvenir',
    body: 'Tu te rappelles, quand tu faisais tes exercices ? C’était il y a {n} jours. Le bon temps.',
  },
  {
    title: 'Genouille n’abandonne pas',
    body: '{n} jours que tu m’ignores. Je continuerai à coasser tous les jours. J’ai tout mon temps. Ton genou, non.',
  },
  {
    title: 'Ton genou est devenu une légende',
    body: 'On raconte qu’autrefois, il se pliait. C’était il y a {n} jours.',
  },
];
