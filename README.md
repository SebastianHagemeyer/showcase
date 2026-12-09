# Project Showcase

Small interactive projects. Plain HTML, CSS and JS, with no build step.

## Projects

- **Odd, Even, Odd** (`oddeven/`): a tool. The odd-only and even-only
  no-echo stacks for every length from 4 bits up to your choice, one row per
  length, lined up left, right or centre and combined with XOR, OR, AND or ADD.
  Shows the mirror symmetries: odd rows are palindromes, even rows read
  backwards are their own flip.
- **The Binary Playground** (`binary/`): a tool. Type in binary strings, pad
  them with zeros, repeat, flip and reverse them, slide each one along, and
  stack them. Combine the columns with XOR, OR, AND or ordinary adding, with
  the column counts, the value, where it repeats, and a shareable link.
- **The 1010 Families** (`1010/`): two families of binary numbers
  (0101... and 1010...), the decimal digits each one favours, and why 4 2 1,
  3 6 9 and 8 behave so differently.
- **Giving Numbers a Character** (`numerology/`): numerology in plain words.
  Why 6 is afraid of 7, why lifts skip floors 4 and 13, how Hebrew letters add
  up to 18 and 666, and which digit personalities the maths backs up.
- **The 101010 Signal** (`signal/`): 42, 21 and 67 drawn as square waves. Why
  101010 is the busiest signal a wire can carry, where 3 and 6 hide in it, and
  why 67 is lopsided.

- **The 67 Families** (`67/`): 67 (binary 1000011) and its mirror image 97
  (1100001), each stretched into a family by widening the gap of zeros. Two
  walls of bits and a digit tally for each.

- **Overlap and Subtract** (`subtract/`): the 97s' place-by-place digit table
  minus the 67s'. What the families share cancels and one carry is left. Works
  for any pair of "power of 2 plus c" families, with how deep each one leans.
- **Ordinary Carry Arithmetic** (`ordinary/`): column addition with the
  carries shown, how often a carry happens in each base, how the carry splits
  when several numbers are added at once, and multiplication as column totals
  followed by carrying.
- **The 111000 Families** (`111000/`): three bits on, three bits off. The
  000111 family ends in every odd digit and the 111000 family in every even
  digit, each in a fixed loop of six.

- **The 1null1 Families** (`101/`): the weakest signal. A 1 at each end with zeros
  between (1, 3, 5, 9, 17...) and its mirror image (0, 0, 2, 6, 14...). Only the
  last digit has a pattern.

- **The 666 Families** (`666/`): the bits of 666 (1010011010) written out one at
  a time and repeated, plus the mirror family from 357. Grows on the right, so it
  breaks three of the eight rules.

- **The Fibonacci Family** (`fib/`): a 1 on every Fibonacci row, a 0 on every
  other row, one bit added on the right each time. The pattern never repeats.

- **Mixing the Families** (`mix/`): invert one family by another or subtract
  them, row by row. A live mixer, the new families that come out (Jacobsthal,
  Thabit, the sevenths...), and what can be proved about them.

- **Modulo** (`modulo/`): the families on a 24-hour clock (modulo 3 and modulo 8
  together), crossing out multiples to leave the primes, the prime family, and
  an old pen-drawing program rebuilt for the browser.

- **The Whole Map** (`atlas/`): the overview. All thirteen families in two
  tables, which of the eight rules survive, a map of how related the families
  are, and links to every page.

- **The Formulas** (`formulas/`): a closed formula for every family and mix,
  each one checked in the browser against the pattern built bit by bit.

- **The Counters** (`counters/`): mixed radix counters named by their lane tops (4 2 1,
  9 6 3, 3 6 9, 8 4 2 1 repeating for ever, the primes for ever), with a lamp for
  "lane not empty" and "lane full", and the primes tallied by lamp pattern. All worked
  out in the browser. Also: Fibonacci tops, the primes as tops, two counters added,
  the lamps read as a binary number against the nth prime, and how many steps it takes
  to make each prime. Cross-checked by `tools/counter_mix.py`. Base 6 and base 7 side
  by side (and base 6 digits read as base 7) is checked by `tools/base67.py`, and the ten ways of combining their lamps by
  `tools/base67_ops.py`. A family's dead slots as lanes (`tools/family_lanes.py`),
  a lamp-rule tester (`tools/lamp_rule.py`), and twins, mirrors and full turns
  (`tools/counter_more.py`).

- **The Clock in Base 60** (`clock/`): every known prime in the 67s and 97s with its
  power in base 60, the prime's own base 60 ending, bigger clocks (3,600 and 216,000
  hours) and each live hour's share of future primes. Data from `tools/clock60.py`.
  Also a test of formulas for the nth prime of each family (`tools/nth_67.py`): a
  geometric law fits roughly, drifts when used as a forecast, and the leftover
  passes three tests for pure chance.
  And a side-by-side of the two families: step sizes against distance from the fitted
  line (the 67s are smoother, the 97s sit closer), with both differences inside chance.
  And the candidate formulas (`tools/potential_67.py`): the family formula, the exact
  formula to plug into its power for every candidate the clock allows, a plot of the
  candidates lap by lap, and how the list thins as more small primes are used.

- **Ten Without a Zero** (`nozero/`): two ways to stop a 0 wiping out a digit product: zero-free
  ten (digits 1 to 9 and A) and ordinary digits with 0 counting as 1. Where every number to a
  million ends up under each. Data from `tools/nozero.py`.

- **Which Clock?** (`clocks/`): any clock from 2 to 120 hours, its live hours and the primes it
  knows about; why 24 and 18 are the 6-hour clock stretched; and which families land only on
  prime hours (doubling families reach two at most, n x n + n + 41 reaches all eight). Worked
  out in the browser.

- **The Gaps Between Primes** (`gaps/`): the 664,578 gaps between primes up to ten million,
  written in base 2 and base 5: trailing zeros, last base 5 digit, and the boost each small
  prime gives to gaps that are its multiples. Also why the sieve is a loop. Data from
  `tools/gaps.py`.

- **The 67s and 97s on the Wheel** (`wheel/`): a small rabbit hole from one fact (every 67s
  number is 6n +- 1 alternately, every 97s number is 6n + 1): which n they use, how rich the
  wheel makes them, which side the 67s primes fall on, twins, back-to-back primes and prime n.
  Data from `tools/wheel6797.py`.

- **6n plus or minus 1 in Binary** (`sixn/`): the rule that every prime past 3 is 6n + 1 or
  6n - 1, as a binary pattern: the six marks 100010 along the number line, the
  drop-the-last-bit test, the same thing in base 4 and base 8, where the site's families
  sit on the wheel, and bigger wheels. Data from `tools/sixn.py`.

- **Every Repeated Digit** (`repdigits/`): the 45 families made from 1, 11, 111 up to 99999,
  with their loops, digit shares and prime counts. Moved here from the 666 page; it is where
  the eight families with no echo were first noticed. Data `repdigits/data.js` from
  `tools/repdigit_families.py`.

- **The Number 9** (`nine/`): everything found about 9, in plain words. Its bits, 1001, make the
  smallest family that is exactly level in every place (shown beside 8 and 10), why (four bits,
  half of them 1s, not a multiple of 5), how far the calm holds (repeats, the pair with 12, base 5)
  and where it stops (multiples of 9, numbers written with 9s, zero-free ten, primes). Also the
  digit-sum rule, and 9 in the 369: the first repeated value, the lean by 9, 9 landing on 33,
  and the single loop of the 9s. In the browser, with figures from the echo and 369 pages.
