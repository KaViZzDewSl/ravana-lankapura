// What to try in this mission: shown one after another, each with the button it needs. A power that is named here is chosen and ready.
import { Q } from './words.js'; import './march.js'; import './saga.js';
const L = (k, si, en, pw) => [k, si, en, pw];
export const LESSONS = () => new Map([
  [Q.isle, [L(['run'], 'හයියෙන් දුවන්න', 'Hold to sprint'), L(['jump'], 'දෙපාරක් ඔබලා අහසට නගින්න. ඉර එළිය තියෙනකම් පියාසර කරන්න පුළුවන්', 'Press twice to take to the sky. You can fly for as long as the sun feeds you')]],
  [Q.court, [L(['sup'], 'මේ බොත්තම ඔබාගෙන ඉඳලා බල රෝදය අරින්න', 'Hold this to open the wheel of powers'), L(['map'], 'ලොකු සිතියම බලන්න', 'Look at the big map')]],
  [Q.fight, [L(['parry'], 'ආයුධය දිලිසෙද්දී ඔබන්න: පහර හරවන්න', 'Press as the blade flashes to turn the blow'), L(['sup'], 'අකුණු පහර: තුන් හතර දෙනෙක් එකපාර', 'Lightning: strikes several men at once', 'bolt')]],
  [Q.bould, [L(['jump'], 'ගහකින් ගහකට, ගලෙන් ගලට පනින්න', 'Leap from rock to rock and tree to tree'), L(['jump'], 'දෙපාරක් ඔබලා උඩින් පියාඹලා යන්නත් පුළුවන්', 'Or press twice and simply fly over')]],
  [Q.lion, [L(['act'], 'බිත්ති නගින්න, දාර අල්ලන්න', 'Climb walls and catch ledges')]],
  [Q.cap, [L(['sup'], 'රාජ ගර්ජනාව: හැමෝම බයෙන් ගැස්සෙනවා, දුර්වල තැන ඇරෙනවා', 'Roar of the king: they freeze in fear and drop their guard', 'roar'), L(['hv'], 'රන් ලකුණ දිලිසෙද්දී බර පහරක් දෙන්න', 'Heavy blow when the gold mark glows')]],
  [Q.top, [L(['jump', 'atk'], 'අහසේ ඉඳන් පහර ඔබාගෙන ඉන්න: ඇස් දෙකෙන් ගිනි කිරණ', 'From the air hold attack: fire from his eyes')]],
  [Q.deer, [L(['roll'], 'ඊතල එද්දී පැත්තකට පනින්න', 'Dodge aside as the arrows come'), L(['jump'], 'ගල් උඩින් පනින්න', 'Leap over the rocks')]],
  [Q.jat, [L(['roll'], 'උකුස්සා කිමිදෙද්දී අන්තිම මොහොතේ පනින්න', 'Dash aside at the last moment of his dive'), L(['atk', 'hv'], 'හිරු බල්ලම් එකක් / එකපාර තුනක්', 'One sun bolt / three at once')]],
  [Q.hv, [L(['sup'], 'අහස් පිම්ම: හනුමන්ත වහලෙන් වහලට', 'Leap of the sky: from roof to roof as Hanuman', 'skyfall')]],
  [Q.hf, [L(['sup'], 'ගිනි වලිගය: වටේම ඉන්න අයට', 'Tail of fire: everyone round you', 'tail'), L(['sup'], 'සුළි සුළඟ: ඔක්කොම විසි කරන්න', 'Breath of the wind: blow them all away', 'gust')]],
  [Q.hi, [L(['sup'], 'විශාල රුව: තත්පර 16ක් යෝධයෙක් වෙන්න', 'Giant form: sixteen seconds as a giant', 'grow'), L(['sup'], 'කන්ද පෙරළීම: ඔහුගේ ඔළුවට ගලක්', 'Fall of the mountain: a boulder on his head', 'peak')]],
  [Q.hb, [L(['sup'], 'විශාල රුවෙන් ගියොත් කුටියෙන් කුටියට ලේසියි', 'In giant form the towers are only steps apart', 'grow')]],
  [Q.wk, [L(['hv'], 'යගදාව බිමට ගහන්න: වටේ ඉන්න හැමෝම විසි වෙනවා', 'Bring the mace down: everyone round you is thrown'), L(['parry'], 'සෙන්පතියෝ ගහද්දී හරවන්න', 'Turn the captains’ blows aside')]],
  [Q.tech, [L(['act'], 'මැණික ළඟට ගිහින් ඔබන්න: ආයුධ 30%ක් සැර වෙනවා', 'Press by the stone: your weapons grow a third stronger'), L(['atk'], 'කළගෙඩි, පෙට්ටි කඩලා බලන්න', 'Jars and crates can be broken')]],
  [Q.voy, [L(['jump'], 'දෙපාරක් ඔබලා අහසට නගින්න', 'Press twice to take to the sky'), L(['run'], 'වේගයෙන් පියාඹන්න', 'Hold to fly faster')]],
  [Q.mk, [L(['atk'], 'දුන්නෙන් විදින්න: ඔළුවට වැදුණොත් වැඩිපුර රිදෙනවා', 'Shoot: arrows to the head hurt him most'), L(['roll'], 'රතු වළල්ලෙන් පනින්න', 'Roll out of the red ring'), L(['jump'], 'රැල්ල උඩින් පනින්න', 'Leap over the wave'), L(['act'], 'අත බිම තියෙද්දී පහර දෙන්න', 'Strike the hand while it is down')]],
  [Q.ni, [L(['roll'], 'රතු වළලු වලින් පනින්න', 'Roll out of the red rings'), L(['atk'], 'ළඟ ආවාම දිගටම විදින්න', 'When he comes down, keep shooting')]],
  [Q.mt, [L(['jump'], 'දෙපාරක් ඔබලා අහසට නගින්න', 'Press twice to take to the sky'), L(['run'], 'වේගයෙන් පියාඹන්න', 'Hold to fly faster')]],
  [Q.m1, [L(['atk'], 'දුන්න: දුර ඉඳන් විදින්න', 'The bow: strike from far off'), L(['parry'], 'ළං වුණාම පහර හරවන්න', 'Turn their blows when they come close')]],
  [Q.du, [L(['roll'], 'ඊතල දිලිසෙද්දී පැත්තකට පනින්න', 'Dodge when the arrows shine'), L(['sup'], 'රාජ ගර්ජනාව රාමගේ දුන්න පහත් කරනවා', 'The roar of the king lowers Rama’s bow', 'roar'), L(['act'], 'ඔහු වෙහෙසුණාම අල්ලගෙන අහසට යන්න', 'When he tires, seize him and carry him into the sky')]],
]);
