// SPOILERS. Written for Glob on 2026-12-29, one a day in this order. Each has red herrings but one answer:
// before adding a puzzle, check that no other split into four groups works.

export type ClumpsPuzzle = [title: string, words: string][];

export const PUZZLES: ClumpsPuzzle[] = [
  [
    ["Golf terms", "DRIVER EAGLE IRON WEDGE"],
    ["Shoes", "LOAFER MULE PUMP SNEAKER"],
    ["Beasts of burden", "CAMEL DONKEY LLAMA OX"],
    ["Knitwear", "BEANIE CARDIGAN MITTEN SCARF"],
  ],
  [
    ["Keyboard keys", "ESCAPE RETURN SHIFT TAB"],
    ["What you owe", "BILL CHECK INVOICE STATEMENT"],
    ["Get out of here", "BOLT FLY RUN SCRAM"],
    ["Fasteners", "NAIL RIVET SCREW STAPLE"],
  ],
  [
    ["Candy bars", "BOUNTY MARS SNICKERS TWIX"],
    ["Planets", "EARTH MERCURY SATURN VENUS"],
    ["Metals", "COPPER IRON TIN ZINC"],
    ["Ways to laugh", "CACKLE CHUCKLE GIGGLE TITTER"],
  ],
  [
    ["Fabrics", "COTTON DENIM FELT SILK"],
    ["Used a sense", "HEARD SAW SMELLED TASTED"],
    ["Toolbox items", "HAMMER LEVEL PLIERS WRENCH"],
    ["The same backwards", "CIVIC KAYAK NOON RADAR"],
  ],
  [
    ["Dog commands", "FETCH HEEL SIT STAY"],
    ["Parts of a foot", "ARCH BALL SOLE TOE"],
    ["Fish", "BASS COD PIKE TROUT"],
    ["Singing voices", "ALTO BARITONE SOPRANO TENOR"],
  ],
  [
    ["Chess pieces", "BISHOP KNIGHT PAWN ROOK"],
    ["Birds", "CROW FINCH HERON WREN"],
    ["Show pride", "BRAG GLOAT PREEN SWAGGER"],
    ["Church people", "DEACON PASTOR PRIEST VICAR"],
  ],
  [
    ["Kinds of whiskey", "BOURBON IRISH RYE SCOTCH"],
    ["Kinds of tape", "DUCT MASKING PACKING TICKER"],
    ["Breads", "BAGEL BRIOCHE NAAN PITA"],
    ["Nationalities", "DANISH POLISH SWEDISH TURKISH"],
  ],
  [
    ["Things with rings", "CIRCUS PHONE SATURN TREE"],
    ["US presidents", "FORD GRANT PIERCE POLK"],
    ["Car makers", "ACURA DODGE KIA MAZDA"],
    ["Avoid", "DUCK ELUDE EVADE SIDESTEP"],
  ],
  [
    ["Shades of green", "JADE LIME MINT OLIVE"],
    ["Citrus fruit", "GRAPEFRUIT LEMON ORANGE YUZU"],
    ["Cooking oils", "CANOLA PALM PEANUT SESAME"],
    ["Parts of a hand", "KNUCKLE NAIL THUMB WRIST"],
  ],
  [
    ["Programming languages", "JAVA PYTHON RUBY SWIFT"],
    ["Gems", "GARNET OPAL PEARL TOPAZ"],
    ["Snakes", "BOA COBRA MAMBA VIPER"],
    ["One-name singers", "ADELE CHER DRAKE PRINCE"],
  ],
  [
    ["Baseball needs", "BASE BAT GLOVE MOUND"],
    ["Dishes", "BOWL CUP PLATE SAUCER"],
    ["Out at night", "HEDGEHOG MOTH OWL RACCOON"],
    ["Pester", "BADGER BUG HOUND NAG"],
  ],
  [
    ["Dances", "FOXTROT SALSA SWING TANGO"],
    ["Radio alphabet", "ECHO HOTEL INDIA OSCAR"],
    ["Dips", "GUACAMOLE HUMMUS QUESO RANCH"],
    ["Playground", "CLIMBER SANDBOX SEESAW TUNNEL"],
  ],
  [
    ["Kinds of wrench", "ALLEN MONKEY PIPE SOCKET"],
    ["Kinds of moon", "CRESCENT FULL HALF NEW"],
    ["Primates", "BABOON GIBBON GORILLA LEMUR"],
    ["Home electrics", "FUSE OUTLET PLUG SWITCH"],
  ],
  [
    ["Money, in slang", "BREAD CABBAGE CHEDDAR DOUGH"],
    ["Vegetables", "CARROT LEEK RADISH TURNIP"],
    ["Cheeses", "EDAM HAVARTI MUENSTER SWISS"],
    ["From Europe", "DUTCH FRENCH GREEK NORWEGIAN"],
  ],
  [
    ["Parts of a guitar", "BRIDGE FRET NECK STRING"],
    ["Card games", "HEARTS RUMMY SNAP WAR"],
    ["Worry", "AGONIZE FUSS STEW STRESS"],
    ["Dentist’s work", "CROWN FILLING IMPLANT VENEER"],
  ],
  [
    ["Baseball pitches", "CHANGEUP CURVE SINKER SLIDER"],
    ["Punches", "CROSS HOOK JAB UPPERCUT"],
    ["Fishing gear", "BAIT LINE REEL ROD"],
    ["Angry", "IRATE LIVID MAD SORE"],
  ],
  [
    ["Seven dwarfs", "DOC GRUMPY HAPPY SLEEPY"],
    ["File types", "GIF JPEG PDF ZIP"],
    ["Nothing", "NADA NIL SQUAT ZERO"],
    ["Cheerful", "BRIGHT JOLLY MERRY SUNNY"],
  ],
  [
    ["Knots", "BOW GRANNY SLIP SQUARE"],
    ["Parts of a ship", "DECK HULL KEEL MAST"],
    ["Shapes", "OVAL RECTANGLE RHOMBUS TRIANGLE"],
    ["Underwear", "BOXERS BRA BRIEFS THONG"],
  ],
  [
    ["Bodies of water", "BAY GULF SOUND STRAIT"],
    ["Horse colors", "CHESTNUT DUN PALOMINO ROAN"],
    ["Nuts", "ALMOND CASHEW PECAN WALNUT"],
    ["In good health", "FIT HALE HEARTY ROBUST"],
  ],
  [
    ["Ice ___", "AGE BERG CAP CUBE"],
    ["Off-white", "BONE CREAM ECRU IVORY"],
    ["Solid shapes", "CONE CYLINDER PYRAMID SPHERE"],
    ["Traffic ___", "JAM LIGHT SIGN TICKET"],
  ],
  [
    ["Wind instruments", "FLUTE HORN OBOE RECORDER"],
    ["Drinking glasses", "COUPE HIGHBALL SNIFTER TUMBLER"],
    ["Parts of a car", "BUMPER HOOD TRUNK WINDSHIELD"],
    ["Parts of a tree", "BARK BRANCH LEAF ROOT"],
  ],
  [
    ["Poker moves", "BET CALL CHECK RAISE"],
    ["Cooking steps", "FOLD SIMMER STIR WHISK"],
    ["Defeat", "BEAT BEST ROUT TROUNCE"],
    ["Patterns", "GINGHAM PAISLEY PLAID STRIPE"],
  ],
  [
    ["Around a computer", "KEYBOARD MONITOR MOUSE PRINTER"],
    ["Rodents", "GERBIL HAMSTER RAT VOLE"],
    ["Lizards", "CHAMELEON GECKO IGUANA SKINK"],
    ["Instruments", "BANJO CELLO HARP PIANO"],
  ],
  [
    ["Santa’s reindeer", "COMET CUPID DASHER VIXEN"],
    ["Cleaning brands", "AJAX DAWN PLEDGE TIDE"],
    ["Times of day", "DUSK MIDNIGHT MORNING NOON"],
    ["Promise", "GUARANTEE OATH VOW WORD"],
  ],
  [
    ["___stick", "CHOP DRUM LIP MATCH"],
    ["Cuts of meat", "BRISKET LOIN RIB SHANK"],
    ["Pasta", "ORZO PENNE ROTINI ZITI"],
    ["Cheeses", "BRIE COLBY FETA GOUDA"],
  ],
  [
    ["Seasons", "FALL SPRING SUMMER WINTER"],
    ["Lose your footing", "SLIP SPILL STUMBLE TUMBLE"],
    ["Jump", "BOUND HOP LEAP VAULT"],
    ["At the bank", "DEPOSIT LOAN SAFE TELLER"],
  ],
  [
    ["American composers", "BERLIN COPLAND GERSHWIN PORTER"],
    ["Beers", "ALE LAGER PILSNER STOUT"],
    ["Bands named for places", "BOSTON CHICAGO EUROPE KANSAS"],
    ["Texas cities", "AUSTIN DALLAS IRVING WACO"],
  ],
  [
    ["Rocks", "GRANITE MARBLE SHALE SLATE"],
    ["Trees", "ASH BIRCH ELM MAPLE"],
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
    ["Hurried", "DASHED RACED RUSHED TORE"],
    ["Hats", "BERET BOWLER FEDORA FEZ"],
    ["Athletes", "GOLFER GYMNAST SPRINTER SWIMMER"],
  ],
];
