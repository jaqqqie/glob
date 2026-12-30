// SPOILERS. Written for Glob on 2026-12-29, one a day in this order. Each has red herrings but one answer:
// before adding a puzzle, check that no other split into four groups works. The groups go from the easiest to
// the hardest, which sets their colours.

export type ClumpsPuzzle = [title: string, words: string][];

export const PUZZLES: ClumpsPuzzle[] = [
  [
    ["Knitwear", "BEANIE CARDIGAN MITTEN SCARF"],
    ["Beasts of burden", "CAMEL DONKEY LLAMA OX"],
    ["Shoes", "LOAFER MULE PUMP SNEAKER"],
    ["Golf terms", "DRIVER EAGLE IRON WEDGE"],
  ],
  [
    ["Keyboard keys", "ESCAPE RETURN SHIFT TAB"],
    ["Fasteners", "NAIL RIVET SCREW STAPLE"],
    ["What you owe", "BILL CHECK INVOICE STATEMENT"],
    ["Get out of here", "BOLT FLY RUN SCRAM"],
  ],
  [
    ["Ways to laugh", "CACKLE CHUCKLE GIGGLE TITTER"],
    ["Metals", "COPPER IRON TIN ZINC"],
    ["Planets", "EARTH MERCURY SATURN VENUS"],
    ["Candy bars", "BOUNTY MARS SNICKERS TWIX"],
  ],
  [
    ["Toolbox items", "HAMMER LEVEL PLIERS WRENCH"],
    ["Fabrics", "COTTON DENIM FELT SILK"],
    ["Used a sense", "HEARD SAW SMELLED TASTED"],
    ["The same backwards", "CIVIC KAYAK NOON RADAR"],
  ],
  [
    ["Dog commands", "FETCH HEEL SIT STAY"],
    ["Singing voices", "ALTO BARITONE SOPRANO TENOR"],
    ["Fish", "BASS COD PIKE TROUT"],
    ["Parts of a foot", "ARCH BALL SOLE TOE"],
  ],
  [
    ["Chess pieces", "BISHOP KNIGHT PAWN ROOK"],
    ["Church people", "DEACON PASTOR PRIEST VICAR"],
    ["Birds", "CROW FINCH HERON WREN"],
    ["Show pride", "BRAG GLOAT PREEN SWAGGER"],
  ],
  [
    ["Breads", "BAGEL BRIOCHE NAAN PITA"],
    ["Nationalities", "DANISH POLISH SWEDISH TURKISH"],
    ["Kinds of whiskey", "BOURBON IRISH RYE SCOTCH"],
    ["Kinds of tape", "DUCT MASKING PACKING TICKER"],
  ],
  [
    ["Car makers", "ACURA DODGE KIA MAZDA"],
    ["Avoid", "DUCK ELUDE EVADE SIDESTEP"],
    ["US presidents", "FORD GRANT PIERCE POLK"],
    ["Things with rings", "CIRCUS PHONE SATURN TREE"],
  ],
  [
    ["Citrus fruit", "GRAPEFRUIT LEMON ORANGE YUZU"],
    ["Parts of a hand", "KNUCKLE NAIL THUMB WRIST"],
    ["Shades of green", "JADE LIME MINT OLIVE"],
    ["Cooking oils", "CANOLA PALM PEANUT SESAME"],
  ],
  [
    ["Snakes", "BOA COBRA MAMBA VIPER"],
    ["Gems", "GARNET OPAL PEARL TOPAZ"],
    ["Programming languages", "JAVA PYTHON RUBY SWIFT"],
    ["One-name singers", "ADELE CHER DRAKE PRINCE"],
  ],
  [
    ["Dishes", "BOWL CUP PLATE SAUCER"],
    ["Baseball needs", "BASE BAT GLOVE MOUND"],
    ["Out at night", "HEDGEHOG MOTH OWL RACCOON"],
    ["Pester", "BADGER BUG HOUND NAG"],
  ],
  [
    ["Playground", "CLIMBER SANDBOX SEESAW TUNNEL"],
    ["Dips", "GUACAMOLE HUMMUS QUESO RANCH"],
    ["Dances", "FOXTROT SALSA SWING TANGO"],
    ["Radio alphabet", "ECHO HOTEL INDIA OSCAR"],
  ],
  [
    ["Primates", "BABOON GIBBON GORILLA LEMUR"],
    ["Home electrics", "FUSE OUTLET PLUG SWITCH"],
    ["Kinds of moon", "CRESCENT FULL HALF NEW"],
    ["Kinds of wrench", "ALLEN MONKEY PIPE SOCKET"],
  ],
  [
    ["Vegetables", "CARROT LEEK RADISH TURNIP"],
    ["Cheeses", "EDAM HAVARTI MUENSTER SWISS"],
    ["From Europe", "DUTCH FRENCH GREEK NORWEGIAN"],
    ["Money, in slang", "BREAD CABBAGE CHEDDAR DOUGH"],
  ],
  [
    ["Parts of a guitar", "BRIDGE FRET NECK STRING"],
    ["Worry", "AGONIZE FUSS STEW STRESS"],
    ["Dentist’s work", "CROWN FILLING IMPLANT VENEER"],
    ["Card games", "HEARTS RUMMY SNAP WAR"],
  ],
  [
    ["Angry", "IRATE LIVID MAD SORE"],
    ["Fishing gear", "BAIT LINE REEL ROD"],
    ["Punches", "CROSS HOOK JAB UPPERCUT"],
    ["Baseball pitches", "CHANGEUP CURVE SINKER SLIDER"],
  ],
  [
    ["File types", "GIF JPEG PDF ZIP"],
    ["Cheerful", "BRIGHT JOLLY MERRY SUNNY"],
    ["Nothing", "NADA NIL SQUAT ZERO"],
    ["Seven dwarfs", "DOC GRUMPY HAPPY SLEEPY"],
  ],
  [
    ["Shapes", "OVAL RECTANGLE RHOMBUS TRIANGLE"],
    ["Underwear", "BOXERS BRA BRIEFS THONG"],
    ["Parts of a ship", "DECK HULL KEEL MAST"],
    ["Knots", "BOW GRANNY SLIP SQUARE"],
  ],
  [
    ["Nuts", "ALMOND CASHEW PECAN WALNUT"],
    ["Bodies of water", "BAY GULF SOUND STRAIT"],
    ["In good health", "FIT HALE HEARTY ROBUST"],
    ["Horse colors", "CHESTNUT DUN PALOMINO ROAN"],
  ],
  [
    ["Solid shapes", "CONE CYLINDER PYRAMID SPHERE"],
    ["Off-white", "BONE CREAM ECRU IVORY"],
    ["Traffic ___", "JAM LIGHT SIGN TICKET"],
    ["Ice ___", "AGE BERG CAP CUBE"],
  ],
  [
    ["Parts of a car", "BUMPER HOOD TRUNK WINDSHIELD"],
    ["Parts of a tree", "BARK BRANCH LEAF ROOT"],
    ["Wind instruments", "FLUTE HORN OBOE RECORDER"],
    ["Drinking glasses", "COUPE HIGHBALL SNIFTER TUMBLER"],
  ],
  [
    ["Patterns", "GINGHAM PAISLEY PLAID STRIPE"],
    ["Poker moves", "BET CALL CHECK RAISE"],
    ["Cooking steps", "FOLD SIMMER STIR WHISK"],
    ["Defeat", "BEAT BEST ROUT TROUNCE"],
  ],
  [
    ["Around a computer", "KEYBOARD MONITOR MOUSE PRINTER"],
    ["Instruments", "BANJO CELLO HARP PIANO"],
    ["Lizards", "CHAMELEON GECKO IGUANA SKINK"],
    ["Rodents", "GERBIL HAMSTER RAT VOLE"],
  ],
  [
    ["Times of day", "DUSK MIDNIGHT MORNING NOON"],
    ["Promise", "GUARANTEE OATH VOW WORD"],
    ["Santa’s reindeer", "COMET CUPID DASHER VIXEN"],
    ["Cleaning brands", "AJAX DAWN PLEDGE TIDE"],
  ],
  [
    ["Cheeses", "BRIE COLBY FETA GOUDA"],
    ["Pasta", "ORZO PENNE ROTINI ZITI"],
    ["Cuts of meat", "BRISKET LOIN RIB SHANK"],
    ["___stick", "CHOP DRUM LIP MATCH"],
  ],
  [
    ["Seasons", "FALL SPRING SUMMER WINTER"],
    ["At the bank", "DEPOSIT LOAN SAFE TELLER"],
    ["Jump", "BOUND HOP LEAP VAULT"],
    ["Lose your footing", "SLIP SPILL STUMBLE TUMBLE"],
  ],
  [
    ["Beers", "ALE LAGER PILSNER STOUT"],
    ["Texas cities", "AUSTIN DALLAS IRVING WACO"],
    ["Bands named for places", "BOSTON CHICAGO EUROPE KANSAS"],
    ["American composers", "BERLIN COPLAND GERSHWIN PORTER"],
  ],
  [
    ["Trees", "ASH BIRCH ELM MAPLE"],
    ["Rocks", "GRANITE MARBLE SHALE SLATE"],
    ["Grays", "CHARCOAL PEWTER SILVER SMOKE"],
    ["Old-fashioned toys", "JACKS KITE TOP YO-YO"],
  ],
  [
    ["To write with", "CRAYON MARKER PEN PENCIL"],
    ["Animal homes", "COOP HIVE KENNEL STY"],
    ["Steady", "FIRM FIXED SECURE STABLE"],
    ["Made good again", "MENDED PATCHED REBUILT RESTORED"],
  ],
  [
    ["Ways to have eggs", "BOILED FRIED POACHED SCRAMBLED"],
    ["Athletes", "GOLFER GYMNAST SPRINTER SWIMMER"],
    ["Hats", "BERET BOWLER FEDORA FEZ"],
    ["Hurried", "DASHED RACED RUSHED TORE"],
  ],
];
