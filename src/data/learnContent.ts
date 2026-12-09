import { RuleLesson, TacticsChapter } from '../types/chess';

export const BASIC_RULES: RuleLesson[] = [
  {
    id: 'rule-pawn',
    title: 'Pawn Movement & Captures',
    subtitle: 'Value: 1 Point · Walks straight, cuts diagonally',
    fen: '4k3/8/8/8/3p4/8/4P3/4K3 w - - 0 1',
    highlightSquares: ['e2'],
    targetSquares: ['e3', 'e4', 'd3'],
    demoMove: { from: 'e2', to: 'e4' },
    description:
      'Think of Pawns as your front-line soldiers. A Pawn walks straight ahead 1 square at a time—and only on its very first move, it has extra energy so it can jump 2 squares! But remember one funny rule: a Pawn captures diagonally forward, not straight.',
    keyPoints: [
      'A Pawn can NEVER walk backwards. Once you push a pawn, it cannot come back—so think before pushing!',
      'If an enemy piece stands directly in front of your Pawn, your Pawn gets blocked like traffic.',
      'Push your central pawns (e2 and d2) first so your Bishops and Queen get open roads.',
    ],
    possibilityA:
      'Suppose you push e2 to e4 and your opponent leaves a pawn on d5. Now your pawn can capture diagonally! Keep your pawns connected in diagonal chains so they guard each other.',
    possibilityB:
      'What if the opponent puts a pawn directly on e5 right in front of your e4 pawn? Both pawns get locked! Don’t worry—use your Knights or push the neighbouring pawn (d4 or f4) to attack from the side.',
  },
  {
    id: 'rule-knight',
    title: 'Knight (The L-Jump)',
    subtitle: 'Value: 3 Points · Only piece that jumps over others',
    fen: '4k3/8/8/8/3N4/8/8/4K3 w - - 0 1',
    highlightSquares: ['d4'],
    targetSquares: ['c6', 'e6', 'f5', 'f3', 'e2', 'c2', 'b3', 'b5'],
    demoMove: { from: 'd4', to: 'f5' },
    description:
      'The Knight (Ghoda) moves in an "L" shape: 2 squares straight and 1 square to the side. Even if the board is super crowded with pawns, the Knight is the ONLY piece that can hop straight over other pieces!',
    keyPoints: [
      'Notice the colour trick: if your Knight stands on a white square, its next jump ALWAYS lands on a dark square!',
      'Keep your Knight near the middle of the board (like c3, f3, d4, e5)—in the corner it only controls 2 squares.',
      'Nobody can put a piece in between to block a Knight check—that is why Knight Forks are so deadly!',
    ],
    possibilityA:
      'Suppose your Knight jumps toward the center on f5 or d5. Your opponent cannot easily chase it away with pawns, and it peeks at 8 different squares—ready for a double attack!',
    possibilityB:
      'What if your opponent attacks your Knight with a pawn? Simply jump to another central outpost or trade it off for their strong Bishop. Never let a Knight sit stuck on the edge of the board.',
  },
  {
    id: 'rule-bishop',
    title: 'Bishop (Diagonal Sniper)',
    subtitle: 'Value: 3 Points · Long-range diagonal sniper',
    fen: '4k3/8/8/8/3B4/8/8/4K3 w - - 0 1',
    highlightSquares: ['d4'],
    targetSquares: ['a7', 'b6', 'c5', 'e3', 'f2', 'g1', 'a1', 'b2', 'c3', 'e5', 'f6', 'g7', 'h8'],
    demoMove: { from: 'd4', to: 'g7' },
    description:
      'The Bishop (Oont) slides diagonally across as many empty squares as you want. You get two Bishops: one lives on light squares forever, and the other lives on dark squares forever.',
    keyPoints: [
      'Never trap your own Bishop behind your own pawns! Push center pawns first so both Bishops see long diagonals.',
      'Two Bishops working together ("Bishop Pair") cover both square colours and dominate open boards.',
      'A Bishop sitting quietly on b3 or c4 often points straight at the weak f7 square near the opponent’s King.',
    ],
    possibilityA:
      'Suppose the center opens up and pawns get traded. Your Bishops suddenly become long-range laser beams hitting both sides of the board at once!',
    possibilityB:
      'What if the center is completely locked with pawns? Put your Bishop outside the pawn chain (like f4 or g5 before playing e3) so it stays active instead of sleeping behind pawns.',
  },
  {
    id: 'rule-rook',
    title: 'Rook (Castle Tower)',
    subtitle: 'Value: 5 Points · Straight power on open lanes',
    fen: '4k3/8/8/8/3R4/8/8/4K3 w - - 0 1',
    highlightSquares: ['d4'],
    targetSquares: ['d1', 'd2', 'd3', 'd5', 'd6', 'd7', 'd8', 'a4', 'b4', 'c4', 'e4', 'f4', 'g4', 'h4'],
    demoMove: { from: 'd4', to: 'd8' },
    description:
      'The Rook (Haathi) charges in straight lines—up, down, left, or right—for any number of empty squares. It is worth 5 points, which makes it much stronger than a Knight or Bishop!',
    keyPoints: [
      'Rooks hate closed lanes full of pawns. Always park them on open lanes (files with zero pawns).',
      'Connect both your Rooks on the back row by developing minor pieces and Castling early.',
      'If a Rook breaks onto the 7th row (where enemy pawns live), it usually eats pawns for lunch!',
    ],
    possibilityA:
      'Suppose you put your Rook on an open file and double it up with your second Rook. Together they smash right into the opponent’s back rank!',
    possibilityB:
      'What if your opponent challenges the open file with their own Rook? If you are ahead, trading Rooks simplifies into an easy win; if you want to keep attacking, protect your Rook first so they have to blink.',
  },
  {
    id: 'rule-queen',
    title: 'Queen (Royal Powerhouse)',
    subtitle: 'Value: 9 Points · Moves like Rook + Bishop combined',
    fen: '4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1',
    highlightSquares: ['d4'],
    targetSquares: ['d8', 'h8', 'h4', 'g1', 'd1', 'a1', 'a4', 'a7'],
    demoMove: { from: 'd4', to: 'h4' },
    description:
      'The Queen (Wazir) is your superstar—worth 9 points! She combines the straight power of a Rook and the diagonal sniping of a Bishop.',
    keyPoints: [
      'Big rookie mistake: bringing the Queen out in the first 3 moves! Your opponent will chase her with Knights and Bishops while getting free development.',
      'Bring out Knights and Bishops first, castle your King, and THEN bring the Queen into battle.',
      'Always double-check before moving your Queen that she isn’t stepping onto a square guarded by a hidden pawn or Bishop.',
    ],
    possibilityA:
      'Suppose you keep your Queen patient until move 7 or 8, and then bring her in toward an exposed King. She works smoothly with your Knights and Bishops for instant checkmate threats!',
    possibilityB:
      'What if your opponent brings THEIR Queen out on move 2 or 3? Don’t panic! Attack their Queen with your Knights (Nc3, Nf3) or pawns—you gain free development every time their Queen has to run.',
  },
  {
    id: 'rule-king-castling',
    title: 'King & Castling Rules (When You Can & Cannot)',
    subtitle: 'Special Move · Tuck your King safe & wake up your Rook',
    fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1',
    highlightSquares: ['e1', 'h1', 'a1'],
    targetSquares: ['g1', 'c1'],
    demoMove: { from: 'e1', to: 'g1' },
    description:
      'The King (Raja) moves 1 square in any direction. Once per game, you get a special safety move called Castling: your King jumps 2 squares toward a Rook, and that Rook jumps right over the King! It solves two problems in one move—your King hides safely in the corner, and your Rook joins the game.',
    keyPoints: [
      'WHEN YOU CAN CASTLE: Neither the King nor that Rook has moved yet, and all squares between them are completely empty.',
      'WHEN YOU CANNOT CASTLE (Rule 1): You are currently in Check! You cannot escape check by castling.',
      'WHEN YOU CANNOT CASTLE (Rule 2): Any square your King passes over OR lands on is being attacked by an enemy piece.',
    ],
    possibilityA:
      'Suppose you castle Kingside (e1 to g1) before move 10. Your King sits safely behind three pawns, while your Rook slides to f1/e1 ready to control the center!',
    possibilityB:
      'What if an enemy Bishop is cutting across f1 so you cannot castle Kingside right now? Either block that diagonal with a pawn/piece, trade the Bishop off, or castle Queenside (e1 to c1) where the lane is safe!',
  },
  {
    id: 'rule-en-passant',
    title: 'En Passant (Live 2-Move Rule)',
    subtitle: 'Special Pawn Capture · Play both moves right here!',
    fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1',
    highlightSquares: ['d7', 'e5'],
    targetSquares: ['d5', 'd6'],
    setupMove: {
      from: 'd7',
      to: 'd5',
      caption: 'Step 1: Watch Black push d7 two squares to d5, landing right next to your e5 Pawn!',
    },
    demoMove: { from: 'e5', to: 'd6' },
    description:
      'Suppose your White Pawn already crossed into Black’s half on e5. Now Black tries to sneak their d7 pawn past you by jumping 2 squares to d5! Chess has a cool fairness rule called En Passant: on the VERY NEXT turn, you can capture that d5 pawn diagonally behind it (moving e5 to d6) as if it had only stepped 1 square!',
    keyPoints: [
      'First click "Step 1: Watch Opponent Push" (or move d7 to d5), then immediately slide your e5 pawn to d6!',
      'It ONLY works on the very next turn right after their 2-square pawn push. If you play any other move first, you lose the right!',
      'This rule prevents pawns from sneaking past enemy pawns safely.',
    ],
    possibilityA:
      'If you spot En Passant immediately, you cut their sneaky pawn right off the board and open up lines toward their King!',
    possibilityB:
      'What if capturing En Passant opens a line against your own King or loses a better tactic? You do NOT have to take En Passant—it is optional! Always check if keeping your pawn on e5 is stronger.',
  },
  {
    id: 'rule-promotion',
    title: 'Pawn Promotion',
    subtitle: 'Special Rule · Any Pawn reaching the end becomes a Queen!',
    fen: '4k3/1P6/8/8/8/8/8/4K3 w - - 0 1',
    highlightSquares: ['b7'],
    targetSquares: ['b8'],
    demoMove: { from: 'b7', to: 'b8', promotion: 'q' },
    description:
      'A tiny 1-point Pawn has a huge dream: if it marches all the way to the 8th row (or 1st row for Black), it instantly transforms into a brand-new Queen, Rook, Bishop, or Knight! You can even have 2 or 3 Queens on the board at the same time.',
    keyPoints: [
      '95% of the time, choose a Queen (9 points) because she is the strongest piece.',
      'Be careful! Sometimes promoting to a Queen accidentally causes Stalemate—in that rare case, choose a Rook!',
      'Sometimes promoting to a Knight wins instantly because a Knight delivers a shocking checkmate or Royal Fork.',
    ],
    possibilityA:
      'Suppose your Pawn reaches the 8th rank and promotes to a Queen with Check. Now you have overwhelming firepower to force checkmate!',
    possibilityB:
      'What if the opponent puts their Rook or Queen right in front of your pawn to stop promotion? Don’t rush—bring your King or another piece up to support the square first, then push!',
  },
  {
    id: 'rule-check-mate-stalemate',
    title: 'Check, Checkmate & Stalemate',
    subtitle: 'Win vs Draw · Never throw away a winning game!',
    fen: '6k1/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    highlightSquares: ['f7', 'g8'],
    targetSquares: ['g7'],
    demoMove: { from: 'f7', to: 'g7' },
    description:
      'Check means the King is under attack right now. Checkmate means the King is in check AND has zero legal ways to escape—game over, you win! Stalemate is the heartbreak trap when winning: the opponent’s King is NOT in check, yet they have ZERO legal moves left. By chess rules, Stalemate is an instant DRAW!',
    keyPoints: [
      'Remember ABC to get out of Check: A = Avoid (move King), B = Block with a piece, C = Capture the attacker.',
      'Avoid Stalemate when you are winning big: BEFORE every move, make sure every move either gives Check OR leaves the opponent King at least one safe square.',
      'Look at this board: play Qf7 to g7 for instant Checkmate! Warning: if you played Qf7 to f6 instead, Black would have zero legal moves without check—an instant Stalemate draw!',
    ],
    possibilityA:
      'You keep checking the King or leave it breathing room while bringing up your helper piece—easy, clean Checkmate!',
    possibilityB:
      'What if YOU are losing badly with only your King left? Look for Stalemate tricks! Hide your King in a corner or sacrifice your last piece so you end up with zero legal moves and save a Draw!',
  },
];

