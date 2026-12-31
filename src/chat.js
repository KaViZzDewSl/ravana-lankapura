// What the people of Lanka say: at work, to one another, and when their king does something they will tell their children about.
import { L } from './words.js';
export const SAY = { farm: [['වැස්ස හොඳයි දේවයන් වහන්ස. මේ පාර කුඹුර රන් වගේ.', 'Good rains, my king. The field will be gold this year.'], ['හරකාට වඩා මම මහන්සියි!', 'I am more tired than the buffalo!']], drum: [['ගැට බෙරේ අලුත් පදයක්, දේවයන් වහන්සේට.', 'A new rhythm on the drum, for my king.'], ['ඔබ වහන්සේගේ වීණාව අහන්න ලැබුණා නම්!', 'If only we could hear you play the veena!']], pot: [['මැටි මට කතා කරනවා.', 'The clay talks to me.'], ['පරිස්සමෙන්, වළං තෙතයි!', 'Careful, the pots are still wet!']], water: [['වැවේ වතුර සීතලයි අද.', 'The lake water is cold today.'], ['ආයුබෝවන්, දේවයන් වහන්ස.', 'Ayubowan, my king.']], rice: [['සහල් කොටනවා, කිරිබතට!', 'Pounding rice, for kiribath!'], ['පුතා සේනාවට ගියා. බලාගන්න.', 'My son joined your army. Look after him.']], smith: [['මේ කඩුව ඔබ වහන්සේගේ හේවායෙකුට.', 'This blade is for one of your guards.'], ['යකඩ රත් වෙද්දී ගහන්න ඕන!', 'Strike while the iron is hot!']], sell: [['තැඹිලි! පැණි රස තැඹිලි! එකක් ගන්න.', 'King coconut! Sweet king coconut! Take one.'], ['රජුට සල්ලි ඕන නැහැ!', 'The king does not pay!']], trader: [['ගම්පොළ ඉඳන් කුළුබඩු ගෙනාවා, රජතුමනි.', 'Spices from the hill country, my king.'], ['මේ පාර දැන් රෑටත් බය නැතුව යන්න පුළුවන්.', 'One can walk this road even at night now.']], scholar: [['ඔබ වහන්සේගේ වෛද්‍ය පොත මම පිටපත් කරනවා.', 'I am copying your book of medicine.'], ['දාගැබට යන ගමන්, රජතුමනි.', 'On my way to the shrine, my king.']], maid: [['වැවෙන් නෙළුම් කඩන් එනවා.', 'I have been picking lotuses at the lake.'], ['ළමයි ඔබ වහන්සේ ගැන සින්දු කියනවා!', 'The children sing songs about you!']], watch: [['පාර ආරක්ෂිතයි, දේවයන් වහන්ස.', 'The road is safe, my king.'], ['උතුරු දොරටුවේ මුරය හරි.', 'All is well at the north gate.']], fisher: [['අද දැලට ලොකු එකෙක් අහුවුණා!', 'A big one in the net today!'], ['වැව පිරිලා, රජතුමනි.', 'The lake is full, my king.']] };
// what two of them say to one another. The king may listen as he goes by
export const TALK = [
  [['අද හාල් මිට කීයද?', 'How much is rice today?'], ['ඊයේ වගේම තමයි. ඔයාට අඩුවෙන් දෙන්නම්.', 'The same as yesterday. Less for you.']],
  [['රජතුමා ඊයේ රෑ ගල උඩින් පියාසර කළා දැක්කද?', 'Did you see the king fly over the rock last night?'], ['දැක්කා! මගේ පුතා තවම කතා කරනවා.', 'I did! My son still talks about it.']],
  [['වැව අයිනේ බෙර ගහන්නේ හෙටද?', 'Is the drumming by the lake tomorrow?'], ['ඔව්, හවසට. පවුලත් එක්ක එන්න.', 'Yes, at dusk. Bring the family.']],
  [['උතුරෙන් නැව් ඇවිල්ලා කියලා කියනවා.', 'They say ships were seen in the north.'], ['අපේ රජා ඉන්නකන් බය වෙන්න එපා.', 'While our king is here, do not be afraid.']],
  [['උඹේ අතට මොකද වුණේ?', 'What happened to your hand?'], ['යකඩ රත් වෙලා තිබුණා. හෙට හොඳයි.', 'Hot iron. It will be fine tomorrow.']],
  [['මේ වැස්සට කුඹුරු ටික හොඳයි.', 'This rain is good for the fields.'], ['ඔව්, මේ කන්නේ අස්වැන්න දෙගුණයි.', 'Yes, twice the harvest this season.']],
  [['අම්මාට දැන් කොහොමද?', 'How is your mother now?'], ['රජතුමාගේ බෙහෙත් වලින් සනීපයි.', 'Well again, thanks to the king’s medicine.']],
  [['ගෙදර යනවද?', 'Going home?'], ['ඔව්, ඉර බහින්න කලින්.', 'Yes, before the sun goes down.']]];