- **30, 33 and 63** (`selfread/`): the three numbers that read as themselves in the 369 with the 1
  at the end, on a page of their own: a translator, a chart for each shape showing the number
  and its reading meeting once, why no number of 8 bits or more can do it, why 3 is the only
  step with all three shapes, how they tie to the 1null1 family and the signal loop, and a check
  of whether reading as itself goes with being level in base ten (three for three in the 3s,
  nothing general across steps 1 to 200; `tools/selfread.py`). Also the mirror law: swap every
  0 and 1 of an odd number and the two readings add up to every place for that length, so 30 is
  forced once 33 reads as itself (63 - 33), and 67 and its mirror 60 both read as 42, half of 84
  (`tools/selfread_mirror.py`).
- **Not Luck** (`notluck/`): the plain-words case that the no-echo families are not a fluke. What
  "statistically significant" means, what an echo is shown on a family's actual rows with their
  endings picked out, five much wilder families (37, 5, 640, 25, 625), a live count of any family next to an ordinary family and
  random digits, four reasons (exactly level, a rule with no misses on 16,383 families, tests on
  fresh numbers, a proved mechanism), and where the case stops: every prime test is within luck.
  Figures gathered by `tools/notluck.py` from the echo tools' results.
- **Blocks That Interlock** (`interlock/`): families built from two blocks instead of one. Zipped
  or joined they still repeat, so the echo rule decides them (9 is `10` zipped with `01`, 12 is
  `10` zipped with itself; a block zipped with its opposite has no echo unless it is a multiple
  of 5). Laid down in Thue-Morse or Fibonacci order they never repeat: of 650 pairs of 8-bit
  no-echo blocks all head for level in Fibonacci order, and in Thue-Morse order 486 do while the
  other 164, exactly the pairs whose join is a multiple of 5, keep an echo. The Thue-Morse bits
  on their own end in 0, 1, 2, 3, 5, 6 twice as often as in 4, 7, 8, 9, exactly, at every
  multiple of 16 rows. What happens to the last digit is proved in all three cases (`proofs/`
  #p7 to #p9, checks in `tools/interlock_proofs.py`); the places further in are counts. Figures
  from `tools/interlock.py`.
- **An Echo Is One Note** (`tones/`): the echo as a spectrum. A family's digit counts in each
  place are split into tones (the discrete Fourier transform on the ten digits), drawn live for
  any number, with a play button and a clock that shows how one tone is measured. Past the last
  digit 10,740 of 16,383 families sound tone 5 (even against odd) and nothing else, a fifth as
  loud each place; 390 are silent everywhere, the same 390 as the no-echo families; the 3,344
  with other tones are all built on 5. A restatement of the echo page's rules, not a new finding.
  Figures from `tools/tones.py`, checked on whole-number counts.
- **The Ones That Don't Echo** (`echo/`): which numbers, sent as bits on repeat, leave no
  lopsided decimal digits behind. The carry law (a doubled digit is even unless the digit
  on its right is 5 or more), two rules that pick out the level families, and a count of
  every number to 16,383. The general rule (a depth for every family and one balance that
  decides it) is proved in `echo/echo-families.pdf`, built by `tools/echo_pdf.py`. Also a
  draft OEIS entry (`echo/oeis-draft.txt`, terms in `echo/b-file.txt`). Programs
  `tools/echo_scan.js`, `tools/echo_general.js`, `tools/echo_level_scan.js`,
  `tools/echo_census.py` and `tools/echo_oeis.py`.
  Follow-ups on the same page: the no-echo numbers in other bases (`tools/echo_bases.py`),
  overlaying two families by xor, and, or, plus and minus (`tools/echo_overlay.js`), whether
  their primes line up (`tools/echo_primes.py`), and the families that echo most
  (`tools/echo_loud.js`, bundled by `tools/echo_extra.py`). And the numbers that are level in every
  place except the last (`tools/echo_last_only.py`, list in `echo/last-digit-only.txt`): there
  are infinitely many, for example 2^m + 1 with m = 1 mod 4 and m + 1 not a multiple of 5.
  And about fifty tests for a link between these families and the primes
  (`tools/echo_vs_primes.py`, `tools/echo_bits_primes.py`, `tools/echo_shift_recheck.py`,
  bundled by `tools/echo_secret.py`): none found.
- **Stacking the No-Echos** (`noecho-stack/`): every no-echo number of one length, flipped
  together (XOR), gives 1010...1 = (2^L - 1)/3. The odd ones alone give 9 on repeat, all 1s or a
  1null1, the even ones the rest; all 1s exactly when L/4 ends in an odd number of 0s, and the odd
  quarters follow a halving rule. All of it is proved: the outcome is one coefficient of
  (1 + y + y^2 + y^3 + y^4)^n mod 2 (roots of unity in GF(16)), and in base 2p the whole family stacks
  to 0, 0101...01 or 1010...10 by p mod 8, the quadratic character of 2 (`tools/noecho_stack_proof.py`,
  `tools/noecho_mod8/PROOF.md`). Copies of 1010 at
  every no-echo number: one family runs on, two cancel. On the inner bits map each no-echo number
  sits over two or three more, four registers down (proved). Nothing for primes. Pictures drawn in
  the browser; far-out counts in `noecho-stack/data.js` from `tools/noecho_stack.py`.
- **The No-Echo Explorer** (`noecho-explorer/`): a playground for stacking a family of half-ones
  numbers: no-echo (multiples of 5 out), all of them, another remainder rule or a random fifth out;
  all, odd or even; in order, reversed or shuffled; flipped or read backwards; each row slid along by
  a fixed or growing step. Shows the rows, the stack, how far it shrinks under deflate, and the gaps
  to its nearest copies. Found with it: flips are forced by counting (whole family unchanged, halves
  turned over, family plus flips = 0); shifted stacks copy themselves, at Pascal's-triangle gaps with
  every half-ones number kept and at gaps like 802 and 3,050 with the 5 rule; a random fifth out or a
  shuffle turns it to noise; step 2 repeats the most. All in the browser, no data file.
- **Every Echo Is Two Numbers** (`echo-fade/`): a census of every family up to 4,095.
  All 3,262 that echo for ever fade by exactly 5 per place once they settle, so each
  echo is fixed by the place where it settles and its lean there. Only 24 starting
  sizes turn up, always a whole number of steps of 25 points over the block length,
  and families with the same two numbers have identical tallies from there on. Data
  from `tools/echo_fade.js`.
- **The Echo Without a Zero** (`echo-nozero/`): every family up to 4,095 tallied in
  ordinary digits and in zero-free ten (1 to 9 and A). The last digit's gap never
  changes, no family stays level, only 16 keep a clean fade by 5, and the total lean
  past the last digit goes up in about half the families and down in the other half.
  The cause is a borrow from the digit above. Data from `tools/echo_nozero.js`.
- **Visualising the Echo** (`echo-view/`): the echo drawn. One small chart for each
  decimal place of any family, a switch that turns each place up 5 times so the fading
  copy can be followed inward, the gap from place to place on a log scale, and the
  lanes of 5 and 7 echoing apart and cancelling together. Counted in the browser.
  A switch retallies any family in zero-free ten.
- **Change the Carry** (`carry/`): long multiplication in base 3 under four carry rules
  (ordinary, dropped, two places over, split between the next two places). Each rule
  is a number system: base 3, polynomials mod 3, a + b root 3, and a + b beta where
  beta + beta squared = 3 (the root 13 field). Every product is checked against its
  value, and the ordinary primes are shown splitting or not. Credits the known
  history (golden ratio base, beta-expansions, canonical number systems). Worked out
  in the browser.
- **The Race** (`race/`): Chebyshev's bias for every divisor from 3 to 21. For each,
  the lead of the non-square remainders over the square ones, prime by prime up to 10
  million, how often the squares are ahead and how often the lead changes hands, final
  counts by remainder, and all nineteen races side by side. Data from `tools/race.py`.
- **Spellings** (`spellings/`): how many binary strings give each value in every 369
  family (plain, one bump, a bump every 2, 3 or 4, a 1 in front, the three "with a 1"
  methods) next to ordinary binary. Spellings per value to 120, the first repeat
  (9 = 3 + 6 for most), every spelling of any value, and a side by side table. In the
  browser.
- **From Ten to the 369** (`into369/`): the translation itself, explained in four steps for any
  number: base ten, binary, the family's place values on the same string, and the 1 at the end.
  The number in every family side by side, the rules that follow (multiples of 3, the place sum
  formula, doubling, why it can't be done digit by digit), every number that shares a reading,
  and a lookup table of a hundred numbers from any start. In the browser.
- **The Gallery of Endings** (`gallery/`): a picture for every ending in every family, now with
  the 1 3 7 family (places worth 1, 3, 7 on repeat) alongside the others (the numbers
  that finish there, lit on a grid), with a viewer to zoom in, change the row width (64, 100,
  128, 200, 256), feed in every number or odd numbers only, and go out to 160,000 numbers.
  "Aligning the loops" straightens the slanted lines in four steps: a reading is what the column
  adds plus what the row adds, so sorting both and then stacking by reading turns the picture
  into one bar per reading. Drawn in the browser.
- **Where the Primes Fall** (`primemap/`): the gallery's aligned pictures with every prime marked
  in orange. Odd numbers, a power of two to a row, for any family and ending, read three ways
  (the 1 at the end, the first place at the end as on `threeend/`, or nothing moved); the same four
  line-up steps (as counted, columns sorted, rows sorted, stacked by reading); a zoom that goes
  down to the numbers themselves, with each one's factors, reading and ending on hover. The
  share of primes inside and outside the chosen ending is counted live, and the primes that end
  there are profiled against look-alikes (bits, last digits, remainders by 7, runs, twins; larger
  run in `tools/primemap_profile.py`). A picture, not a test.
  Everything is worked out in the browser.
- **Overlays** (`overlay/`): two layers on one map, combined with and, or, without, each able to
  slide. A layer is a family's ending, a family whose places repeat (1 2 1 2 is dividing by 3,
  1 2 4 3 by 5), the sieve, or the primes. Why 369 pictures have seams (places that grow) and the
  primes' streaks don't (places that repeat); the primes as the overlay of every repeating family
  (the sieve); live columns at widths 105 and 255, the primes' own "sort the columns". Searches
  over 32,776 slides and 163,880 subtractions (`tools/overlay_search.py`): the best gaps are a
  point or two, none keeps its direction on fresh numbers, and most of it goes with the small primes.
- **Kaleidoscopes** (`kaleidoscope/`): every family's sorted picture, tiled with every other copy
  flipped, for 19 families (7 with growing places, 12 with places on repeat, plus your own) read
  three ways, coloured by ending or by reading, with a wall of them. What holds for all: the
  sorted picture is slanted stripes, flipped copies always join, repeating places make chunky
  blocks, and with nothing moved and a width whose bit count is a multiple of the repeat the
  picture is exactly its own mirror image. Places 1 2, 1 2 4 and 1 2 4 8 on repeat are the
  digital root in base 4, 8 and 16, so their endings are the remainders by 3, 7 and 15. Places
  1 2 read with the 1 at the end: a number whose moved form is a multiple of 3 ends at 3, for
  every number below 2^58 - 1 and not for that one (`proofs/` #p10, `tools/onetwo_rule.py`).
  Drawn in the browser.
- **Avoiding the 10 and the 5** (`avoid10/`): count up in threes but step 2 whenever 3 would land on a
  multiple of 10 (1 3 6 9 12 ... 27 29 32, and 1 4 7 9 12 from 1), used as binary places. From 9 on
  it gains 20 every 7 places and never ends in 0, 3 or 6. Avoiding every multiple of 5 instead goes
  2, 3, 2, 3 from 12 (14 17 19 22 ...), shares the same endings, and swaps which of 30 and 31 collects
  the leftovers; its picture has 22 column amounts and an empty centre ringed by a wider diamond. Its nothing-moved kaleidoscope is very
  clean because the five column places are 3, 6, 9, 12, 15 (only 16 column amounts), and its endings
  sit in the plain-threes places, so it is nearly the plain 1 3 6 9 12 picture. Primes against
  look-alikes (`tools/avoid10_lookalike.py`, 15 readings, 1,162 comparisons to 2^28): biggest gap 2.9
  spreads; 20 runs with primes shuffled inside each size slice give 2.7 to 3.9 (middle 3.2) and the real
  run is quieter than 18 of 20 on the count over 2 (`tools/avoid10_calibration.txt`), so nothing past the sieve. Viewer with the primes on top.
- **The Seesaw** (`seesaw/`): fold a binary number at its middle and sit it on a seesaw with places
  3, 9, 27 growing outward. A 1 on the right adds its place, a 1 on the left takes it away; the total
  is the tilt, which goes back on the seesaw. A string that reads the same both ways balances (33
  does); reversing or flipping a string gives the opposite tilt. Of the numbers 1 to 65,535, 33.6
  of 63 end rocking between 12 and -12, 21.7 of 63 balance, and the rest stick at 21 or 87. Only 12
  rocks and only 21 and 87 stick (`tools/seesaw.py`).
- **Three Arms** (`threearms/`): a made-up balanced number system in the plane. Pairs of bits are
  switches that are off or point along one of three arms a third of a turn apart, each switch
  twice as long as the last and facing the other way. Every point of the triangle grid gets
  exactly one number. Then a game: replace a number by the squared distance of its point from
  the pin, and repeat. Of the numbers below 1,048,576 with the last switch on, 44.8 of 63 end at
  7, 14.1 of 63 at 27 and 4.1 of 63 at 1. Whether every number ends is not known
  (`tools/threearms.py`).
- **The Crossings** (`crossings/`): where the three balanced systems meet the 369. One number read
  three ways at once (the 369 with the 1 at the end, the seesaw tilt, the Three Arms ending); a
  binary palindrome, padded to even length, balances the seesaw and only a palindrome does (33 is
  100001); moving the 1 to the end collapses Three Arms from 22 endings to 2, the same way the
  line-up reshapes the 369; the echo family is a straight ray out along arm 1 at (2^k + 1)/3; and
  the squared distance is a multiple of 3 exactly when the count of on switches is. 27 and 28 are
  both Three Arms fixed points and 369-world endings (`tools/crossings.py`).
- **The Split** (`split/`): why Three Arms with the 1 moved to the end sends about two in three
  numbers to 7. Every step lands on an odd squared distance, and below 16 there are only five: 1, 3,
  7, 9 and 13. 7 and 13 go to 7, the rest to 1, and every walk comes in through one of them (13 and 7
  carry 42.1 of 63 of the 22-bit numbers). Read in 3 6 9 13 with the 1 at the end, the doors split
  perfectly, 22 for the doors to 1 and 28 for the doors to 7, until 25 breaks it. The share is
  counted exactly to 22 bits and sits 0.14 of 63 above two in three; no 369 ending predicts it
  (`tools/split.py`).
- **The Prime Projections** (`projections/`): the times-table rings from The Ring Is a Seesaw drawn
  as one picture, row n for ring n and column k for square k, orange where n x k is new. The primes
  are cast across it both ways: a ring is new all the way along exactly when it is prime, and a
  prime square past half-way is always new. Every prime gap becomes a window (the record gap of 18
  from 523 to 541 makes the biggest below ring 800, the gap of 34 from 1327 to 1361 the biggest to
  1,600), and the green breaks off in a fan at 1/2, 2/3, 3/4, 4/5, 5/6 and 6/7, one factoring rule
  per edge. Plain, prime-grid and fan views, a labelled close-up (`tools/projections.py`).
- **The Pinwheel and the Walls** (`pinwheel/`): the 5 x 5 pinwheel in the prime projections, in both hands,
  from the GPU search of every ring past half-way. Hundreds of perfect copies (shape plus a clean 24-square border),
  none past the 2/3 line. Proof: past 2/3 every ring divisible by 3 is green on every even square, which leaves
  only two line-ups that keep the shape, each forcing at least 6 border squares green, so an exact pinwheel there has
  at most 18 of 24 border squares right (the any-border count to ring 600,000 hits that limit exactly). A prover
  runs the same argument with every rule up to divisor 10 for all 100 painted glyphs at 5 x 5 and 7 x 7; every proven
  wall is checked against the copies found. Also: the hand follows where the multiples of 7 cross the shape, and the
  early bunching at 51.8 degrees faded (`tools/pinwheel.py`, search scripts in the separate glyph search folder).
- **The Glyph Atlas** (`glyphs/`): every shape searched for in the prime
  projections (405, each colour way on its own), how rare each one is, its
  perfect copies on the pyramid, and an Explorer link for every spot.
- **Write in the Prime Projections** (`letters/`): type a word and each letter is shown as a real place in the
  prime projections. A 5 x 5 alphabet with a clean 24-square border, searched on the GPU in every ring to 2,000,000
  past half-way, both colour ways: all 26 letters have a perfect copy. Bars are easy (T, L, I in the thousands),
  curves and diagonals hard (Q, O, R, K, S, G four or fewer); M and W far prefer orange on green. Each copy is
  drawn live from the divisor test, with an explorer link and the proven wall for each letter (`tools/letters.py`).
  Whole words: small letters one blank column apart with one clean border round the word, searched to ring
  10,000,000: SISI perfect once (5 tall, spotted beside the best ISIS), ISIS twice (4 tall), RA and Ra 217 times, all green on orange, all between 46.9 and 53.1
  degrees (never steeper than 3/4), often framed by prime rings; with the 5 x 5 alphabet only 215 side-by-side
  pairs, never three, mostly MM and WW (`tools/letterwords.py` -> `letters/words.js`).
- **The Alphabet on the Pyramid** (`alphabet/`): every perfect copy of the 5 x 5 alphabet from `letters/` (34,331 to
  ring 2,000,000) at its real ring and square on the pyramid, with a reveal from the top down, per letter. Green
  letters on orange all sit at 56.31 degrees or less (never past 2/3; the proven walls from `letters/`), orange letters
  on green between 50.50 and 63.43 (never past 1/2: proved, every even ring is green there and every letter has ink in
  all five rows). M and W are found orange on green 65 and 74 times as often: in about 90% of them 3/2 paints three
  rows three apart and 4/3 one more, and both strokes start on squares that leave 1 after dividing by 6. A fraction map
  shows what paints each square (`tools/alphabet.py`).
- **Numbers on the Pyramid** (`digits/`): the 3 x 5 digits 0 to 9 with a perfect border, from a GPU search of every
  ring to 1,000,000 across the whole ring (511,724 copies; the pyramid shows the 34,994 to ring 250,000, the angle
  strips use all of them). Every digit has a proved wall in each colour way and reaches it: green 1-5 at 2/3, green
  6, 8, 9 at 1/2, green 0 at 3/5, green 7 at 3/4; orange 1, 4, 7, 0 at 1/2, the rest at 2/3. Each wall is set by one
  rule: half rule (1/2), 3/2 (2/3: the digit needs two 1?1 rows three apart), 5/3 (3/5), 4/3 (3/4). Proved by the
  exhaustive alignment check used for the letter walls (`tools/digits.py`; search and proofs in the glyph search
  folder, `gpudigits.py`, `digitwalls.py`).
- **The Band Explorer** (`band-explorer/`): a copy of the Projection Explorer with overlays on the real squares: the
  no-echo numbers in gold, the band edges ring x square = 2^E (E = 3 or 0 mod 4) in pink, and the fan lines a/(a + 1)
  to 20/21 (red where a 5 sits above or below). Zooms out past one square per pixel to the whole picture by sampling
  one real square per pixel; "flip the bands" shows the number at square n + 1 - k, so the bands start from the corner
  side. Starts at the first vertebra; places for two more.
- **The Carryless Projections** (`carryless-projections/`): the Prime Projections picture with carryless multiplication
  in binary, base 3 and base 10 (ordinary beside). Binary: a ring is new all the way exactly when it is a carryless prime
  (226 to ring 2,048), and a carryless prime square with as many digits as the ring is always new (the "past half-way"
  of the ordinary picture). Base 3: only the carryless primes starting with 1 (2 acts like -1). Base 10 breaks (only 2,
  3, 5, 10, 11, 111 to ring 1,000). The half rule survives exactly; the 2/3 rule paints rings with an even number of
  1s but has no edge. Ring b^d is green to 1/b and orange from there to the corner, so the orange edge comes down in
  stairs at every power of the base (`tools/clproj.py`).
- **The Pinwheel and the Vertebra** (`vertebra/`): the vertebra (the explorer's "hipbones", first at ring 263) is a
  9 x 5 shape with a clean border. Searched on the GPU to ring 10,000,000: 348 perfect copies on 89 ring bands, 80 of
  them framed by primes p and p + 6 (the other 9 by products of two primes, none below 167). The rings inside are
  divisible by 12, 5, 7, 3 and 4 and paint its rows (the 3 row by the 2/3 rule, the 4 row by the 3/4 rule); the first
  one is framed by four primes (263, 269, 139, 149). Proved by exhaustive check: the 7 sits on p + 1 or p + 3; p may
  leave 23, 11 or 47 after dividing by 60, but every copy found leaves 23. Every perfect copy is steeper than the 2/3
  line (56.4 to 63.4 degrees), the mirror of the pinwheel. Live anatomy, both shapes on the pyramid, the prime frames
  with factors (`tools/vertebra.py`).
- **The Projection Explorer** (`explorer/`): the Prime Projections picture at any ring up to
  90,000,000, with nothing stored. Ring n, square k is already inside exactly when n x k has a
  divisor d with n x k / (n - 1) <= d <= n - 1; the page factors n and k and looks for one, and
  shows the pair it finds. Drag to pan, jump to any ring, three views, a random window or a random
  mirror-symmetric shape, places to start, save the view as a picture, copy a link. Pure pixels by
  default (lines between squares can be switched on), and five colour presets for new and inside. A gallery of
  notable finds (faces, the hipbones, a space invader, the one H, I and X, the first perfect pinwheel,
  the first perfect 5 by 5 chessboard, and the first perfect copy of each painted glyph found past
  half-way to ring 4,900,000: glyphs 93, 89, 88, 30, 92, 98 and 37), each drawn live from the numbers. Agrees with
  the ring-by-ring build to ring 600 and on 200,000 random squares to 3,000 (`tools/explorer.py`).
- **How Long the Lines Are** (`lines/`): every column and ring of the Prime Projections picture
  measured. Split the number as squarely as possible, d x e: a column runs new from the diagonal
  for d + e + 1 rings and stops at ring (d + 1)(e + 1); a ring runs new from the corner for
  d + e - 1 squares. A prime column is p + 2 rings tall, ring p to 2p + 1, and a prime ring never
  stops. Behind it, a square is green exactly when n = g x h, k = i x j with i < h and j < g (a
  2 x 2 grid of factors). The ends of the columns pile up on the fan lines 1/2, 2/3, 3/4, the tail
  of a prime column thins out like the sieve, and a solid column ends on a prime row exactly when
  p is a Sophie Germain prime. Honest about prediction: the tall columns are the primes, so finding
  them is finding primes. Every column to 799, every ring to 1,600 and every square to ring 600
  checked (`tools/lines.py`).
- **Erdős's Times Table Problem** (`erdos/`): the Prime Projections picture is the Erdős multiplication
  table problem. The orange squares to ring N count the different numbers in the N x N table (OEIS
  A027424, matched for N = 1..20). A square is green exactly when a fraction a/b in lowest terms has
  b | ring, a | square and square < (a/b) ring (the 2 x 2 grid read as a fraction), so each pattern
  repeats every b rings, dots every a squares and stops on the fan line a/b. Each split d x e is two
  fractions; to ring 400 the 38,328 green squares carry 96,643 splits and only 17,049 have one, which
  is why counting is hard. The share of different numbers, from Brent's counts (OEIS A027417), falls
  from 24.9 of 63 at 15 wide to 11.7 of 63 at 33,554,431, and Ford's yardstick is still climbing there.
  History: Erdős 1955 and 1960 (power 0.08607), Hall and Tenenbaum 1988, Ford 2004 (Annals 2008).
  Labelled as known ground, not new mathematics (`tools/erdos.py`).
- **Sixty and Seven** (`sixty/`): why a turn is 360 degrees (Babylonian base 60, through Greek
  astronomy), why 7 is the one number from 1 to 10 that 360 will not take (360 = 2^3 x 3^2 x 5), and
  turns that fix it (420, 2,520, Plato's 5,040). 1/n in base 10 and base 60 side by side: a seventh
  never ends in either (0;8,34,17 repeating), and the Babylonian reciprocal tables leave 7 out. A
  chain of squares, each turned by the same angle, closes after q squares when the angle is p/q of a
  turn: 360/7 in 7, 51.8 degrees after 1,800, and the Kepler angle (cos = 1/phi) never, proved. The
  pinwheel's 51.8 degree bunch faded with more rings, wheels do not line up at 51.8 degrees, and
  where 60 and 7 really turn up in the prime pictures (the 60 x 60 torus, vertebra bands on 420).
  Checks in `tools/sixty.py`.
- **The Inner Bits** (`inner/`): an odd number in binary is 1, then its inner bits, then 1. Registers
  (numbers of one length) mapped with the primes in gold, every register the same width, then lined up
  so each column is one family 2^n + c (left) or 2^n - c (right): Fermat, the 67s, Mersenne, and
  2^n - 7, which holds only the Ramanujan-Nagell squares 9, 25, 121, 32761 for a long way (first prime
  2^39 - 7). Prime counts per register to 20 as shares out of 63. Checks in `tools/inner.py`.
- **27,720 and the Echoes** (`key27720/`): 27,720 = 2^3 x 3^2 x 5 x 7 x 11, the smallest number 1 to
  12 all divide, as a key: from 13 to 168 the primes are exactly the numbers sharing no factor with
  it (2,310 is the same key, the sieve of Eratosthenes; breaks at 169). Read through the echo
  families: every echo from 2 to 16 divides 60, so 27,720 divides 8 x (2^60 - 1) and its fractions
  are 60-bit families; the shortest block holding every 1/k runs 12 (to 10), 60 (to 16), 360 (to 22),
  27,720 (to 46). Of its 1,732 families, 26 have no echo, all 4 or 12 bits with 5, 105 or 315
  underneath; none has an 11 underneath (proved: 10 bits forces 20, and 2^20 - 1 has 25). 27,720's own
  family is a 3-place stopper (depth 1 + 1 + 1). The smallest number with no echo in bases 6, 10, 14,
  22 and 26 at once is a 60-bit number. Fermat's test (echo divides n - 1) is exact to 340, first miss
  341. Checks in `tools/key27720.py`.
- **The 369 Without a 10** (`no10/`): an experiment in taking the 10 out. Out of the places
  (3 6 9 13 16, skipped for good, against the site's one bump at 13), out of the adding (the
  first time a running total crosses 10 it jumps one further, so 9 + 2 = 12 and 6 + 4 = 11), or
  out of everything (12 + 12 = 23). A stepper for any number, and where every odd number below
  65,536 ends in each world, with ordinary and carryless primes beside. Out of everything, only
  the names change: it is the plain 369 again. Out of the adding only, the plain 369's endings
  change completely, four become nine with the 1 at the end, and five of the nine are the
  endings of 3 6 9 13. The rule depends on the order of adding. No ending separates primes of
  either kind from look-alikes (`tools/no10.py`). A note at the end, rediscovering Pascal's
  triangle in binary: nothing moved and the 1 at the end differ by 3 for every 0 in an odd
  number, so the gap, drawn, is a quilt whose counts are a row of Pascal's triangle.
  Then the staircase: with the 1 at the end a loop is the ordinary reading plus that count, and
  27, 39 and 42 all read as 36 with one, two and three 0s, so the loop is up 3, up 6, down 9.
  Among equal steps of 1 to 60 only the 3 has such a loop (`tools/staircase.py`).
- **Do You Like Jazz?** (`jazz/`): the chord run 1 4 7 3 6 2 5 1 (up a fourth each time), read
  backwards and added to itself, makes 2 9 9 9 9 9 9 2, a 1null1 doubled. Why (mirror partners add
  to 9), which widths "radiate" (the divisor has to divide the width plus 1), the row as place
  values for 8-bit strings (30 readings, the loop 6 7 8), counting with no tens (every third number
  ends in 3, 6 or 9, and 33 is the first time home), and a near miss with the bit lengths of powers
  of ten. Checked by `tools/jazz.py`; primes against look-alikes in `tools/jazz_look.py` (nothing).

- **The Wobble** (`wobble/`): the jazz row grown for ever (places 1 4 7 10 13), read again and
  again. Forwards every number ends at 20, 21 or the loop 23 25 24; backwards at 1, 21, the loop
  11 18 or 47. The share at each ending never settles: a play button sweeps the length from 16 to
  8,192 bits while the bell of second readings slides over the list of endings. Three causes: a
  slow echo of much shorter numbers, the leading bits of the average reading (the forwards
  shiver), and the remainder on 3 (the backwards beat, once per doubling). Exact shares from
  `tools/wobble.py`; the fitted and growing rows compared in `tools/jazz_grow.py`.

- **The 1 at the End** (`oneend/`): line a number up with places 2, 4, 8 ... and the 1's place
  last (13 is 0 1 1 1 instead of 1 0 1 1), then read that string in the 369 families. 67 reads
  as 42, 33 reads as 33, and repeating the translation sends every number to 30, 33, 63 or the
  signal loop 27, 39, 42 (named for 42 = 101010). On the primes to 2^24 the channel is still 7; pooled, the lean halves
  because the avoided remainder moves with the length, and what is left after 7 is inside
  chance, though length by length that is mixed. Data from `tools/oneend.py`. A table of where
  every number ends in eight families (3 6 9 13 has five stopping points and no loop, 1 3 6 9 13
  is nearly all loop, powers of 3 run away) comes from `tools/oneend_ends.py`. A map of the numbers 1 to
  10,000 for each family, one small grid per ending, is drawn in the browser. The three numbers that read as themselves
  (30 = 11110, 33 = 100001, 63 = 111111), the three shapes for every step to 200, and the
  finite check behind the two proofs come from `tools/oneend_shapes.py`; the length-by-length
  run to 28 bits (the 1 at the end is not a cleaner channel) from `tools/oneend_long.py`.
- **The 3 at the End** (`threeend/`): the partner of the 1 at the end, with the other row moved.
  The 369 places go 6, 9, 12 ... and the 3 last, and binary stays the usual way, so the 1's bit
  sits on the 6 and the top bit on the 3. 13 reads as 21 and 21 reads as itself. Repeating the
  translation sends every number to 9, 21, 63 or the loop 30, 39 (same bound as the 1 at the end,
  then all 127 small numbers followed). Every 1null1 number reads as 9. A table of the four
  line-ups (neither moved, the 1, the 3, both) shows that moving both is the usual reading again,
  and that the usual reading is 98% one loop, 27 and 36. Data from `tools/threeend.py`; the
  translator and the map of 1 to 10,000 are drawn in the browser.
- **The Anchor** (`anchor/`): six on/off places round an invisible anchor d. Places on the left
  take away and places on the right add. Three systems side by side: 7 8 9 d 1 2 3, -5 -3 -1 d
  1 7 9 (balance point 4), and -7 -5 -1 d 1 3 9, which reaches -13 to 13 and is the only split
  of 1, 1, 3, 5, 7, 9 with 13 on each side. Every number's strings of 1s and 0s, the same
  strings as ordinary binary, and a translator for bigger numbers where each further set of six
  is ten times the size (this page's choice). Keeping the zeros in front gives a loop 1, 9, 8,
  -1, -9, -8, and 11 and 109 read as themselves. Dropping them leaves only 0, 1 and -1. Counts
  from `tools/anchor.py`; drawn in the browser.
- **The Zeros of the Anchor** (`anchorzero/`): the strings that make 0 in -7 -5 -1 d 1 3 9, with
  the zeros in front kept. With k sets of six there are exactly (3 x 6^k + 2) / 5, which follows
  from a three-by-three carry table by induction. 4^k of them are built from blocks that cancel
  inside each set: always the same backwards, always multiples of 3, never prime. The rest are
  carry zeros, where one set pays off the next: never the same backwards, and prime as often as
  their size predicts. Carry zeros exist only while sets are under 14 times apart. The blocks
  are numbers of the shape 2^m + 1 whose primes have echoes climbing by 12 per set. A last
  section on Benford's law in binary, which holds for Fibonacci numbers and powers of 3 and is
  already a theorem for them. Data `anchorzero/data.js` from `tools/anchorzero.py`.
- **The Zeros Behind the Primes** (`riemann/`): Riemann's zeros read off the primes with real
  numbers only. One wave per prime power, weighted by ln p over the square root, with the plain
  size of the numbers taken away: the spikes sit on the zeros (within 0.02 for primes up to a
  million), and each spike grows by about ln 10 each time the primes go ten times further. The
  same claim in whole numbers: the Mobius tally to 2^26 by bit length, never past 0.47 times the
  square root after 1,000, wobbling at the zeros (the first is one wave per 0.64 of a bit). The
  way back, scoring numbers from the first 600 zeros, which costs more zeros than it gives
  primes. And the first 600 zeros against the notes of a base (2 pi / ln b): they avoid the
  notes of prime bases and ignore those of 6 and 10. All of it long known (Riemann 1859, Landau
  1911), and the anchor systems say nothing about the tally. Data `riemann/data.js` from
  `tools/riemann.py`; the zeros come from mpmath and are kept in `tools/riemann_zeros.json`.
- **The 13 Times Table** (`times13/`): every product from 1 x 1 to 13 x 13. 169 cells hold 72
  different numbers; 97 of the numbers up to 169 never appear, 16 of them built from small
  primes (128 needs 8 x 16). The multiples of 13 in binary, a map of 1 to 169 by how often each
  appears, and the same count for tables up to 30 x 30 (the multiplication table problem,
  Erdos 1955). Then the table as a block in the loop systems: each cell coloured by where its
  product ends in 28 systems (the 369 relatives, the 187 and 178 families, the repeat families,
  the three anchors, three arms and the seesaw), tiled like the kaleidoscopes, with the diagonal marked, lines where the
  product gains a bit, the first primes along the edges instead of 1 2 3, products with a
  prime on both sides, and the waves of Riemann's zeros (one zero, or all 600 added, which
  lights the edge primes and the squares of primes). Table products end like other numbers in
  every system; they sit between two primes more often, which small factors explain. Counted
  in the browser; `times13/zeros.js` is the list from `tools/riemann_zeros.json`.
- **Is 12 the Limit?** (`limit12/`): the next ring of a times table, forecast from the table
  inside it. Ring N is ring N - 1 plus the edge number (13 x k = 12 x k + k), or twice ring
  N - 1 minus ring N - 2, so no multiplying is needed. A picture of any ring from 2 to 30 with
  its new numbers marked, the forecast square by square with the carries, and a chart of how
  much of each ring is new: a ring is all new exactly when its number is prime (checked to
  400), which is the sieve. Readings can't be forecast the same way: the count of 1s of 13 x k
  is the sum of the counts for 12 x k and k exactly when the addition needs no carry (155 of
  the first 1,000), and the seesaw and three arms almost never add. Counted in the browser.
- **The Ring Is a Seesaw** (`ringsaw/`): the outer ring of a times table (`limit12/`), opened
  out flat at its corner. Mark each square 1 if its number is new and 0 if it is already
  inside; the two arms always match because the table is symmetric, so the ring reads the same
  both ways and balances on the seesaw (`seesaw/`) at every size. Three more facts hold for
  every ring: an arm ends 1 1 (the corner and the square beside it are always new), it starts
  with a 1 only for a prime, and it cannot turn new before (N - 1) / the smallest factor. Every
  arm stacked into one picture up to ring 800 (the primes are the solid rows), the share of
  each ring that is new up to ring 3,000 (primes always all, the rest sliding from 35 to 25 of
  63, level lines at small numbers times a prime, lowest at 2,520), and where one arm alone
  ends on the seesaw. Data `ringsaw/data.js` from `tools/ringsaw.py`.
- **The Tilt From Outside** (`tiltsquare/`): the seesaw's tilt (`seesaw/`) taken apart. Cut the
  binary string in half, turn the right half round, read each half with places 1, 3, 9, 27, and
  the tilt is 3 x (right - left). Which way it tips is just which half is the bigger ordinary
  number. A four-step walkthrough for any number, then every number of 8 to 16 bits as a point
  in a square (left half across, right half turned round up the side): the balanced numbers are
  the diagonal, above it tips right and below tips left. A flat view beside it explains the
  slanted bands on the seesaw page. Primes sit in the top half; every odd number with an odd
  count of bits tips right; and with the turn switched off the multiples of 3, 5 and 7 are
  slanted lines with the primes in the gaps. A rearrangement of the seesaw's own rule, nothing
  new. Worked out in the browser.
- **The Fibonacci Pattern** (`fibpattern/`): binary read with places worth 1, 2, 3, 5, 8 in
  three line-ups (neither moved, binary's 1 at the end, the places' 1 at the end). Two sorted
  pictures side by side, the first 65,536 odd numbers with columns and rows in order of what
  they add, show the picture repeating itself: twin rows and columns (55 + 89 = 144), and rows
  that repeat part of the row above. Against the plain 369, which has even more twin rows but
  makes stripes because its row amounts step by 3. Endings to a million: the usual way every
  number from 3 up ends at 3; with binary's 1 at the end 3, 1 or 5; with the places' 1 at the
  end 1 or 3, close to half each. The several-spellings fact is classical (Zeckendorf). Data
  from `tools/fibpattern.py`; pictures drawn in the browser.
- **The 7 14 21** (`seven/`): the 369 with 7 in place of 3 (places 7, 14, 21, 28, and a
  version with a 1 in front). Both systems are a multiple of one number, the sum of the
  positions that hold a 1, so the 369's lean by 9 turns up unchanged as a lean by 3, still
  driven by 7. For a step of any size from 2 to 9 the driving prime is one whose echo fits
  the step (7 for 3, 31 for 5, 127 for 7); 127 pulls nearly as hard as 7 inside its own
  multiples but is too rare to show on the primes to 2^24. Also 127 against 137, whose
  echo is 68 long. Data from `tools/seven.py`.
- **Moving the 1** (`rotate/`): read an L-bit number with places 2, 4, 8 ... and the top 1
  worth 1, which is 2n + 1 - 2^L. For every prime from 6 to 24 bits, how often the result
  is still prime, against a forecast from small primes alone: a prime dividing 2^L - 1 can
  never divide the result, so lengths like 12 and 24 are rich (2.4 times chance) and
  lengths like 13 and 17 sit at 0.66, the twin prime constant. Data from `tools/rotate.py`.
- **The 369 With a 1** (`one369/`): places that start 1, 3, 6, 9, with the tens handled
  by restarting at each ten (13, 15, 18, 23, 25, 28) or never counting a ten (13, 15,
  18, 22, 24, 27), the second read two ways after 36. What each can make (10 comes
  back; only 2, 5, 8, 11 are missing) and how the primes to 2^24 lean by 2, 9 and the
  last digit, from `tools/one369.py`.
- **The 369** (`369/`), in full "369 kill the 10": the place system 3, 6, 9, 12 with an
  optional bump (+1 on a place) once or every 2 to 8 places. For each: whether 10 can be
  made, how the primes to 2^24 lean by odd/even and by 3 and which single prime drives it
  (`tools/the369.py`), and the system's own trigonometry: on a prime's dial an even place
  gives a cosine and an odd place a sine of half its angle, and their product is the lean
  (exact, in the browser). Every 4 cancels the lean from 5 and wakes 17; every 2 is
  Newman's 1969 result for 3.
- **Primes as Angles** (`angles/`): a prime q as a dial with q spokes. Each binary place
  turns the dial by 360 x 2^k / q degrees, so a number's remainder is where the turns of
  its 1s end, and a multiple of q ends back at the top. Walk any number round any dial,
  see the places draw the echo as a star (echo length = the order of 2 mod q), where
  every prime below a million lands, the right-angle slice of the dial's polygon
  (36, 54, 90 for 5), and a table of echo lengths for primes to 131. Angles are given as
  exact fractions of a turn. A resolution section cuts the circle into any number of
  parts (360, 363, 30, 210, 2310) and shows which dials fit and which marks a prime can
  land on, which is wheel sieving. All in the browser.
- **The Gap of 3** (`gap3/`): binary strings read with places 3, 6, 9, 12 grouped by value.
  Open any group to see its spellings biggest first: the top slot is always a power of 2,
  the second 2^n + 1 (all five Fermat primes sit there), the next odd one 2^n + 3 (the 67s,
  value 3(n+4)), and 3*2^n + 1 (the 97s) sits in value 6(n+2). Every group to 120 with its
  primes, and the leans with 13 in place of 12: the lean from 7 spreads out and a lean from
  5 grows. A last section shows the lean is an echo: an exact product formula (in the
  browser) reproduces the counts, the effect of the extra 1 repeats every 4 places (the
  cycle of 2 mod 5), the 13 is a quarter turn that brings a hidden lean into view, and
  every lean fades with length (x0.59 per 4 places for 5, x0.85 per 3 for 7), gone by
  about 150 bits. Leans from `tools/gap3_lean.py`; the rest in the browser.
- **The Death of Zero** (`deathzero/`): read every 0 digit as a 1 and multiply. Ten
  vanishes, 11 = 2 x 5, grouping stops being safe, and the zero-free numbers to 10,000
  get a new set of primes (835, against 1,010 ordinary ones). Binary read the same way
  collapses to 2^n - 1, while digits 1 and 2 lose nothing. Then binary places worth 3,
  6, 9, 12: repeats start at the 4's place, every spelling of a value is listed, and
  primes below 2^21 lean away from values that are multiples of 9, a lean that comes
  entirely from skipping multiples of 7. The same happens for the Mersenne primes 31
  (by 15) and 127 (by 21), with the first 2^p multiples of 2^p - 1 always landing on 0
  for odd p. Lean data to 2^26 from `tools/mersenne_lean.py`; the rest is in the browser.
  Also the lean one length at a time (counted exactly to 48 bits: it keeps time in 3s, and the
  primes sit on the skip-the-7s forecast at every length, shown out of 33 or per cent), and the
  order the remainders come in: one odd number to the next never repeats a remainder and goes
  round 0, 6, 3 with chance 5/7 and 0, 3, 6 with chance 2/7; the change is 6 less 3 for every pair
  of trailing 1s; neighbouring primes follow the same fractions for their gap
  (`tools/deathzero_order.py`). Places worth 3, 6, 9, 13 (every number ending in 3, 6 or 9) added
  the ordinary way: only 16 values can't be made (1, 2, 4, 5, 7, 8, 10, 11, 14, 17, 20, 21, 24, 27,
  30, 40), so the tens are the last numbers to exist and 50 is the first (proved: place endings are
  multiples of 3, so a ten needs endings summing to 30, at least four places). Added in no-tens
  counting it is 3, 6, 9, 12 renamed.

- **Reading a Number in Base 3** (`read3/`): any number written in zero-free base 3
  and its remainders read off the digits. The last digit gives mod 3, the alternating
  digit sum gives mod 4, the last two digits give mod 9, and the pair picks the mod 12
  cell on a 3 by 4 grid (the Chinese remainder theorem). Example cards for the first
  primes and every prime below a million dropped into the grid, all in the browser.
- **Remainders Without a Zero** (`zfmod/`): one remainder rule for any base, with or
  without a zero. Find the shortest k where b^k leaves 1 (add blocks of k digits) or -1
  (alternate them); if every prime of the divisor divides the base, read the last digits.
  Try any base 2 to 16 and divisor, a grid of every base and divisor up to 16, and 13 in
  bases 3, 10 and 13. Checked by `tools/zf_mod.py`.
- **The Power-of-3 Primes** (`pow3/`): primes q where a prime p splits once root q is
  allowed exactly when p is plus or minus a power of 3 mod q. 2,053 below 200,000, all
  1 more than a multiple of 12, about 46% of those. Pick one to see its remainders on a
  dial and which primes split; why only 13 can be read off base 3 digits. Data and a
  reciprocity check from `tools/pow3_primes.py`.
- **Which Primes Split, Read in Base 3** (`split13/`): 13 is 111 in base 3, so folding a
  number's base 3 digits in blocks of three gives its remainder mod 13. A prime splits in
  the root 13 world exactly when the folded block is all 0s and 1s (all 1s and 2s in
  zero-free base 3). Checked on every prime to 2 million by `tools/split13_ternary.py`.
- **One Slot, Three Bases** (`translate/`): inside a family, last digits translate
  between bases. Base 13's last digit fixes base 5's and base 7's, and those two
  together fix base 13's, because 4 times 3 is 12. Three rings with one hand, the
  grid of pairings, and one level up: base 61's last digit fixes bases 5, 7, 11 and 13
  and names the hour on the 60-hour clock. Data from `tools/translate_bases.py`.
- **Reading the Register in Base 13** (`base13/`): powers of two go all the way round
  mod 13, so the last base 13 digit of a 67s or 97s number names its slot on the
  twelve-slot register. A dial of slots and digits, three laps written in base 13, the
  five digits every known prime ends in, how the gaps of the 6n plus or minus 1 rule
  look in base 13, and the digit tests base 13 makes easy (digit sum for the rule,
  alternating sums for 7, 5 and 17). Data from `tools/base13.py`.
- **Base 13 Without a Zero** (`bijective13/`): the primes in bijective base 13 (digits 1 to 9,
  A, B, C, D and no 0), the first 100,000 lined up both ways with a lookup. The repeated digit
  sum is the remainder by 12 with D taking 1's place, so every prime above 3 has root 5, 7, B or
  D; it matches the prime's last digit in bijective base 12; and it says which primes split when
  3 carries two columns over (numbers a + b root 3: roots B and D split, 5 and 7 stay prime).
  Also DDD = 3 x 13 x 61. Data from `tools/bijective13.py`.
- **Carryless Base 3** (`carryless3/`): bijective base 3 with the carries dropped from
  multiplication, so 12 x 12 = 111 and 13 splits into 5 x 5. 3 becomes the zero, 2 x 2 = 1,
  and the primes are the irreducible polynomials mod 3 (6, 6, 16, 36, 96, 232 by length).
  Against the ordinary primes to 100,000: 8,136 carryless primes, 1,246 prime both ways (about
  1.6 times chance, all from skipping multiples of 3). Rules in the carryless-only primes, the
  strings-of-ones rule, a gap test that finds nothing, prime grids, carryless base 13 (clean)
  and base 12 (breaks), and other carry rules. Data from `tools/carryless3.py`.
  An exact formula section: the count of each length (Gauss), every length multiplying out to a
  number written in 1s and 3s (1313...131 for a prime number of places), the exact divisibility test
  that gives (a digit rule for 3 and 4 digits), the nth carryless prime with no error (checked on
  every n up to 11 digits), and a formula with no testing at all: the j-th Lyndon word of length d,
  read in base 3 as k, gives the prime whose roots are the k-th, 3k-th, 9k-th ... powers of a root of
  one fixed primitive prime (checked to make every prime exactly once, on every length up to 11
  digits). Checked by `tools/carryless3_exact.py`.
- **Bases 6 and 9 Without a Zero** (`bijective69/`): with the ordinary carry, base 6's last digit
  shows the 6n plus or minus 1 rule and base 9's last digit is the decimal digital root. With the
  carries dropped, base 6 is base 2 and base 3 glued together (its primes are disguised base 2 and
  base 3 primes, 2*I3 + 2*I2 of each length), base 9 wrapping at 9 breaks (3 x 3 = 0, long numbers
  that act like 1, x^2 made ten ways), and base 9 with digits multiplying like i is clean again
  (8*I9 of each length; strings of ones never prime past 11; base 3 primes of odd length split).
  Data from `tools/bijective69.py`.
- **Base 7 Without a Zero** (`bijective7/`): every prime above 3 has digital root 5 or 7 (the
  mirror of base 6's last digit); 67 is 124, and its remainder 7 by 12 puts a 7 in its base 7
  root, base 12 last digit and base 13 root. Carryless base 7 is clean (6 x Gauss's count of each
  length, 3-digit primes multiplying to 1777771...1, x^2 - 3 staying prime), 67 = 124 splits there
  as 16 x 13, and 2^k + 3 is a multiple of 7 whenever k is 2 more than a multiple of 3, so known
  67s primes end in 4 or 5. Data from `tools/bijective7.py`.
- **Carryless Ten** (`carryless10/`): wrapping at 10 = 2 x 5 splits a carryless number into a base 2
  shadow and a base 5 shadow, so carryless ten primes are disguised base 5 primes (every digit but the
  last even) or disguised base 2 primes (every digit but the last 5 or A): 4*I5 + 4*I2 of each length.
  Carryless base 2 (no-zero digits 1, 2): Gauss's count, no twins, the primes of a prime length d+1
  multiply to 2^d - 1 ones, which is the Mersenne number 2^(2^d - 1) - 1 (7, 127, 2^31 - 1,
  2^127 - 1); the Lyndon-word generator checked to 13 digits. Why the glue multiplies bases (2, 3
  and 7 give 42) and why ordinary ten stays hard. Data from `tools/carryless10.py`.
- **Where the Carries Go** (`carries/`): one multiplication done both ways, column by column, in
  base 2, 3 or 10, with the carries and the differing digits marked. Ordinary = carryless + the sum
  of floor(T_i / b) * b^(i+1) over the column totals T_i. On random pairs the two answers agree on
  a fixed short tail at the right (about 6 binary, 3.5 ternary, 1.6 decimal digits, whatever the
  length) and differ like unrelated numbers past it; the biggest carry grows with the length. And
  whether ordinary primes lean toward carryless primes (barely in binary, not in ternary). Data from
  `tools/carries.py`.
- **The Root 3 World** (`root3/`): let 3 carry two columns over and numbers become a + b root 3.
  Primes 1 or 11 more than a multiple of 12 split, 5 or 7 stay prime, 2 and 3 become squares; the
  same split decides whether x^2 - 3 factors in carryless base p; every 97s prime splits, a 67s
  prime splits exactly when its power is odd (rare, because half the odd powers are multiples of
  5), and only 13, 97 and 193 are a square minus 3. Data from `tools/root3.py`.
- **The Twelve-Slot Register** (`register/`): the powers of the 67s laid twelve to a
  row. 5, 7 and 13 rule out seven of the twelve columns for ever, and every known prime
  from power 3 on sits in the other five. The 97s' register is the same one read
  backwards, checked for every prime under 3,000. Also the ideas that did not hold
  (base 7, base 8, peaks and dips of the two-digit path) and what testing the next
  candidates would take. Data from `tools/register12.py`. The search for mixes of
  families that end like the 67s is `tools/ending_mix.py`.

- **Seven Rabbit Holes** (`holes/`): seven attempts to find a rule for where primes fall
  in the families, each tested on fresh data. Programs `tools/hole1_forecast.py` to
  `tools/hole7_thirds.py`; `tools/holes_build.py` gathers the first six holes' results for the page.

- **Bases 0, 1, 2 and 8** (`bases/`): tally marks, binary and base 8. A tally read
  in base 4 is the 0101 family, the families counted in base 8, and which base 8
  digits each family can ever use. Data from `tools/base8_study.py`.

- `tools/base3_as_base10.py`: each prime's base 3 digits read as an ordinary number
  (the reading and the prime always differ by a multiple of 7).
- `tools/clock_octal.py`: the clock's dead hours read off the front digit in base 8
  (and base 16, 1,024, 4,096): front digit plus 3 gives the small prime.
- `tools/prime_bits.py`: how many bits the nth prime has (the bands between powers of
  two, counted to 36 bits, and how well a formula from the position alone does).
- `tools/family_clock.py`: the 60-hour clocks for the 67s and 97s (which powers can
  never give a prime) and a check of the prime forecast against the known primes.
- `tools/converge.py`: whether last-digit shares settle, for every repeating block of
  bits up to ten long and for the two patterns that never repeat.
- `tools/repdigit_families.py`: the 45 families made from 1, 11, 111 ... 99999 (bits on
  repeat, like the 666s): last-digit loops and shares, and primes against expectation.
- `tools/base_sweep.py`: the stale-or-echoing count repeated in bases 3 to 14 (and a
  quick look at bigger even bases).
- `tools/block_search.py` and `tools/block_spread.py`: primes on every thread of the
  block families (0011, 000111, 00001111 and so on) up to 20,000 bits, and a test of
  whether the spread across threads is more uneven than chance.

- **The Timeline** (`timeline/`): everything the site turned up, in the order it turned up:
  patterns, proofs, rules that held on fresh data, dead ends and prime tests. Each date is read
  from the change history by `tools/timeline.py`, which holds the list of entries; the big prime
  tests take their times from the PFGW log files instead.

- **The Proofs** (`proofs/`): the written-out, dated proofs: the 97s are level
  past the last digit, the 67s past the second place, every "power of two plus c"
  family stops at the bit length of c, and the 0101 and 1010 echo never stops.

- **All the Families** (`families/`): all eight families in two tables, and the
  rules that hold for every one of them.

- **Primes in the Families** (`primes/`): every prime up to 100,000, which of
  them are family members, and a search of every family number up to 20,000 bits
  for primes (`tools/prime_search.py`, results in `tools/primes_found.json`).

`tools/count_families.js` is the Node script that counted the digit totals for
20,000, 50,000 and 100,000 numbers (`node count_families.js holy`, `67`, `111000`, `101`, `666` or `fib`).
Those sizes are too slow to count in a browser, so the results are stored in
each page's `script.js`.

## Run it

Open `index.html` in a browser. That's all.

## Add a project

1. Make a folder with its own `index.html`, `style.css` and `script.js`.
2. Copy the `<a class="card">` block in the top-level `index.html` and point it
   at the new folder.
   Put it in the right `<section class="cat">`. Each group heading opens and closes
   (only "Start here" starts open), searching opens every group with a match, and the
   page counts on the headings and the category chips are counted by the script.

Keep links relative (`1010/`, `../`), so the site works from a subfolder
on GitHub Pages as well as from the file system.