export const TACTICS_CHAPTERS: TacticsChapter[] = [
  // CHAPTER 1
  {
    id: 'ch-1',
    number: 1,
    level: 'Beginner',
    title: 'How to Start Any Game Without Mistakes',
    subtitle: 'Center control, fast piece development & early Castling',
    description:
      'Learn how to start every chess match with confidence—avoid early Queen traps and get all your pieces active fast.',
    coachTip:
      'Follow the simple 1-2-3 Opening Rule: 1) Put a pawn in the center (e4 or d4). 2) Bring your Knights out BEFORE Bishops. 3) Castle your King safe before move 10!',
    storyGuide:
      'Think of the opening like getting your cricket team onto the field! The center squares (e4, d4, e5, d5) are the pitch. If you push a center pawn on move 1, then bring out your Knights and Bishops toward the center, every piece helps control the pitch. Many beginners make one huge mistake: they bring their Queen out on move 2 hoping for a quick win, or push random side pawns like a3 and h3. Then their opponent simply develops Knights to chase that Queen around, getting 3–4 pieces into the game for free!',
    possibilityA: {
      title: 'Possibility A: Your opponent gets greedy or moves the Queen early',
      explanation:
        'Suppose your opponent brings their Queen out on move 2 or grabs a side pawn instead of developing. Don’t panic! Calmly attack their Queen with your Knights (like Nc3 or Nf3) or protect your pawn naturally. Every time their Queen has to run away, one more of your pieces enters the game for free!',
    },
    possibilityB: {
      title: 'Possibility B: Your opponent plays solid normal moves',
      explanation:
        'What if your opponent also pushes e5, develops Knights, and castles? No problem at all! You now have an equal, rock-solid position with a safe King, connected Rooks, and zero weaknesses—ready to hunt for tactics in the middle game!',
    },
    keyRules: [
      'Control the middle 4 squares (e4, d4, e5, d5) right from Move 1.',
      'Develop Knights before Bishops—Knights love c3, f3, c6, f6.',
      'Never move the same piece twice in the opening unless forced or winning material.',
      'Castle early (usually by move 7–10) to tuck your King safely away from the open middle.',
    ],
    puzzles: [
      {
        id: 'puz-1-1',
        chapterId: 'ch-1',
        title: 'Chase the Early Queen!',
        concept: 'Punish Early Queen',
        fen: 'rnb1kbnr/pppp1ppp/8/4p2q/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 3',
        playerColor: 'w',
        solution: ['b1c3'],
        hintSquare: 'b1',
        hintText: 'Wait—check if your e4 pawn is guarded! Bring your Queenside Knight out to guard e4 and build your lead.',
        explanation:
          'Nice! Nc3 protects your e4 pawn AND brings a Knight straight into the game. On the next move you can play Nf3 and chase Black’s Queen away with a huge lead in development!',
      },
      {
        id: 'puz-1-2',
        chapterId: 'ch-1',
        title: 'King Safety First (Castle Now!)',
        concept: 'Castling Safety',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 5',
        playerColor: 'w',
        solution: ['e1g1'],
        hintSquare: 'e1',
        hintText: 'Look at your King on e1—both Knights and your Bishop are already out. Tuck your King safe on g1!',
        explanation:
          'Smart! Castling (O-O) hides your King behind the pawns AND brings your h1 Rook toward the center.',
      },
      {
        id: 'puz-1-3',
        chapterId: 'ch-1',
        title: 'Punish Uncastled Center King',
        concept: 'Open Center Strike',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/4p3/1bB1P3/2N2N2/PPPP1PPP/R1BQ1RK1 b kq - 5 5',
        playerColor: 'b',
        solution: ['e8g8'],
        hintSquare: 'e8',
        hintText: 'White already castled! Do not leave your Black King stuck in the center—castle right now.',
        explanation:
          'Great instinct! Whenever your opponent has castled and the middle can open up, castle immediately (O-O) so your King stays 100% safe.',
      },
      {
        id: 'puz-1-4',
        chapterId: 'ch-1',
        title: 'Grab the Free Center Pawn',
        concept: 'Center Domination',
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
        playerColor: 'w',
        solution: ['f1b5'],
        hintSquare: 'f1',
        hintText: 'Your Knight attacks e5, and Black guarded it with Nc6. Bring out your Bishop to pressure the defender!',
        explanation:
          'Spot on! Bb5 (the Ruy Lopez) develops your Bishop fast and puts pressure on the Knight guarding e5.',
      },
    ],
  },

  // CHAPTER 2
  {
    id: 'ch-2',
    number: 2,
    level: 'Beginner',
    title: 'Double Attacks & Forks (Ek Teer Se Do Shikaar)',
    subtitle: 'Attack two pieces at the exact same time',
    description:
      'Master the deadliest weapon in club chess—making one piece threaten two valuable targets in a single move.',
    coachTip:
      'Suppose your Knight jumps in and attacks BOTH their King and their Queen at once! Since the King MUST move out of check, you win the Queen for free on the very next move!',
    storyGuide:
      'Imagine throwing one stone and hitting two mangoes at once—that is a Fork ("Ek Teer Se Do Shikaar")! Why do Forks work so well? Because your opponent can only move ONE piece per turn! If your Knight, Pawn, or Queen attacks two high-value enemy pieces (or gives Check while attacking a Rook or Queen), your opponent can only save one—and you happily take the other. Knights are the scariest forkers because nobody can block a Knight check!',
    possibilityA: {
      title: 'Possibility A: Opponent misses the Fork square',
      explanation:
        'Suppose you spot two undefended enemy pieces (or the King and Queen) sitting on squares of the same colour. You jump your Knight right between them! Even if your Knight itself gets captured? Wait—always check if the fork square is guarded by a pawn first! If it is safe, your opponent must rescue the King and lose the other piece!',
    },
    possibilityB: {
      title: 'Possibility B: Opponent guards the Fork square just in time',
      explanation:
        'What if the opponent spots your idea and protects the fork square? No tension at all! Because they had to pull a piece back to defend, your Knight or Queen stays active and you can switch your attack to the other wing!',
    },
    keyRules: [
      'Always notice when two enemy pieces stand on the SAME colour—a Knight loves forking them!',
      'A Royal Fork attacks the King AND the Queen at the exact same time.',
      'Even a tiny 1-point Pawn can fork a Knight and a Bishop at the same time ("Pawn Fork").',
      'Before playing a Fork, check once: can an enemy pawn or piece simply capture my forking piece?',
    ],
    puzzles: [
      {
        id: 'puz-2-1',
        chapterId: 'ch-2',
        title: 'The Classic Royal Fork',
        concept: 'Knight Fork (King + Queen)',
        fen: '4k3/4q3/8/3N4/8/8/8/6K1 w - - 0 1',
        playerColor: 'w',
        solution: ['d5c7'],
        hintSquare: 'd5',
        hintText: 'Look at e8 (King) and e7 (Queen)—which square lets your Knight attack BOTH at the exact same time?',
        explanation:
          'Boom! Nc7+ forks both the Black King on e8 and the Queen on e7! Black has to move the King, and you take their Queen for free!',
      },
      {
        id: 'puz-2-2',
        chapterId: 'ch-2',
        title: 'Knight Fork on f7 (Win the Rook)',
        concept: 'Family / Corner Fork',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 4 5',
        playerColor: 'w',
        solution: ['g5f7'],
        hintSquare: 'g5',
        hintText: 'Your Knight on g5 and Bishop on c4 both stare at f7! Capture on f7 to fork Black’s Queen and Rook.',
        explanation:
          'Bulls-eye! Nxf7 forks the Queen on d8 and the Rook on h8—and Black’s King cannot take your Knight because your Bishop on c4 protects f7!',
      },
      {
        id: 'puz-2-3',
        chapterId: 'ch-2',
        title: 'The Sneaky Pawn Fork',
        concept: 'Pawn Fork',
        fen: '4k3/8/8/2n1b3/8/3P4/8/4K3 w - - 0 1',
        playerColor: 'w',
        solution: ['d3d4'],
        hintSquare: 'd3',
        hintText: 'Both the Knight on c5 and Bishop on e5 stand on the 5th row—push your d-pawn forward to trap one!',
        explanation:
          'Clean! Playing d3 to d4 attacks BOTH the Knight and Bishop with a 1-point pawn. Black can only save one!',
      },
      {
        id: 'puz-2-4',
        chapterId: 'ch-2',
        title: 'Queen Double Attack (Check + Win Rook)',
        concept: 'Queen Fork',
        fen: 'r3k3/8/8/8/3Q4/8/8/4K3 w - - 0 1',
        playerColor: 'w',
        solution: ['d4a4'],
        hintSquare: 'd4',
        hintText: 'Look along the 4th row and the a4-e8 diagonal! Where can your Queen give Check AND attack the a8 Rook?',
        explanation:
          'Super sharp! Qa4+ checks the King on e8 along the diagonal while aiming straight up the a-file at the Rook on a8!',
      },
    ],
  },

  // CHAPTER 3
  {
    id: 'ch-3',
    number: 3,
    level: 'Intermediate',
    title: 'Pins & Skewers (Locking Opponent’s Pieces)',
    subtitle: 'Freeze enemy pieces like glue—or pierce straight through them',
    description:
      'Use Bishops, Rooks, and Queens to freeze enemy defenders in a straight line and pile up pressure until they crack.',
    coachTip:
      'A Pin means your opponent’s piece is stuck like glue—if they move it, the King or Queen right behind it gets attacked! And once a piece is pinned, attack it AGAIN with a pawn or Knight!',
    storyGuide:
      'Suppose a Black Knight stands on f6 right in front of Black’s Queen on d8, and you bring your Bishop to g5. Now that Knight is STUCK like glue! If it tries to jump away, you capture Black’s Queen for free! That is called a Pin. Even better: what is a Skewer? A Skewer is like a reverse Pin—you attack the BIGGER piece in front (like their King or Queen), so they MUST move it away, leaving the Rook or Queen right behind it completely naked for you to grab!',
    possibilityA: {
      title: 'Possibility A: Opponent leaves the pinned piece alone',
      explanation:
        'Suppose you pin their Knight against their King or Queen, and they ignore it. Remember the Golden Rule of Pins: "PP on the PP" — Put Pressure on the Pinned Piece! Bring a second attacker (like a Knight to d5 or a pawn push) and win the frozen piece cleanly!',
    },
    possibilityB: {
      title: 'Possibility B: Opponent breaks the pin with a pawn push (like ...h6)',
      explanation:
        'What if they push a pawn (like h6) to kick your pinning Bishop? Don’t just drop back automatically—if the pawn push weakens their King or they forgot the piece behind is undefended, check if you can capture or stay on the diagonal (Bh4) keeping the glue tight!',
    },
    keyRules: [
      'Absolute Pin: Pinning a piece directly in front of the KING—it is literally illegal to move!',
      'Relative Pin: Pinning a piece in front of a Queen or Rook—they CAN move it, but they lose the big piece behind!',
      'Put Pressure on the Pinned Piece: attack a frozen piece with a second attacker (especially a cheap pawn!).',
      'A Skewer hits the high-value piece FIRST, forcing it to run away and expose the piece behind.',
    ],
    puzzles: [
      {
        id: 'puz-3-1',
        chapterId: 'ch-3',
        title: 'The Royal Rook Skewer',
        concept: 'Rook Skewer',
        fen: '4q3/8/4k3/8/8/8/R7/1K6 w - - 0 1',
        playerColor: 'w',
        solution: ['a2e2'],
        hintSquare: 'a2',
        hintText: 'Black’s King (e6) and Queen (e8) stand on the exact same e-file! Slide your Rook onto e2 to skewer them.',
        explanation:
          'Boom! Re2+ puts Black’s King in Check—so the King MUST run away, leaving the Queen on e8 completely free for you to take!',
      },
      {
        id: 'puz-3-2',
        chapterId: 'ch-3',
        title: 'Bishop Skewer on the Diagonal',
        concept: 'Bishop Skewer',
        fen: '6q1/8/4k3/8/8/8/8/K4B2 w - - 0 1',
        playerColor: 'w',
        solution: ['f1c4'],
        hintSquare: 'f1',
        hintText: 'Black’s King (e6) and Queen (g8) sit on the exact same light-square diagonal! Slide your Bishop onto c4 with Check.',
        explanation:
          'Brilliant! Bc4+ puts the King in Check along the a2-g8 diagonal! Black’s King MUST step aside, and on the very next move you capture their Queen on g8 for free!',
      },
      {
        id: 'puz-3-3',
        chapterId: 'ch-3',
        title: 'Pile Up on the Pinned Knight',
        concept: 'Attack the Pinned Piece',
        fen: 'r2qkb1r/ppp2ppp/2np1n2/4p1B1/2B1P3/2N5/PPPP1PPP/R2QK2R w KQkq - 0 6',
        playerColor: 'w',
        solution: ['c3d5'],
        hintSquare: 'c3',
        hintText: 'Black’s f6 Knight is pinned to the d8 Queen by your g5 Bishop! Jump your c3 Knight forward to pile up on f6.',
        explanation:
          'Textbook! Nd5 hits the pinned f6 Knight a second time. Because the Knight is stuck guarding the Queen, Black is in huge trouble!',
      },
      {
        id: 'puz-3-4',
        chapterId: 'ch-3',
        title: 'Attack the Pinned Rook',
        concept: 'Pin to the King',
        fen: '4k3/4r3/8/8/8/8/1B6/4RK2 w - - 0 1',
        playerColor: 'w',
        solution: ['b2a3'],
        hintSquare: 'b2',
        hintText: 'Black’s Rook on e7 is frozen like glue in front of their King! Bring your Bishop onto a3 to attack the pinned Rook again.',
        explanation:
          'Clinical! Ba3 puts a second attacker on the pinned e7 Rook. Since the Rook cannot leave the e-file without exposing the King, Black loses the Rook!',
      },
    ],
  },

  // CHAPTER 4
  {
    id: 'ch-4',
    number: 4,
    level: 'Intermediate',
    title: 'Surprise Attacks (Discovered Attack & Double Check)',
    subtitle: 'Move one piece away to unleash a hidden sniper behind it',
    description:
      'Set up deadly ambushes where moving your front piece reveals a hidden Check or attack on the enemy Queen.',
    coachTip:
      'Think of a Discovered Attack like stepping aside so a hidden sniper behind you can shoot! And if BOTH your moving piece AND the hidden piece give Check at the same time, that is a Double Check—the King MUST run!',
    storyGuide:
      'Suppose your Rook sits on e1, your Knight sits right in front of it on e5, and Black’s King sits on e8. Right now the Rook is blocked by your own Knight. What happens when your Knight jumps away—say to c6 or g6 attacking Black’s Queen? Suddenly your hidden Rook on e1 screams "CHECK!" at the Black King! Because Black MUST save their King from the Rook, your Knight takes their Queen completely free on the next move!',
    possibilityA: {
      title: 'Possibility A: You unlock a Double Check',
      explanation:
        'Suppose you move your front piece so it ALSO gives Check while revealing Check from the Rook or Bishop behind it. This is called a Double Check! Your opponent CANNOT capture both pieces and CANNOT block both lines—their ONLY legal option is to move the King!',
    },
    possibilityB: {
      title: 'Possibility B: Opponent moves off the danger line early',
      explanation:
        'What if your opponent notices your Rook lining up behind your Knight and moves their King or Queen out of the line? Smart! Look if you already gained space or if another piece sits undefended on the board—the threat alone often wins you a tempo!',
    },
    keyRules: [
      'Line up your Rook or Queen behind your own Knight or Bishop facing the enemy King or Queen.',
      'When the front piece moves WITH CHECK, the opponent has zero time to rescue their Queen!',
      'In a Double Check, you can NEVER block or capture—only the King can move.',
      'Check if your opponent has lined up a Discovered Attack against YOU before capturing pawns!',
    ],
    puzzles: [
      {
        id: 'puz-4-1',
        chapterId: 'ch-4',
        title: 'Discovered Check Wins the Queen!',
        concept: 'Discovered Check',
        fen: '4k3/1q6/8/4N3/8/8/8/4R1K1 w - - 0 1',
        playerColor: 'w',
        solution: ['e5c6'],
        hintSquare: 'e5',
        hintText: 'Your Rook on e1 is lined up with Black’s King on e8! Jump your Knight away to attack the Queen on b7 with Check.',
        explanation:
          'Boom! Nc6+ reveals Check from the e1 Rook while attacking the Queen on b7! Black has to get out of check, and next move you capture their Queen for free!',
      },
      {
        id: 'puz-4-2',
        chapterId: 'ch-4',
        title: 'Bishop Ambush Wins the Queen!',
        concept: 'Discovered + Double Check',
        fen: '4k3/8/8/1P6/q3B3/8/8/4R1K1 w - - 0 1',
        playerColor: 'w',
        solution: ['e4c6'],
        hintSquare: 'e4',
        hintText: 'Your e1 Rook lines up straight at Black’s King! Slide your e4 Bishop onto c6 (protected by your b5 pawn) to reveal Check AND attack the a4 Queen!',
        explanation:
          'Boom! Bc6+ creates a Double Check from your Bishop AND hidden e1 Rook while attacking Black’s Queen on a4! Black’s King MUST run away, and you grab their Queen next move!',
      },
      {
        id: 'puz-4-3',
        chapterId: 'ch-4',
        title: 'Double Check Checkmate!',
        concept: 'Double Check Mate',
        fen: '1rkq4/1p6/8/8/2N5/8/8/2R3K1 w - - 0 1',
        playerColor: 'w',
        solution: ['c4b6'],
        hintSquare: 'c4',
        hintText: 'Your Rook on c1 stares straight at Black’s King on c8! Jump your Knight to b6 so BOTH your Knight AND Rook give Check at once!',
        explanation:
          'Unstoppable Double Check Checkmate! Nb6# checks the King with BOTH the Knight and the revealed c1 Rook—and all escape squares are sealed!',
      },
      {
        id: 'puz-4-4',
        chapterId: 'ch-4',
        title: 'Hidden Rook Snipes the King (Win the Queen!)',
        concept: 'Discovered Attack',
        fen: '4r1k1/2p5/8/3pb3/1Q6/8/8/4K3 b - - 0 1',
        playerColor: 'b',
        solution: ['e5d6'],
        hintSquare: 'e5',
        hintText: 'Your e8 Rook sits directly behind your e5 Bishop facing White’s King! Pull your Bishop back to d6 to give Check AND attack White’s Queen!',
        explanation:
          'Deadly Discovered Attack! Bd6+ opens Check from your e8 Rook while attacking White’s Queen on b4 (guarded by c7). Even if White blocks with Qe4, your d5 pawn takes it—you win the Queen!',
      },
    ],
  },

  // CHAPTER 5
  {
    id: 'ch-5',
    number: 5,
    level: 'Intermediate',
    title: 'How to Think 3 Moves Ahead ("Aage Ka Move Kaise Soche")',
    subtitle: 'The simple 3-question checklist before every single move',
    description:
      'Stop playing random hope-chess! Use this effortless 3-question habit to see 3 moves into the future without headache.',
    coachTip:
      'Before touching ANY piece, pause 5 seconds and ask 3 questions: 1) Can I give Check? 2) Can I Capture something good? 3) If I play this move, what is my opponent’s best reply?',
    storyGuide:
      'People think Grandmasters calculate 20 moves deep on every turn—false! Even Grandmasters use a simple checklist called CCA (Checks, Captures, Attacks). Why Checks first? Because Checks force your opponent to respond—their reply is super easy to predict 2 or 3 moves ahead! And right BEFORE you let go of your piece, always do one "Blunder Check": if I move here, did I leave my Queen or Rook unguarded? That one 3-second habit will instantly jump your rating by 300+ points!',
    possibilityA: {
      title: 'Possibility A: Your Check or Capture forces only 1 legal reply',
      explanation:
        'Suppose you see a Check, and the opponent only has ONE square to run to (or must recapture with one piece). Because their reply is 100% forced, it becomes super easy to see Move 2 and Move 3 in your head before playing Move 1!',
    },
    possibilityB: {
      title: 'Possibility B: There are no winning Checks or Captures right now',
      explanation:
        'What if no Check or Capture wins anything? Don’t force a fake attack! Switch to improving your worst sleeping piece (like bringing a Rook to the center) AND always ask: "What is my opponent threatening right now?" Stop their plan first!',
    },
    keyRules: [
      'Question 1: Do I have a Check? Checks force the opponent and are easiest to calculate.',
      'Question 2: Do I have a Capture or big Threat?',
      'Question 3 (Safety Check): What will my opponent play right after I make this move?',
      'Never stop calculating right after YOUR move—always look at the opponent’s strongest reply!',
    ],
    puzzles: [
      {
        id: 'puz-5-1',
        chapterId: 'ch-5',
        title: 'Calculate Check → Capture → Mate!',
        concept: '3-Move Calculation',
        fen: '6k1/5ppp/8/8/8/8/4Q3/4R1K1 w - - 0 1',
        playerColor: 'w',
        solution: ['e2e8'],
        hintSquare: 'e2',
        hintText: 'Question 1: Can you give Check? Check the back row—is e8 guarded?',
        explanation:
          'Easy 1-second scan! Qe8# is an immediate Back-Rank Checkmate because Black’s own pawns trapped their King on g8!',
      },
      {
        id: 'puz-5-2',
        chapterId: 'ch-5',
        title: 'See 2 Moves Ahead: Queen Sac & Mate!',
        concept: 'Forcing 2-Move Sequence',
        fen: '3r2k1/5ppp/8/8/8/4Q3/5PPP/4R1K1 w - - 0 1',
        playerColor: 'w',
        solution: ['e3e8', 'd8e8', 'e1e8'],
        hintSquare: 'e3',
        hintText: 'Count 2 moves ahead: Qe8+ forces Rxe8 (their ONLY move!), and then your e1 Rook slides up for Checkmate!',
        explanation:
          'Pure beauty! 1.Qe8+! Rxe8 2.Rxe8# — because Black had only ONE legal reply, you could see the checkmate 2 moves in advance!',
      },
      {
        id: 'puz-5-3',
        chapterId: 'ch-5',
        title: 'Attraction Sacrifice (3 Moves Ahead)',
        concept: 'Calculate Forced Moves',
        fen: '3r2k1/5ppp/8/8/2Q5/8/5PPP/3R2K1 w - - 0 1',
        playerColor: 'w',
        solution: ['d1d8'],
        hintSquare: 'd1',
        hintText: 'Look at the d-file! Is Black’s Rook on d8 guarded by anything?',
        explanation:
          'Boom! Rxd8# is instant Checkmate! Always check if a piece on the back row is actually defended before thinking it’s safe.',
      },
      {
        id: 'puz-5-4',
        chapterId: 'ch-5',
        title: 'Spotting the Opponent’s Threat First',
        concept: 'Defense First',
        fen: '6k1/5ppp/8/8/8/8/4qPPP/4R1K1 w - - 0 1',
        playerColor: 'w',
        solution: ['e1e2'],
        hintSquare: 'e1',
        hintText: 'Black’s Queen just jumped to e2 threatening Qxe1#! Look at your Rook on e1—check what is completely undefended!',
        explanation:
          'Yes! Before pushing any pawn, notice Black left their Queen undefended on e2—Rxe2 wins a whole Queen for free!',
      },
    ],
  },

  // CHAPTER 6
  {
    id: 'ch-6',
    number: 6,
    level: 'Intermediate',
    title: 'Counting Attackers vs. Defenders (Never Lose Free Pieces)',
    subtitle: 'Do simple math before capturing on any square',
    description:
      'Stop guessing who wins a messy capture pile! Count attackers, count defenders, and check piece values first.',
    coachTip:
      'Here is a 5-second trick: suppose 3 pieces attack d5 and only 2 defend d5. Usually the side with MORE attackers wins—UNLESS the defenders are cheaper pieces (like a 1-point Pawn)!',
    storyGuide:
      'Have you ever captured a pawn on d5 thinking "Yes, 1 free pawn!" and two moves later you realize you lost your Knight or Queen in the trade? That happens when we forget to count! Before clicking on a capture, count two things: 1) How many pieces are attacking that square? 2) How many pieces are defending it? AND always attack with your CHEAPEST piece first (Pawn before Knight, Knight before Rook, Queen LAST!).',
    possibilityA: {
      title: 'Possibility A: Attackers outnumber Defenders (or values favour you)',
      explanation:
        'Suppose 2 of your pieces attack their Knight (worth 3) and only 1 of theirs guards it. Capture first with your cheaper piece—after the trades finish, you end up a full piece ahead!',
    },
    possibilityB: {
      title: 'Possibility B: Defenders match your Attackers',
      explanation:
        'What if 2 defend and only 2 attack? Don’t start the trade yet! Bring ONE MORE attacker (or chase away one of their defenders first!) so the math turns in your favour.',
    },
    keyRules: [
      'Piece Values: Pawn = 1, Knight = 3, Bishop = 3, Rook = 5, Queen = 9.',
      'Capture with your CHEAPEST piece first—never send your Queen in first to grab a guarded pawn!',
      'Count carefully: Attackers >= Defenders + 1 usually wins the square.',
      'Check if a defender is PINNED—a pinned defender counts as ZERO defenders!',
    ],
    puzzles: [
      {
        id: 'puz-6-1',
        chapterId: 'ch-6',
        title: 'Attack With the Cheapest Piece First',
        concept: 'Capture Order',
        fen: '4k3/8/8/3n4/4P3/8/3R4/4K3 w - - 0 1',
        playerColor: 'w',
        solution: ['e4d5'],
        hintSquare: 'e4',
        hintText: 'You can capture the Knight on d5 with your 1-point Pawn or your 5-point Rook—always capture with your cheapest piece so your Rook stays safe!',
        explanation:
          'Smart habit! Taking with e4xd5 wins the Knight cleanly while keeping your Rook active and out of trouble.',
      },
      {
        id: 'puz-6-2',
        chapterId: 'ch-6',
        title: 'Outnumber the Defender (2 vs 1)',
        concept: 'Attackers > Defenders',
        fen: '3qk3/8/3n4/8/8/3R4/8/3QK3 w - - 0 1',
        playerColor: 'w',
        solution: ['d3d6'],
        hintSquare: 'd3',
        hintText: 'Count carefully on d6: Black’s Queen defends (1 defender), while your Rook + Queen attack (2 attackers)! If Rook takes Knight (3) and Queen recaptures, your Queen wins their Queen (9)!',
        explanation:
          'Brilliant math! Rxd6 gives up a Rook (5 points) to win a Knight (3) + Queen (9) = 12 points! Always count the full trade before capturing.',
      },
      {
        id: 'puz-6-3',
        chapterId: 'ch-6',
        title: 'Remove the Defender First!',
        concept: 'Eliminate the Guard',
        fen: '4k3/1p6/2n5/1B6/3r4/8/3R4/4K3 w - - 0 1',
        playerColor: 'w',
        solution: ['b5c6', 'b7c6', 'd2d4'],
        hintSquare: 'b5',
        hintText: 'Right now Rxd4 just trades Rooks equally because the c6 Knight guards d4. Capture the c6 Knight WITH CHECK first!',
        explanation:
          'Textbook! 1.Bxc6+! removes the ONLY defender of Black’s Rook—after 1...bxc6, 2.Rxd4 wins a full 5-point Rook completely free!',
      },
      {
        id: 'puz-6-4',
        chapterId: 'ch-6',
        title: 'Pinned Defender Cannot Defend!',
        concept: 'Pinned Guard = Zero',
        fen: '4k3/8/4n3/8/3n4/8/8/3QR1K1 w - - 0 1',
        playerColor: 'w',
        solution: ['d1d4'],
        hintSquare: 'd1',
        hintText: 'It looks like Black’s e6 Knight protects the d4 Knight—LOOK AGAIN! Your e1 Rook has pinned the e6 Knight like glue to Black’s King!',
        explanation:
          'Cold-blooded! Qxd4 wins a clean 3-point Knight! Black’s e6 Knight CANNOT recapture because moving it would expose Black’s own King to the e1 Rook!',
      },
    ],
  },

  // CHAPTER 7
  {
    id: 'ch-7',
    number: 7,
    level: 'Advanced',
    title: 'Attacking the Opponent’s King',
    subtitle: 'Spot weak shields, sac on h7, and bring the Rooks in',
    description:
      'Break open a castled King’s fortress by targeting weak pawns, sacrificing a Bishop on h7, and swinging heavy pieces into the attack.',
    coachTip:
      'When your opponent’s King hides behind g7/h7 after castling, look at two questions: 1) Is the Knight on f6 gone? 2) Do my Bishop + Knight + Queen all aim at h7? If yes, look at the famous Bxh7+ Greek Gift sacrifice!',
    storyGuide:
      'Many players get scared when the opponent castles safely behind 3 pawns (f7, g7, h7). How do you break in? Look for the weakest pawn! Usually f7 and h7 are only guarded by the King once the f6 Knight moves away. If you have a Bishop on d3, a Knight on f3, and a Queen ready to jump to h5, you can often sacrifice your Bishop on h7 (Bxh7+!), drag the naked King out into the open, follow up with Ng5+, and then Qh5! One by one, your attacking pieces join the party!',
    possibilityA: {
      title: 'Possibility A: Opponent accepts the Bishop sacrifice (Kxh7)',
      explanation:
        'Suppose they take your Bishop with Kxh7. Immediately check if you have Ng5+! If the King steps back to g8, Qh5 threatens Qh7# checkmate right away—almost impossible to defend!',
    },
    possibilityB: {
      title: 'Possibility B: Opponent moves pawns in front of their King (like h6 or g6)',
      explanation:
        'What if they push g6 or h6 to block your Bishop? Every pawn move in front of a castled King creates permanent holes! Aim your Queen and Bishop at those weak dark or light holes around their King instead.',
    },
    keyRules: [
      'A Knight on f6 is the castled King’s best bodyguard—chase it away or trade it off before attacking!',
      'Before playing the Greek Gift (Bxh7+), check: can my Knight reach g5 with Check AND can my Queen reach h5?',
      'Bring your Rooks into the attack via the 3rd rank ("Rook Lift": Re1–e3–g3)!',
      'Never attack with only 1 piece—you usually need at least 3 attacking pieces to break a castled King.',
    ],
    puzzles: [
      {
        id: 'puz-7-1',
        chapterId: 'ch-7',
        title: 'The Famous Greek Gift (Bxh7+!)',
        concept: 'Bishop Sacrifice on h7',
        fen: 'r1bq1rk1/ppp2ppp/2n1p3/3pP3/3P4/2PB1N2/PP3PPP/R1BQ1RK1 w - - 0 10',
        playerColor: 'w',
        solution: ['d3h7'],
        hintSquare: 'd3',
        hintText: 'Notice Black has NO Knight on f6 guarding h7! Your d3 Bishop, f3 Knight, and d1 Queen are all ready—crash into h7!',
        explanation:
          'Classic Greek Gift! Bxh7+! Kxh7 Ng5+ Kg8 Qh5 sets up an unstoppable attack on Black’s exposed King!',
      },
      {
        id: 'puz-7-2',
        chapterId: 'ch-7',
        title: 'Follow-Up Strike: Ng5+!',
        concept: 'Follow-Up After Bxh7+',
        fen: 'r1bq1r2/ppp2ppk/2n1p3/3pP3/3P4/2P2N2/PP3PPP/R1BQ1RK1 w - - 0 11',
        playerColor: 'w',
        solution: ['f3g5'],
        hintSquare: 'f3',
        hintText: 'Black just took your Bishop on h7! Keep the attack rolling with a Knight Check!',
        explanation:
          'Super sharp! Ng5+ forces the King back while opening the highway for your Queen on d1 to fly straight to h5!',
      },
      {
        id: 'puz-7-3',
        chapterId: 'ch-7',
        title: 'Smash the Weak f7 Square',
        concept: 'f7 Sac & Open King',
        fen: 'r1bq1rk1/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQ1RK1 w - - 6 6',
        playerColor: 'w',
        solution: ['g5f7'],
        hintSquare: 'g5',
        hintText: 'Your Knight and Bishop both hit f7! Take on f7 right now to smash Black’s castled fortress.',
        explanation:
          'Crushing! Nxf7 forks the Queen and Rook while ripping open the King’s pawn shield.',
      },
      {
        id: 'puz-7-4',
        chapterId: 'ch-7',
        title: 'Queen + Bishop Mate Battery',
        concept: 'Battery Checkmate',
        fen: 'r4rk1/ppp2p1p/2n5/8/8/2Q5/PB3PPP/R4RK1 w - - 0 1',
        playerColor: 'w',
        solution: ['c3g7'],
        hintSquare: 'c3',
        hintText: 'Your b2 Bishop and c3 Queen form a sniper battery straight down the long diagonal! Land your Queen right next to their King on g7!',
        explanation:
          'Deadly Battery Checkmate! Qg7# finishes the game in 1 move because your b2 Bishop guards g7—the Black King cannot take the Queen!',
      },
    ],
  },

  // CHAPTER 8
  {
    id: 'ch-8',
    number: 8,
    level: 'Advanced',
    title: 'Famous Checkmate Patterns',
    subtitle: 'Back-Rank, Smothered, Ladder, Queen+Helper & Arabian Mate',
    description:
      'Recognize the 5 checkmate patterns that win 80% of real chess games so you spot mate in 1 second.',
    coachTip:
      'Think of Checkmate patterns like familiar songs—once you know the tune (Back-Rank, Smothered Knight, Arabian Rook+Knight, Ladder), your eyes spot them automatically on any board!',
    storyGuide:
      'Why do strong players find checkmates so fast? Not because they calculate harder—because they memorize the 5 classic pictures! Picture 1: Back-Rank Mate (the enemy King is trapped behind its own 3 pawns, and your Rook slides to row 8). Picture 2: Smothered Mate (your Knight gives check while the enemy King is completely boxed in by its own pieces!). Picture 3: Arabian Mate (Rook on the edge + Knight guarding it = instant mate in the corner!). Practice these 4 patterns right now!',
    possibilityA: {
      title: 'Possibility A: Your opponent leaves the back rank or corner unguarded',
      explanation:
        'Suppose their Rooks leave the 8th rank to chase a pawn. Immediately slide your Rook or Queen down to the back rank—even if a defender sits there, check if you have two pieces lined up to force Back-Rank Mate!',
    },
    possibilityB: {
      title: 'Possibility B: Opponent creates "Luft" (a breathing square like h6/h3)',
      explanation:
        'What if your opponent pushes h6 so their King can escape a Back-Rank Mate? Don’t worry—that h6 push weakens their g6/f7 squares! Switch to an attack along the light squares or bring a Bishop to pin their pawns.',
    },
    keyRules: [
      'Back-Rank Mate: Always watch if the King is trapped behind 3 unmoved pawns on g7/h7/f7.',
      'Smothered Mate: A Knight alone can checkmate if the King’s own pieces block all escape squares!',
      'Arabian Mate: A Knight on f6 + Rook on h7/g8 traps the cornered King cleanly.',
      'Give your own King a tiny escape window (push h3 or g3) in the middlegame so YOU never get back-rank mated!',
    ],
    puzzles: [
      {
        id: 'puz-8-1',
        chapterId: 'ch-8',
        title: 'Pattern 1: Back-Rank Mate',
        concept: 'Back-Rank Checkmate',
        fen: '6k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1',
        playerColor: 'w',
        solution: ['d1d8'],
        hintSquare: 'd1',
        hintText: 'Black’s pawns on f7, g7, h7 form a wall around their own King! Slide your Rook to the top row.',
        explanation:
          'Text-book Back-Rank Mate! Rd8# ends the game immediately because the King cannot step forward.',
      },
      {
        id: 'puz-8-2',
        chapterId: 'ch-8',
        title: 'Pattern 2: Classic Smothered Mate!',
        concept: 'Queen Sac + Knight Mate',
        fen: '5r1k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1',
        playerColor: 'w',
        solution: ['b3g8', 'f8g8', 'h6f7'],
        hintSquare: 'b3',
        hintText: 'Give up your Queen on g8 with Check! After Black’s Rook captures it, your Knight jumps to f7 and traps the King inside its own pieces!',
        explanation:
          'Legendary Smothered Mate! 1.Qg8+! Rxg8 2.Nf7# — Black’s own Rook and pawns block every escape square!',
      },
      {
        id: 'puz-8-3',
        chapterId: 'ch-8',
        title: 'Pattern 3: Arabian Checkmate',
        concept: 'Knight + Rook Corner Mate',
        fen: '7k/8/5N2/8/8/8/7R/6K1 w - - 0 1',
        playerColor: 'w',
        solution: ['h2h7'],
        hintSquare: 'h2',
        hintText: 'Your Knight on f6 already takes away g8 and guards h7! Slide your Rook up to h7!',
        explanation:
          'Arabian Mate! Your Rook lands right next to the King on h7 protected by the f6 Knight, and the Knight simultaneously covers g8!',
      },
      {
        id: 'puz-8-4',
        chapterId: 'ch-8',
        title: 'Pattern 4: Queen + Helper Mate',
        concept: 'Queen Kiss of Death',
        fen: '5rk1/8/6K1/8/7Q/8/8/8 w - - 0 1',
        playerColor: 'w',
        solution: ['h4h7'],
        hintSquare: 'h4',
        hintText: 'Your King on g6 protects h7 and takes away f7! Slide your Queen right next to Black’s King on h7 for the Kiss of Death!',
        explanation:
          'Clean Kiss-of-Death Checkmate! Qh7# leaves Black’s King zero escape squares because your own King guards h7 and f7 while Black’s Rook blocks f8!',
      },
    ],
  },

  // CHAPTER 9
  {
    id: 'ch-9',
    number: 9,
    level: 'Master',
    title: 'Turning Winning Games Into Checkmates (Endgames)',
    subtitle: 'Passed pawns, Active King & King Opposition',
    description:
      'Learn how to convert an extra pawn or piece into a guaranteed win instead of throwing it away in the endgame.',
    coachTip:
      'In the Endgame when Queens are gone, your King is NO LONGER a coward—your King turns into a superhero! March your King straight toward the middle of the board and help your Passed Pawn become a Queen!',
    storyGuide:
      'Many players play awesome openings and middlegames, reach the Endgame with an extra pawn, and then get confused and draw! Why? Because they leave their King hiding on g1! In an endgame, your King is worth 4 points of fighting power. Bring your King forward! Also learn the secret weapon called "Opposition": when both Kings stand face-to-face with 1 square between them, the player who does NOT have to move wins the fight—because the other King is forced to step aside!',
    possibilityA: {
      title: 'Possibility A: You have a Passed Pawn (no enemy pawn can block it)',
      explanation:
        'Suppose your pawn has a free road to row 8. Do NOT push it alone blindly—walk your King right alongside or in front of your pawn to push the enemy King out of the way, then promote safely to a Queen!',
    },
    possibilityB: {
      title: 'Possibility B: Enemy King stands right in front of your Pawn',
      explanation:
        'What if the enemy King stands right in front of your pawn blocking it? Use King Opposition! Put your King directly opposite their King with 1 square between you so THEY are forced to step left or right—letting your King sneak past!',
    },
    keyRules: [
      'Activate your King in the endgame immediately—push it toward the center!',
      'Passed Pawns must be pushed (with your King or Rook supporting them).',
      'King Opposition: Keep 1 empty square between both Kings and force your opponent to move first.',
      'Rook Endgames: Always place your Rook BEHIND a passed pawn (yours or theirs)!',
    ],
    puzzles: [
      {
        id: 'puz-9-1',
        chapterId: 'ch-9',
        title: 'Rule of the Square: Push & Queen!',
        concept: 'Passed Pawn Race',
        fen: '8/8/8/3k4/8/8/6P1/6K1 w - - 0 1',
        playerColor: 'w',
        solution: ['g2g4'],
        hintSquare: 'g2',
        hintText: 'Can Black’s King on d5 catch your g-pawn if it jumps 2 squares right now? Push it fast!',
        explanation:
          'Yes! Jumping g2 to g4 puts your pawn outside Black’s catching box—Black’s King is too far away, and your pawn marches straight to g8=Q!',
      },
      {
        id: 'puz-9-2',
        chapterId: 'ch-9',
        title: 'Take the Opposition!',
        concept: 'King Opposition',
        fen: '4k3/8/4P3/8/4K3/8/8/8 w - - 0 1',
        playerColor: 'w',
        solution: ['e4d5'],
        hintSquare: 'e4',
        hintText: 'Wait—check where your King can step forward to help the e6 pawn! Step up to d5 or f5 to shoulder Black’s King away!',
        explanation:
          'Smart endgame play! Stepping forward with Kd5 (or Kf5) puts your King in front/beside your pawn, guarding e7 and clearing the path to promotion!',
      },
      {
        id: 'puz-9-3',
        chapterId: 'ch-9',
        title: 'Protect the Promotion Square!',
        concept: 'Rook Endgame Support',
        fen: '8/P7/2k5/8/8/8/1R6/4K3 w - - 0 1',
        playerColor: 'w',
        solution: ['b2b8'],
        hintSquare: 'b2',
        hintText: 'Black’s King wants to step to c7 and catch your a7 pawn! Slide your Rook to the top row (b8) so it guards the a8 promotion square.',
        explanation:
          'Smart endgame technique! Rb8 protects a8 from the side so on the very next move your pawn safely promotes into a brand-new Queen!',
      },
      {
        id: 'puz-9-4',
        chapterId: 'ch-9',
        title: 'Two-Rook Ladder Checkmate',
        concept: 'Ladder Checkmate',
        fen: '4k3/1R6/8/8/8/8/R7/6K1 w - - 0 1',
        playerColor: 'w',
        solution: ['a2a8'],
        hintSquare: 'a2',
        hintText: 'Your b7 Rook already blocks the entire 7th row like a wall! Bring your second Rook straight up to row 8 for Checkmate!',
        explanation:
          'Classic Two-Rook Ladder Checkmate! Ra8# finishes the job because Black’s King cannot drop down to row 7!',
      },
    ],
  },

  // CHAPTER 10
  {
    id: 'ch-10',
    number: 10,
    level: 'God-Level',
    title: 'Grandmaster Secrets (Quiet Moves & Traps Avoidance)',
    subtitle: 'Silent killer moves (Zugzwang) & spotting enemy traps early',
    description:
      'Think like a Grandmaster: freeze your opponent with silent non-checking moves and sniff out dirty traps before touching a piece.',
    coachTip:
      'Sometimes the strongest move in chess is NOT a check or a capture—it is a quiet, icy move that leaves your opponent with zero safe squares (Zugzwang). And whenever an opponent leaves a big piece "free", pause and ask: WHY is it free?',
    storyGuide:
      'Have you noticed how Grandmasters win games even when the board looks calm? Two secrets! Secret 1 is **Zugzwang**—a cool German word meaning "every move my opponent plays ruins their own position!" Instead of rushing, you make one quiet waiting move, and suddenly they are forced to move away from guarding a key square. Secret 2 is **Trap Radar**: whenever your opponent offers a free pawn or leaves a Knight unguarded, ALWAYS pause 5 seconds and check why! If it looks too good to be true, there is probably a sneaky pin or fork waiting behind it!',
    possibilityA: {
      title: 'Possibility A: Your quiet move puts the opponent in Zugzwang',
      explanation:
        'Suppose their King is stuck guarding a promotion square or back-rank mate. You play one calm King move or Queen waiting move—now it is THEIR turn, and ANY move they make lets you checkmate or promote!',
    },
    possibilityB: {
      title: 'Possibility B: Opponent sets a sneaky bait for you',
      explanation:
        'What if your opponent plays a strange move leaving a central pawn completely "free"? Check CCA first! If taking that pawn opens a check against your King or traps your Queen, IGNORE the bait, castle safely, and keep your extra solidity!',
    },
    keyRules: [
      'Quiet Move: Moving calmly onto a killer square without checking often creates two unstoppable threats at once.',
      'Zugzwang: Force your opponent to move when ANY legal move they make hurts them.',
      'Trap Radar: Whenever a pawn or piece looks "suspiciously free", check for forks, pins, and trapped-Queen tactics!',
      'In-Between Move (Zwischenzug): Before blindly recapturing, check if you have a surprise Check first!',
    ],
    puzzles: [
      {
        id: 'puz-10-1',
        chapterId: 'ch-10',
        title: 'The Quiet King-Before-Pawn Rule',
        concept: 'Endgame Opposition Squeeze',
        fen: '3k4/8/8/2KP4/8/8/8/8 w - - 0 1',
        playerColor: 'w',
        solution: ['c5c6'],
        hintSquare: 'c5',
        hintText: 'Never rush with d6? That draws after ...Kd7! Step your King quietly FORWARD to c6 in front of your pawn to squeeze Black out!',
        explanation:
          'Genius quiet endgame move! 1.Kc6 forces Black’s King to give way (1...Kc8 2.d6 Kd8 3.d7 Ke7 4.Kc7), guaranteeing a brand-new Queen!',
      },
      {
        id: 'puz-10-2',
        chapterId: 'ch-10',
        title: 'In-Between Check (Zwischenzug)',
        concept: 'Surprise Check Before Capture',
        fen: '3qk3/8/8/8/3Q4/8/8/3R2K1 w - - 0 1',
        playerColor: 'w',
        solution: ['d4d8'],
        hintSquare: 'd4',
        hintText: 'Notice your d1 Rook backs up the entire d-file! Crash straight into d8 with Check!',
        explanation:
          'Clinical! Qxd8+ backed by the d1 Rook captures Black’s Queen with Check and forces Black’s King to run away!',
      },
      {
        id: 'puz-10-3',
        chapterId: 'ch-10',
        title: 'Refuse the Poisoned Pawn Bait!',
        concept: 'Trap Radar',
        fen: 'r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 3 4',
        playerColor: 'w',
        solution: ['f3d4'],
        hintSquare: 'f3',
        hintText: 'Black left the e5 pawn "free" hoping you get greedy with Nxe5?? and walk into ...Qg5! Ignore the bait and take their cheeky d4 Knight instead!',
        explanation:
          'Master Trap Radar! Taking e5 (Nxe5??) walks straight into Black’s Blackburne Shilling Trap (Qg5!). By calmly playing Nxd4!, you refuse the bait, ruin Black’s pawns, and take control!',
      },
      {
        id: 'puz-10-4',
        chapterId: 'ch-10',
        title: 'Quiet Queen Threat Wins Instantly',
        concept: 'Double Mate Threat',
        fen: '6k1/5p1p/6p1/8/8/5Q2/5PPP/6K1 w - - 0 1',
        playerColor: 'w',
        solution: ['f3f6'],
        hintSquare: 'f3',
        hintText: 'Black’s dark squares on g7 and h8 are full of holes! Slide your Queen quietly onto f6 (no check needed!).',
        explanation:
          'Ice-cold Grandmaster move! Qf6 does not even give check, yet Qg7# is completely unstoppable!',
      },
    ],
  },
];
