const COLORS = [['#1bff3f','Electric πράσινο','Electric green'],['#363b3f','Μαύρο','Black'],['#f2f2ee','Λευκό','White'],['#8d9499','Γκρι','Grey'],['#e8322b','Κόκκινο','Red'],['#ff8a1f','Πορτοκαλί','Orange'],['#ffd21f','Κίτρινο','Yellow'],['#1f6bff','Μπλε','Blue']];
const MATERIALS = {
  PLA:{k:1,deg:60,for:['in'],el:'Διακοσμητικά, φιγούρες, παιχνίδια. Μαλακώνει στη ζέστη και δεν αντέχει στον ήλιο.',en:'Decor, figures, toys. Softens with heat and does not stand up to sun.'},
  PETG:{k:1.12,deg:80,for:['in','hot'],el:'Βάσεις, γάντζοι, γλάστρες. Πιο ανθεκτικό, με λιγότερο καθαρή λεπτομέρεια.',en:'Mounts, hooks, planters. Tougher, with less crisp detail.'},
  ASA:{k:1.3,deg:93,for:['hot','out'],el:'Εξωτερικός χώρος και αυτοκίνητο. Αντέχει τον ήλιο, κοστίζει περισσότερο.',en:'Outdoors and cars. Handles sun, costs more.'},
  TPU:{k:1.4,deg:0,for:['flex'],el:'Λάστιχα, θήκες, αντικραδασμικά. Λυγίζει, τυπώνεται πιο αργά.',en:'Bumpers, cases, dampers. Bends, prints slower.'}
};
const CATS = [
  ['home','Σπίτι','Home','Γλάστρες, βάζα, μπολ και γλυπτά.','Planters, vases, bowls and sculpture.'],
  ['cookie','Κουπ πατ','Cookie cutters','Λεπτή κόψη, φαρδύ χείλος. Φτιάχνουμε και το δικό σου σχήμα.','Thin edge, wide rim. We also make your own shape.'],
  ['xmas','Χριστούγεννα','Christmas','Στολίδια για το δέντρο και το τραπέζι.','Ornaments for the tree and the table.'],
  ['biz','Για καφέ και μαγαζιά','For cafés and shops','Μικρά πράγματα που λείπουν από τον πάγκο.','Small things missing from the counter.'],
  ['pet','Κατοικίδια','Pets','Ταυτότητες, μπολ και κρεμάστρες.','Tags, bowls and hooks.'],
  ['game','Επιτραπέζια και gaming','Tabletop and gaming','Σκάκι, ζάρια, πύργοι και βάσεις χειριστηρίου.','Chess, dice, towers and controller stands.'],
  ['fig','Φιγούρες και cosplay','Figures and cosplay','Προτομές, μάσκες και ζωάκια.','Busts, masks and animals.'],
  ['toy','Παιχνίδια','Toys','Για παιδιά και για όσους παίζουν με τα χέρια τους.','For kids and for restless hands.'],
  ['desk','Γραφείο','Desk','Βάσεις και θήκες για όσα έχεις μπροστά σου.','Stands and holders for what is in front of you.'],
  ['part','Εξαρτήματα','Parts','Γάντζοι, γωνίες, γρανάζια και βίδες.','Hooks, brackets, gears and bolts.']
];
// id, category, Greek name, English name, Greek text, English text, default colours, recommended material, opening angle
// Ready ideas for the workshop: kind, style, words, symbol, lettering, colours
const PRESETS = {
  pteach:{kind:'pen',style:'square',word:'Κυρία Άννα',icon:'heart',font:'round',c:[2,7],el:'Μολυβοθήκη για δασκάλα',en:'Pencil cup for a teacher'},
  pdog:{kind:'key',style:'bone',word:'Μπρούνο',icon:'none',font:'bold',c:[2,4],el:'Κόκαλο με όνομα',en:'Bone with a name'},
  pcar:{kind:'key',style:'plate',word:'ΝΙΚΟΣ 94',icon:'none',font:'bold',c:[1,2],el:'Μπρελόκ πινακίδα',en:'Licence plate keychain'},
  pgamer:{kind:'sign',style:'sign',word:'PLAYER 1',icon:'none',font:'bold',c:[0,1],el:'Πινακίδα για gamer',en:'Gamer sign'},
  pname:{kind:'sign',style:'sign',word:'Μελίνα',icon:'star',font:'round',c:[2,7],el:'Όνομα για παιδικό δωμάτιο',en:'Name for a child’s room'},
  pcouple:{kind:'event',style:'heart',word:'Νίκος & Άννα',line2:'20.06.27',icon:'none',font:'bold',c:[4,2],el:'Μπομπονιέρα γάμου',en:'Wedding favour'},
  pbaby:{kind:'event',style:'bear',word:'Μελίνα',line2:'12.09.27',icon:'none',font:'round',c:[2,7],el:'Αρκουδάκι βάπτισης',en:'Christening bear'},
  pcross:{kind:'event',style:'cross',word:'Γιάννης',line2:'2027',icon:'none',font:'classic',c:[6,2],el:'Σταυρός βάπτισης',en:'Christening cross'},
  pluck:{kind:'charm',style:'pom',word:'Μαρία',line2:'2027',icon:'none',font:'classic',c:[6,4],el:'Γούρι ρόδι',en:'Pomegranate lucky charm'},
  pball:{kind:'charm',style:'xball',word:'Ορέστης',line2:'2027',icon:'none',font:'bold',c:[2,4],el:'Στολίδι με όνομα',en:'Ornament with a name'},
  ptree:{kind:'charm',style:'xtree',word:'Δανάη',line2:'2027',icon:'none',font:'round',c:[2,0],el:'Δεντράκι με όνομα',en:'Tree with a name'},
  pcard:{kind:'cards',style:'desk',word:'Μαρία Π.',icon:'none',font:'bold',c:[0,1],el:'Καρτοθήκη γραφείου',en:'Desk card holder'},
  pmenu:{kind:'qr',style:'stand',word:'Μενού',icon:'coffee',font:'bold',c:[1,2],el:'QR για το μενού',en:'QR for the menu'},
  pwall:{kind:'qr',style:'wall',word:'Κριτικές',icon:'star',font:'bold',c:[1,2],el:'QR για κριτικές',en:'QR for reviews'}
};
// id, Greek, English, what fits (catalogue ids and ready ideas)
const GIFTS = {
  who:[['kid','Παιδί','A child',['pname','stego','octopus','car','cdino','rocket']],['teach','Δασκάλα ή δάσκαλο','A teacher',['pteach','pcard','owl','phone','cable']],['love','Το ταίρι μου','My partner',['pcouple','heart','vase','planter','owl']],['parents','Γονείς και παππούδες','Parents and grandparents',['pluck','planter','bowl','vase','cycladic']],['god','Νονούς','Godparents',['pbaby','pcross','heart','vase']],['gamer','Gamer','A gamer',['pgamer','controller','tower','dice','headphone']],['pet','Όποιον έχει σκύλο ή γάτα','A pet owner',['pdog','leash','feeder','fish','cat']],['work','Συνεργάτες','Colleagues',['pcard','pcar','phone','hexbox']]],
  when:[['xmas','Χριστούγεννα και γούρι 2027','Christmas and 2027 charms',['pluck','pball','ptree','tree','bauble','deer']],['wed','Γάμο','A wedding',['pcouple','heart','vase','bowl']],['bapt','Βάπτιση','A christening',['pbaby','pcross','pname']],['bday','Γενέθλια','A birthday',['pname','pcar','spinner','ninja','cstar']],['house','Νέο σπίτι','A new home',['planter','vase','bowl','gyroid','hook']],['open','Εγκαίνια μαγαζιού','A shop opening',['pmenu','pwall','sachet','table','coaster']]]
};
const ITEMS = [
  ['ninja','fig','Προτομή ninja','Ninja bust','Κουκούλα, κορδέλα και σπαθί στην πλάτη.','Hood, headband and a sword on the back.',0,2,'PLA',-.5],
  ['vase','home','Στριφτό βάζο','Twisted vase','Εννέα πτυχές που στρίβουν ως το χείλος. Για αποξηραμένα.','Nine folds twisting up to the rim. For dried flowers.',2,2,'PLA',0],
  ['tower','game','Πύργος ζαριών','Dice tower','Ρίχνεις από πάνω, τα ζάρια βγαίνουν στον δίσκο.','Drop dice in the top, they roll out into the tray.',3,3,'PLA',-.6],
  ['stego','toy','Στεγόσαυρος','Stegosaurus','Στέκεται στα τέσσερα, με πλάκες σε δεύτερο χρώμα.','Stands on four legs, with plates in a second colour.',0,5,'PLA',-.5],
  ['phone','desk','Βάση κινητού','Phone stand','Με άνοιγμα για το καλώδιο φόρτισης.','With an opening for the charging cable.',1,1,'PETG',-.6],
  ['oni','fig','Μάσκα Oni','Oni mask','Διακοσμητική, για τον τοίχο. Κέρατα και δόντια σε δεύτερο χρώμα.','Decorative, for the wall. Horns and teeth in a second colour.',4,2,'PLA',-.45],
  ['tree','xmas','Στριφτό δεντράκι','Spiral tree','Χριστουγεννιάτικο, με αστέρι στην κορυφή.','For Christmas, with a star on top.',0,6,'PLA',0],
  ['gears','part','Γρανάζια ψαροκόκαλο','Herringbone gears','Ζευγάρι 24 και 14 δοντιών. Φτιάχνεται σε ό,τι μέτρα θέλεις.','A 24 and 14 tooth pair. Made to any size you need.',1,0,'PETG',.3],
  ['egg','game','Αυγό δράκου','Dragon egg','Σειρές από λέπια πάνω σε βάση.','Rows of scales on a stand.',4,1,'PLA',0],
  ['planter','home','Γλάστρα με έδρες','Faceted planter','Με τρύπα αποστράγγισης και πιατάκι.','With a drainage hole and a saucer.',0,1,'PETG',.2],
  ['cat','fig','Γάτα','Cat','Κάθεται ήσυχα στο ράφι.','Sits quietly on the shelf.',1,0,'PLA',-.5],
  ['controller','game','Βάση χειριστηρίου','Controller stand','Τρία στηρίγματα, βαριά βάση.','Three cradles on a wide base.',1,1,'PLA',-.6],
  ['rocket','toy','Πύραυλος','Rocket','Ρετρό, με τρία πτερύγια.','Retro, with three fins.',4,2,'PLA',-.3],
  ['hexbox','desk','Κηρήθρα γραφείου','Honeycomb organiser','Επτά θέσεις σε διαφορετικά ύψη.','Seven cells at different heights.',5,5,'PLA',-.5],
  ['cycladic','home','Κυκλαδική μορφή','Cycladic figure','Ελεύθερη απόδοση, όχι αντίγραφο μουσείου.','A free interpretation, not a museum copy.',2,2,'PLA',-.45],
  ['chess','game','Πιόνια σκακιού','Chess pieces','Βασιλιάς, άλογο, πύργος και στρατιώτης.','King, knight, rook and pawn.',2,2,'PLA',-.3],
  ['octopus','fig','Χταπόδι','Octopus','Οκτώ πλοκάμια, όλα στο τραπέζι.','Eight arms, all on the table.',5,1,'PLA',-.4],
  ['headphone','desk','Βάση ακουστικών','Headphone stand','24 εκατοστά, με φαρδύ στήριγμα.','24 cm tall, with a wide saddle.',1,1,'PLA',-.6],
  ['snowflake','xmas','Χιονονιφάδα','Snowflake','Στολίδι με κρικάκι για κλωστή.','An ornament with a loop for thread.',2,2,'PLA',-.4],
  ['hook','part','Γάντζος τοίχου','Wall hook','Διπλός, βιδώνει με δύο βίδες.','Double, fixed with two screws.',1,1,'PETG',-.7],
  ['car','toy','Αυτοκινητάκι','Toy car','Ένα κομμάτι, οι ρόδες δεν γυρίζουν.','One piece, the wheels do not turn.',7,2,'PLA',-.55],
  ['gyroid','home','Γυροειδής σφαίρα','Gyroid sphere','Μια συνεχής επιφάνεια που δύσκολα φτιάχνεται αλλιώς.','One continuous surface that is hard to make any other way.',0,0,'PLA',0],
  ['dice','game','Μεγάλο ζάρι','Giant die','4 εκατοστά πλευρά.','4 cm on each side.',1,0,'PLA',-.5],
  ['cutter','cookie','Κουπ πατ μπισκοτάκι','Gingerbread cutter','Λεπτή κόψη, φαρδύ χείλος για το χέρι.','A thin edge and a wide rim to press on.',4,4,'PETG',.4],
  ['spinner','toy','Spinner','Spinner','Θέλει ρουλεμάν 608, που μπαίνει μετά.','Takes a 608 bearing, fitted afterwards.',1,0,'PLA',-.4],
  ['bracket','part','Γωνία στήριξης','Shelf bracket','Δύο νευρώσεις, τέσσερις βίδες.','Two ribs, four screws.',3,3,'PETG',-.6],
  ['cable','desk','Οργανωτής καλωδίων','Cable organiser','Πέντε θέσεις, κολλά στην άκρη του γραφείου.','Five slots, sticks to the desk edge.',1,1,'TPU',-.5],
  ['owl','home','Κουκουβάγια','Owl','Με φτερά, πούπουλα και μεγάλα μάτια.','With wings, feathers and big eyes.',3,6,'PLA',-.4],
  ['heart','home','Κουτί καρδιά','Heart box','Με καπάκι που κουμπώνει.','With a lid that fits inside.',4,2,'PLA',.2],
  ['bolt','part','Βίδα και παξιμάδι','Bolt and nut','Μεγάλο σπείρωμα, για κατασκευές και παιχνίδι.','A large thread, for builds and play.',3,0,'PETG',-.4],
  ['shuriken','fig','Shuriken διακοσμητικό','Decorative shuriken','Με στρογγυλεμένες μύτες. Δεν είναι για ρίψη.','With blunted tips. Not for throwing.',1,1,'PLA',-.5],
  ['bone','pet','Ταυτότητα σκύλου','Dog tag','Κόκαλο με πατούσα. Το όνομα μπαίνει στο αίτημα.','A bone with a paw. Add the name in your request.',5,2,'PETG',-.4],
  ['cstar','cookie','Αστέρι','Star','Πέντε μύτες, στρογγυλεμένες.','Five rounded points.',6,6,'PETG',-.35],
  ['cheart','cookie','Καρδιά','Heart','7,5 εκατοστά πλάτος.','7.5 cm wide.',4,4,'PETG',-.35],
  ['cbunny','cookie','Λαγουδάκι','Bunny','Για το Πάσχα και όχι μόνο.','For Easter and beyond.',2,2,'PETG',-.35],
  ['cdino','cookie','Δεινόσαυρος','Dinosaur','Για παιδικά πάρτι.','For kids’ parties.',0,0,'PETG',-.35],
  ['ctree','cookie','Δεντράκι','Christmas tree','Τρία επίπεδα κλαδιά.','Three tiers of branches.',0,0,'PETG',-.35],
  ['chouse','cookie','Σπιτάκι','House','Με καμινάδα, για gingerbread.','With a chimney, for gingerbread.',5,5,'PETG',-.35],
  ['bauble','xmas','Στριφτή μπάλα','Twisted bauble','Με καπάκι σε δεύτερο χρώμα.','With a cap in a second colour.',4,6,'PLA',0],
  ['deer','xmas','Τάρανδος','Reindeer','Στέκεται σε βάση, 10 εκατοστά ύψος.','Stands on a base, 10 cm tall.',2,0,'PLA',-.35],
  ['canes','xmas','Γλειφιτζούρια','Candy canes','Ζευγάρι δεμένο με φιόγκο.','A pair tied with a bow.',4,2,'PLA',-.3],
  ['sachet','biz','Θήκη για ζάχαρη','Sachet holder','Δύο χωρίσματα, με κόκκους καφέ μπροστά.','Two compartments, coffee beans on the front.',1,5,'PETG',-.4],
  ['table','biz','Νούμερο τραπεζιού','Table number','Όποιο νούμερο θέλεις. Γράψ’ το στο αίτημα.','Any number you want. Add it in your request.',1,2,'PLA',-.4],
  ['menu','biz','Βάση για μενού','Menu holder','Με κλίση, για χαρτόνι ή πλαστικοποιημένο φύλλο.','Tilted, for card or a laminated sheet.',1,1,'PLA',-.5],
  ['coaster','biz','Σουβέρ κηρήθρα','Honeycomb coaster','Με χείλος που κρατά τις σταγόνες.','With a rim that holds drips.',1,5,'PETG',-.4],
  ['feeder','pet','Μπολ αργού φαγητού','Slow feeder bowl','Σπείρες που κάνουν τον σκύλο να τρώει πιο αργά.','Spirals that slow a fast eater down.',7,7,'PETG',.2],
  ['fish','pet','Ταυτότητα γάτας','Cat tag','Ψαράκι, 5 εκατοστά. Το όνομα μπαίνει στο αίτημα.','A fish, 5 cm. Add the name in your request.',7,2,'PETG',-.35],
  ['leash','pet','Κρεμάστρα για λουρί','Leash hook','Με σκυλάκι σε δεύτερο χρώμα, δύο βίδες.','With a dog in a second colour, two screws.',3,2,'PETG',-.45],
  ['bowl','home','Μπολ με πτυχώσεις','Fluted bowl','Για κλειδιά και μικροπράγματα.','For keys and small things.',5,5,'PLA',0]
].map(([id,cat,el,en,del,den,c1,c2,mat,yaw])=>({id,cat,name:{el,en},text:{el:del,en:den},c1,c2,mat,yaw}));