export const WHO = { farm: ['ගොවියා', 'Farmer'], drum: ['බෙර වාදකයා', 'Drummer'], pot: ['වළං කරන්නා', 'Potter'], water: ['කලගෙඩිය ගෙන යන්නිය', 'Water carrier'], rice: ['ගැමි ලිය', 'Village woman'], smith: ['කම්මල්කරු', 'Smith'], sell: ['තැඹිලි වෙළෙන්දා', 'Coconut seller'], trader: ['කුළුබඩු වෙළෙන්දා', 'Spice trader'], scholar: ['පඬිවරයා', 'Scholar'], maid: ['ගැමි කත', 'Young woman'], watch: ['මුර සෙබළා', 'Watchman'], fisher: ['ධීවරයා', 'Fisherman'] };
export const FEM = /^(water|rice|maid)$/;
// what the king did, and what a man or a woman nearby says to it
export const RE = {
  fear: { m: [['අම්මෝ! දුවන්න, දුවන්න!', 'Run! Run!'], ['අනේ රජතුමනි, මට ගහන්න එපා!', 'Please, my king, do not hurt me!'], ['පැත්තට වෙන්න! රජතුමා සටන් කරනවා!', 'Get aside! The king is fighting!']], w: [['අනේ දෙයියනේ! මොකද මේ?', 'Oh gods! What is this?'], ['ළමයි ටික ගෙට ගන්න, ඉක්මනට!', 'Get the children inside, quickly!']] },
  land: { m: [['පොළොවත් හෙල්ලුණා! රජතුමා අහසින් බැස්සා!', 'The ground shook! The king came down from the sky!'], ['බලාගෙන, රජතුමනි! මගේ පණ ගියා!', 'Careful, my king! You scared the life out of me!']], w: [['අම්මෝ! මම හිතුවේ අකුණක් කියලා!', 'Oh! I thought it was lightning!']] },
  fly: { m: [['බලන්න, බලන්න! රජතුමා පියාඹනවා!', 'Look, look! The king is flying!'], ['ඉර දෙයියන්ගේ බලය තමයි ඒ!', 'That is the power of the sun god!']], w: [['පුතේ, උඩ බලන්න! අපේ රජතුමා!', 'Son, look up! It is our king!']] },
  power: { m: [['දැක්කද ඒ බලය? දෙවි කෙනෙක් වගේ!', 'Did you see that power? Like a god!']], w: [['මගේ ඇස් අදහගන්න බැහැ!', 'I cannot believe my eyes!']] },
  bump: { m: [['අයියෝ! කමක් නැහැ, රජතුමනි.', 'Ouch! It is nothing, my king.'], ['හෙමින්, හෙමින්, දේවයන් වහන්ස!', 'Slowly, slowly, my lord!']], w: [['අපොයි! මගේ බඩු ටික!', 'Oh no! My things!']] },
  horse: { m: [['අශ්වයා එනවා! පැත්තට!', 'Horse coming! Out of the way!']], w: [['අම්මෝ, තව ටිකෙන් යට වෙනවා!', 'Oh, that was nearly over me!']] } };
let n = 0; const put = (l, w) => { L['q' + (++n)] = [w, ...l]; l.k = L['q' + n]; };
for (const j in SAY) for (const l of SAY[j]) put(l, FEM.test(j) ? 'vw' : j === 'scholar' || j === 'fisher' ? 'vo' : 'vm');
const G2 = ['wm', 'mm', 'mw', 'mm', 'mm', 'mm', 'ww', 'wm']; TALK.forEach((t, i) => t.forEach((l, k) => put(l, 'v' + G2[i][k])));
for (const k in RE) { for (const l of RE[k].m) put(l, 'vm'); for (const l of RE[k].w) put(l, 'vw'); }
const at = {}; export const react = (k, w) => { const A = RE[k][w ? 'w' : 'm'], q = k + (w ? 1 : 0); return A[at[q] = ((at[q] ?? -1) + 1) % A.length]; };
// a talk that fits the two who meet: which one, and whether they change places
let tk = 0; export const pair = (a, b) => { const g = (a ? 'w' : 'm') + (b ? 'w' : 'm'), r = g[1] + g[0]; for (let i = 1; i <= TALK.length; i++) { const q = (tk + i) % TALK.length; if (G2[q] === g || G2[q] === r) { tk = q; return [TALK[q], G2[q] !== g]; } } return [TALK[0], false]; };
SAY.farm2 = SAY.farm; WHO.farm2 = WHO.farm;
