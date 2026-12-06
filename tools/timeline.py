"""The timeline: what turned up, in the order it turned up.

Each entry names the change in this site's history where the thing was first posted.
The date and time are read from that record, never typed in by hand, so the page can't
drift from the history. A few entries (the big prime tests) were never posted as a change;
those carry the time from the test program's own log files and say so.

Kinds:
  found   a pattern, counted or measured
  proved  settled by an argument, for every row
  held    a rule built on one set of numbers that held on numbers it hadn't seen
  none    tested, and nothing was there
  hunt    a search for primes, or a run of tests

  python timeline.py     (writes timeline.json and ../timeline/data.js)
Needs git on the path, and clock/known-primes.txt for the check on the test logs.
"""
import json
import os
import re
import subprocess
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REPO = "https://github.com/SebastianHagemeyer/showcase/commit/"
PFGW = "C:/bin/pfgw"

# (record, kind, title, note, page, known)
# record is a commit, or "log:YYYY-MM-DD HH:MM" for a time taken from a test log.
# known = True marks a fact that was already well known, met along the way.
E = [
    # ---- 1 December ----
    ("dec5e44", "found", "The 0101 and 1010 families favour different digits",
     "Two families of binary numbers, 0101... and 1010..., and the decimal digits each one ends in. Where it all started.",
     "holy1010", False),
    ("49eeff5", "found", "The first correction",
     "Counting out to 5,000 numbers showed the first last-digit claim was wrong, and it was fixed within the hour.",
     "holy1010", False),
    ("7fc714a", "found", "The 101010 signal",
     "42, 21 and 67 drawn as square waves. 101010 is the busiest signal a wire can carry.",
     "signal", False),
    ("6d2829a", "found", "67 turns up",
     "Flipping a number's bits, and what 67 becomes when flipped. 67 is the lopsided signal.",
     "signal", False),
    ("744df02", "found", "Holy numbers are the fastest odd numbers to reach 1",
     "Noted on the Holy page, then drawn as a scatter chart of steps for every number.",
     "holy1010", False),
    ("91fbfd8", "found", "The 67s and the 97s",
     "67 is 1000011 and its mirror image 97 is 1100001. Widen the gap of zeros and each becomes a family: a power of two plus 3, and 3 times a power of two plus 1.",
     "67", False),
    ("311238b", "found", "The 111000 families and the block rule",
     "Three bits on, three bits off. The 000111s end in every odd digit and the 111000s in every even digit, each in a fixed loop of six.",
     "111000", False),
    ("19d66fc", "found", "How far in the digit pattern carries",
     "Exact place-by-place digit tables, nine places deep, on the three family pages.",
     "67", False),
    ("c4295f6", "found", "The 1null1 families, the weakest signal",
     "A 1 at each end with zeros between. Only the last digit has a pattern.",
     "101", False),
    ("3d3eb93", "found", "Eight families side by side, and the rules they share",
     "The first overview, and the first prime search tool.",
     "families", False),
    ("7a0ef85", "hunt", "First prime search: every family to 20,000 bits",
     "Every prime up to 100,000 marked by family, and every family number up to 20,000 bits tested.",
     "primes", False),
    ("f8e920a", "found", "The 666 families",
     "The bits of 666 written out one at a time and repeated, with the mirror family from 357.",
     "666", False),
    ("68cca54", "found", "Mixing the families",
     "Invert one family by another, or subtract them, row by row. Known families come out: Jacobsthal, Thabit, the sevenths.",
     "mix", False),
    ("22537b2", "hunt", "The odd rows of the 1010 by 101 mix, searched to row 20,001",
     "18 prime rows, from row 3 to row 15,007, and the two row rules.",
     "mix", False),
    ("0b3c0da", "found", "The Fibonacci family",
     "A 1 on every Fibonacci row and a 0 on every other. The pattern never repeats.",
     "fib", False),
    ("a0b97ba", "proved", "666 is ten bits of 1010, minus 16",
     "Found by subtracting every family from the strongest signals: 666 = 682 - 16.",
     "mix", False),
    ("e778c95", "found", "How related the twelve families are",
     "Fingerprints, a map, identities and unions.",
     "families", False),
    ("74efdd9", "proved", "The 67s' prime rows never have a digital root of 3, 6 or 9",
     "Seen in the digital roots of the prime rows, and it holds for every row.",
     "primes", False),
    ("58b3e6a", "found", "The 24-hour clock",
     "Modulo 3 and modulo 8 together. Primes bigger than 3 only land on eight of the 24 hours.",
     "modulo", True),
    ("a158588", "found", "Rigid, leaky or echoing",
     "A sweep of 2,000 one-bit families, nine places deep, sorts them three ways. The first sight of the echo.",
     "families", False),
    ("76a4827", "found", "The whole map: thirteen families",
     "All thirteen families in one place, and which of the eight rules survive.",
     "atlas", False),
    ("66759af", "proved", "The 97s and the 67s hold their patterns for ever",
     "Three proofs posted together: the 97s are level past the last digit, the 67s past the second place, and every cousin of the 67s stops at the bit length of the number added.",
     "proofs", False),
    ("33447b2", "found", "A closed formula for every family and mix",
     "Each one checked in the browser against the pattern built bit by bit.",
     "formulas", False),
    ("69b7b62", "proved", "The 0101 and 1010 echo never stops",
     "The gap shrinks 25 times every two places and never reaches zero.",
     "proofs", False),
    ("5f1b966", "proved", "Every prime past 2 has an odd number of 1s in base 3",
     "One of three patterns in the primes written in base 3.",
     "primes", True),
    ("abf117f", "proved", "The proofs, written out and dated",
     "The page that keeps the arguments, each with its date and its public record.",
     "proofs", False),
    ("c19e381", "found", "Bases 0, 1, 2 and 8",
     "A tally read in base 4 is the 0101 family, and the families counted in base 8.",
     "bases", False),
    # ---- 2 December ----
    ("1704063", "found", "Stale or echoing, in bases 3 to 14",
     "The same search repeated in other bases. Base 6 is base 10's twin.",
     "bases", False),
    ("7845d78", "found", "The 60-hour clocks for the 67s and 97s",
     "Which powers can never give a prime. Also the base rule tested on 39 more bases, with 3 misses.",
     "primes", False),
    ("fe796bb", "found", "Does every pattern settle?",
     "Repeating blocks always do, the prime family does slowly, and the Fibonacci family never does.",
     "atlas", False),
    ("bb55b27", "found", "Every repeated-digit family from 1 to 99999",
     "Where the eight families with no echo were first noticed.",
     "repdigits", False),
    ("9d72a9d", "held", "About 8.3 primes each time the power grows tenfold",
     "One line for both the 67s and the 97s. Built on the search to power 20,000, then checked against the published lists, which run more than a hundred times further.",
     "holes", False),
    ("9d72a9d", "held", "A formula that ranks 1,000 cousin families by how rich they are",
     "Made from small primes alone, with no number tested for primality. It held when every cousin was searched to power 2,000.",
     "holes", False),
    ("9d72a9d", "none", "A learning machine on the digits of bases 2 to 16",
     "It rediscovers 'does it divide by a small prime' and nothing else. Past the sieve it's a coin flip.",
     "holes", False),
    ("9d72a9d", "held", "Endings in several bases narrow down the next prime",
     "Right about a quarter of the time with five bases, twice a blind guess. The edge fades as primes get bigger.",
     "holes", False),
    ("9d72a9d", "found", "A family that picks its own bits",
     "A prime every 10 rows or so, for as long as you like. Already in the sequence database as A261270, added in 2015.",
     "holes", True),
    ("9d72a9d", "proved", "The 67s and 97s are each other read backwards",
     "And the 97s' clock is the 67s' clock run in reverse, so both have 22 live hours out of 60.",
     "holes", False),
    ("f4e1a2e", "proved", "A prime's base 3 digits, read as an ordinary number",
     "The reading and the prime always differ by a multiple of 7.",
     "primes", False),
    ("292be52", "found", "How many bits the nth prime has",
     "Bands between powers of two, and a formula from the position alone that is right for 99.4% of the first 100,000.",
     "primes", False),
    ("c3be6f3", "found", "The clock in base 60",
     "Every known prime of the 67s and 97s with its power in base 60, bigger clocks, and each live hour's share of future primes.",
     "clock", False),
    ("acfcb41", "found", "The counters",
     "Mixed radix counters named by their lane tops, with a lamp for 'not empty' and 'full', and the primes tallied by lamp pattern.",
     "counters", False),
    ("9f0f33d", "none", "A formula for the nth prime of the 67s and 97s",
     "A geometric law fits roughly and drifts when used as a forecast. What's left over passes three tests for pure chance.",
     "clock", False),
    ("005b69d", "found", "A formula for every power that could still be prime",
     "The candidates the clock allows, lap by lap, and how the list thins as more small primes are used.",
     "clock", False),
    ("e7154ee", "found", "The numbers that don't echo",
     "Which numbers, sent as bits on repeat, leave no lopsided decimal digits behind, and a rule for them.",
     "echo", False),
    ("25dd007", "proved", "The general echo rule, with proof",
     "A depth for every family and one balance that decides it. Written up as a PDF with a draft sequence entry, and a correction to Rule 2.",
     "echo", False),
    ("fe53a76", "found", "The twelve-slot register",
     "5, 7 and 13 rule out seven of twelve columns for ever. Every known 67s prime from power 3 on sits in the other five, and the 97s use the same five read backwards.",
     "register", False),
    ("log:2026-12-02 13:56", "hunt", "The first tests past the largest known 67s prime",
     "12 candidates from power 2,205,496 to 2,205,648, tested with PFGW. All composite.",
     "register", False),
    ("522616e", "proved", "Level in every place but the last: infinitely many",
     "For example 2^m + 1 with m one more than a multiple of 4 and m + 1 not a multiple of 5.",
     "echo", False),
    ("c8d19b1", "none", "About fifty tests for a link between the echo families and the primes",
     "None found.",
     "echo", False),
    ("log:2026-12-02 16:24", "none", "A thread through the known prime powers",
     "Fixed steps, ratios, multiply-then-add and two-back formulas, each tried against the 58 known powers. No thread survives.",
     "register", False),
    ("log:2026-12-02 16:24", "hunt", "Twelve more candidates",
     "Powers 2,205,664 to 2,205,768. All composite. That makes 24 tested past the largest known, with no new prime.",
     "register", False),
    ("log:2026-12-02 16:27", "hunt", "The published list reproduced",
     "Every surviving power up to 26,000 retested from scratch: VERIFY_LINE",
     "clock", False),
    ("dee583a", "found", "6n plus or minus 1 as a binary pattern",
     "The six marks 100010 along the number line, and the drop-the-last-bit test.",
     "sixn", True),
    ("d4c3acd", "found", "Every echo is two numbers",
     "All 3,262 families up to 4,095 that echo for ever fade by exactly 5 per place once they settle.",
     "echo-fade", False),
    ("d4c3acd", "proved", "The awkward gaps are exact thirds",
     "The seventh rabbit hole: gaps like 3.33 and 0.67 are set by the length of the block. Those families land on primes exactly as often as the round ones.",
     "holes", False),
    ("fa21255", "found", "The 67s and 97s on the wheel",
     "Every 67s number is 6n + 1 and 6n - 1 by turns, and every 97s number is 6n + 1.",
     "wheel", False),
    ("log:2026-12-02 17:39", "hunt", "The eight largest known 67s primes, confirmed",
     "Powers 685,578 to 2,205,444 all pass again as probable primes.",
     "clock", False),
    ("a94bfc3", "found", "The gaps between primes in base 2 and base 5",
     "The 664,578 gaps up to ten million: trailing zeros, last base 5 digit, and the boost each small prime gives.",
     "gaps", False),
    ("648c1bb", "found", "Which clock is the right one",
     "24 and 18 are the 6-hour clock stretched. Doubling families reach two prime hours at most.",
     "clocks", False),
    ("2656841", "found", "Ten without a zero",
     "Two ways to stop a 0 wiping out a digit product, and where every number to a million ends up under each.",
     "nozero", False),
    ("09769af", "found", "The echo without a zero",
     "In zero-free ten no family stays level, and only 16 keep a clean fade by 5. The cause is a borrow from the digit above.",
     "echo-nozero", False),
    ("09769af", "found", "Base 13 reads the register",
     "Powers of two go all the way round mod 13, so the last base 13 digit of a 67s or 97s number names its slot.",
     "base13", False),
    ("09769af", "found", "One slot, three bases",
     "Inside a family, base 13's last digit fixes base 5's and base 7's, and those two together fix base 13's.",
     "translate", False),
    # ---- 3 December ----
    ("0cd43b3", "found", "Bases 13, 6, 9 and 7 without a zero",
     "Every prime above 3 has a root of 5, 7, B or D in zero-free base 13, and 5 or 7 in zero-free base 7.",
     "bijective13", False),
    ("0cd43b3", "found", "Carryless base 3",
     "Drop the carries and 13 splits into 5 x 5. The primes become the irreducible polynomials mod 3, so the counting and the generating formulas are classical ones in new digits.",
     "carryless3", True),
    ("0cd43b3", "found", "Carryless ten is base 2 and base 5 glued together",
     "Its primes are base 5 primes or base 2 primes in disguise.",
     "carryless10", True),
    ("0cd43b3", "found", "The root 3 world",
     "Let 3 carry two columns over. Every 97s prime splits, and a 67s prime splits exactly when its power is odd.",
     "root3", False),
    ("0cd43b3", "found", "Where the carries go",
     "Ordinary and carryless answers agree on a short fixed tail at the right and differ like unrelated numbers past it.",
     "carries", False),
    ("6c4ca3f", "found", "Change the carry",
     "Long multiplication in base 3 under four carry rules. Each rule turns out to be a number system of its own.",
     "carry", True),
    ("6c4ca3f", "found", "Which primes split, read in base 3",
     "13 is 111 in base 3, so folding a number's base 3 digits in threes gives its remainder by 13. Checked on every prime to 2 million.",
     "split13", False),
    ("c14c61e", "found", "The power-of-3 primes",
     "Primes q where another prime splits exactly when it is plus or minus a power of 3 mod q. 2,053 of them below 200,000, all 1 more than a multiple of 12.",
     "pow3", False),
    ("3086072", "found", "Remainders without a zero",
     "One remainder rule for any base, with or without a zero.",
     "zfmod", True),
    ("21b0484", "found", "The race",
     "For every divisor from 3 to 21, the non-square remainders lead the square ones, prime by prime up to 10 million.",
     "race", True),
    ("c2749cf", "found", "Reading a number in base 3",
     "The last digit gives the remainder by 3, the alternating digit sum by 4, and the pair picks a cell on a 3 by 4 grid.",
     "read3", True),
    ("8eb4ab0", "found", "The death of zero",
     "Read every 0 digit as a 1 and multiply. Ten vanishes, 11 becomes 2 x 5, and the zero-free numbers get a new set of primes.",
     "deathzero", False),
    ("f4b2082", "found", "The Mersenne leans: 7, 31, 127",
     "The leans that come from the primes written as a run of 1s.",
     "deathzero", False),
    ("064df9f", "found", "Binary places worth 3, 6, 9, 12",
     "The start of the 369. Primes lean away from values that are multiples of 9, and this is where 10 hides.",
     "deathzero", False),
    ("3ec2549", "found", "The gap of 3",
     "Group the strings by value. The top slot is always a power of 2, the second a power of 2 plus 1, and the 67s and 97s each have a slot of their own.",
     "gap3", False),
    ("4c3786d", "found", "Why the Mersenne dots miss",
     "Partners, thinning and noise, and a lean that fades.",
     "deathzero", False),
    ("6186447", "found", "The lean is an echo",
     "An exact formula for the lean, a quarter turn, and a fade.",
     "gap3", False),
    ("056d6aa", "found", "Primes as angles",
     "A prime as a dial. Each binary place turns it, and a multiple ends back at the top. The echo length is how many places it takes to come round.",
     "angles", True),
    ("6aef4b8", "found", "A better resolution than 360",
     "Angles as exact fractions of a turn.",
     "angles", False),
    ("a09631f", "found", "The 369, kill the 10",
     "Places worth 3, 6, 9, 12, so 10 can never be made. A bump gives it an echo, and it has a sine and cosine of its own.",
     "369", False),
    ("fe0912f", "found", "The 369 with a 1",
     "Start the places at 1, 3, 6, 9 and handle the tens two ways. The 1 brings the 10 back, and 7 keeps driving the lean.",
     "one369", False),
    ("fe0912f", "found", "Spellings",
     "How many binary strings give each value in every 369 family.",
     "spellings", False),
    ("95f983f", "found", "Overlap and subtract",
     "The 97s' digit table minus the 67s'. What the families share cancels and one carry is left.",
     "subtract", False),
    ("0c25d1d", "found", "Ordinary carry arithmetic",
     "Column addition with the carries shown, and how often a carry happens in each base.",
     "ordinary", True),
    ("1fc7114", "found", "The 7 14 21",
     "The 369 with 7 in place of 3. Its big lean is the 369's lean by 9, moved to 3 and still driven by 7, because both systems are a multiple of the same place sum.",
     "seven", False),
    ("1fc7114", "none", "A channel of its own for 7",
     "It would be 127, the prime whose echo is 7 long. On the primes to 24 bits its lean is the size of chance, and 137, with an echo 68 long, shows nothing at all.",
     "seven", False),
    ("1fc7114", "held", "Moving the 1: the length decides",
     "Read a prime with places 2, 4, 8 and the 1 at the end. 65% are still prime at 12 bits and 18% at 13, and a forecast from small primes alone matches every length counted.",
     "rotate", False),
    ("98b7a3a", "found", "The 1 at the end: 67 reads as 42",
     "Line a number up with places 2, 4, 8 and the 1's place last, then read it in the 369. 67 becomes 42, 33 stays 33, and every number to a million ends at 30, 33, 63 or the signal loop: 27, 39, 42.",
     "oneend", False),
    ("98b7a3a", "found", "The primes with the 1 at the end",
     "7 is still the channel. Pooled, the lean halves because the remainder the primes avoid moves with the length, and what's left after 7 is inside chance. Length by length that part is mixed.",
     "oneend", False),
    ("d749a5c", "found", "Settle, loop or run away",
     "The same repeated translation in eight families. 3 6 9 13 has five stopping points and no loop, 1 3 6 9 13 is nearly all loop, and only places that grow faster than doubling, like powers of 3, run away.",
     "oneend", False),
    ("916d416", "proved", "Three numbers read as themselves: 30, 33 and 63",
     "In the 369 with the 1 at the end. In binary they are 11110, 100001 and 111111, and every chain ends on one of them or in the signal loop. 3 is the only step above 1 where all three shapes work.",
     "oneend", False),
    ("916d416", "none", "A cleaner channel with the 1 at the end",
     "Up to 24 bits it looked as if 7 explained the whole lean once the 1 was moved. Run to 28 bits, the two alignments leave the same sliver. It was noise.",
     "oneend", False),
    ("1ae9596", "found", "The 3 at the end: 13 reads as 21",
     "Move the 3 instead of the 1: places worth 6, 9, 12 and the 3 last, binary the usual way. 13 reads as 21, 21 reads as itself, and every number ends at 9, 21, 63 or the loop 30, 39. Moving both the 1 and the 3 is the usual reading again.",
     "threeend", False),
    ("1e2bf8f", "found", "The Fibonacci pattern repeats itself",
     "Binary read with places worth 1, 2, 3, 5, 8. With the columns and rows sorted the picture is full of twin rows and shifted copies, because Fibonacci numbers add up to each other. The 369 has twins too but makes stripes, since its row amounts step by 3.",
     "fibpattern", False),
    ("82fda73", "proved", "The mirror law: 30 follows from 33",
     "In the 369 with the 1 at the end, swap every 0 and 1 of an odd number and the two readings add up to every place for that length. At 6 bits that total is 63, so once 33 reads as itself its mirror 30 must too. And 67 and its mirror 60 both read as 42, half of 84.",
     "selfread", False),
    ("a2a9830", "found", "An echo is one note",
     "Split a family's digit counts into tones, the way a spectrum splits a sound. Past the last digit 10,740 of 16,383 families sound only the even-against-odd tone, a fifth as loud each place, and the 390 no-echo families are silent. The echo page's rules again, in the language of sound.",
     "tones", True),
    ("38d1c37", "proved", "What comes before what: 5/7 and 2/7",
     "In the 369, one odd number to the next never leaves the same remainder by 9. It goes round 0, 6, 3 with chance 5/7 and 0, 3, 6 with chance 2/7, and the change is 6 less 3 for every pair of 1s the number ends in. Neighbouring primes follow the same fractions for their gap.",
     "deathzero", False),
    ("38d1c37", "found", "The 7 lean, one length at a time",
     "Counted exactly to 48 bits: the multiples of 7 start all on remainder 0 and swap places every 3 bits on the way to a third each, and the primes sit on the skip-the-7s forecast at every length.",
     "deathzero", False),
    ("97ae0d2", "found", "Interlocking blocks: silence survives unless 5 gets in",
     "Build a family from two no-echo blocks in an order that never repeats. In Fibonacci order all 650 pairs head for level. In Thue-Morse order 164 keep an echo, exactly the pairs whose join is a multiple of 5. The Thue-Morse bits on their own end in six digits twice as often as the other four.",
     "interlock", False),
    ("2752427", "proved", "Interlocking blocks: the last digit is proved",
     "The Thue-Morse family ends in 0, 1, 2, 3, 5 or 6 exactly twice as often as in 4, 7, 8 or 9. Two blocks in Thue-Morse order keep an echo for ever when their values add to a multiple of 5, and settle otherwise. In Fibonacci order they settle unless both are multiples of 5. Places further in are still counts.",
     "proofs", False),
    ("1e34e3d", "none", "Sliding and subtracting the 369 pictures to fit the primes",
     "32,776 slides and 163,880 subtractions of 3 6 9 13 and plain 369 endings. The best move the primes in or out of the green by a point or two, none keeps its direction on numbers one bit longer, and most of it goes when the multiples of 3 to 13 are removed. Inside an ending, primes look like look-alikes.",
     "overlay", False),
    ("1e34e3d", "found", "Seams and streaks",
     "A 369 picture has seams because its places keep growing. The primes' streaks have none because dividing by 3, 5 or 7 is a reading whose places repeat: 1 2 1 2, 1 2 4 3, 1 2 4. Overlay every such family and take them away and what is left is the primes: the sieve.",
     "overlay", True),
    ("161cf39", "found", "Kaleidoscopes: what every family's picture shares",
     "Sorted, every family's picture is slanted stripes, and four copies with every other one flipped always join. Places on repeat give chunky blocks, and read with nothing moved at a matching width the picture is exactly its own mirror image. Places 1 2 4 on repeat turn out to be casting out sevens: the digital root in base 8, which is long known.",
     "kaleidoscope", False),
    ("ad20fd4", "proved", "A rule that holds for 288 quadrillion numbers, then fails",
     "Places 1 2 on repeat, read with the 1 at the end. If a number with its 1 moved to the end is a multiple of 3, it ends at 3. True for every number below 2^58 - 1. That number, 58 ones in a row, reads as 87, then 8, then 1.",
     "proofs", False),
    ("51a9f4c", "proved", "Places 1 2 4 on repeat are casting out sevens",
     "Read with nothing moved, the reading adds up a number's digits in base 8, so the chain stops at the remainder by 7. Places 1 2 give the remainder by 3 and 1 2 4 8 the remainder by 15. It is the digital root in another base, long known.",
     "proofs", True),
    ("bb87536", "found", "The 369 without a 10",
     "Take the 10 out of the places, the adding and the names together and nothing changes but the names: it is the plain 369 again. Take it out of the adding only and the plain 369's endings change completely. With the 1 at the end four endings become nine, and five of the nine are the endings of 3 6 9 13.",
     "no10", False),
    ("bff42c2", "found", "Rediscovering Pascal's triangle, in binary",
     "Read an odd number in the plain 369 with nothing moved and again with the 1 at the end. The two differ by 3 for every 0 in the number. Draw the gap and it is a quilt, and the odd numbers of one length, counted by how many 0s they have, are a row of Pascal's triangle. Long known: this is only the way in.",
     "no10", True),
    ("5a68291", "found", "Six switches round an anchor",
     "Places -7 -5 -1 on the left take away and 1 3 9 on the right add. They make every number from -13 to 13, and 13 a side is the only way to balance 1, 1, 3, 5, 7 and 9. Keeping the zeros in front of a bigger number gives a loop, 1, 9, 8, -1, -9, -8, and 11 and 109 read as themselves.",
     "anchor", False),
    ("5a68291", "found", "The zeros of the anchor come in two kinds",
     "With k sets of six switches exactly (3 x 6^k + 2) / 5 strings make 0. 4^k of them cancel inside each set: always the same backwards, always multiples of 3, never prime. The rest are carry zeros, where one set pays off the next, and they exist only while sets are under 14 times apart.",
     "anchorzero", False),
    ("368c5a5", "found", "The staircase: 27, 39, 42",
     "With the 1 at the end a step is the ordinary reading plus 3 for every 0. 27, 39 and 42 all read as 36 and have one, two and three 0s, so the loop is up 3, up 6, down 9. Among places in equal steps of 1 to 60, only the 3 has a loop whose numbers all read the same.",
     "no10", False),
    ("880426e", "found", "Riemann's zeros, read off the primes",
     "Add one wave for every prime and the total spikes at 14.13, 21.02, 25.01 and on: Riemann's zeros, found with ordinary numbers only. Each spike grows by the same step each time the primes go ten times further. Riemann's own discovery, from 1859.",
     "riemann", True),
    ("880426e", "found", "The zeros dodge the notes of prime bases",
     "A base's note is the wave that repeats each time a number gains one digit. Of the first 600 zeros, 68 sit near a note of base 2 where chance gives 120, and bases 3, 7 and 11 are the same. Bases 6 and 10 show nothing. Landau's formula, from 1911.",
     "riemann", True),
    ("6a6dfe2", "found", "The 13 times table holds 72 numbers",
     "Every product from 1 x 1 to 13 x 13 fills 169 cells with only 72 different numbers. 97 of the numbers up to 169 never appear, and 16 of those are built from small primes but need a side longer than 13. How many numbers a multiplication table holds is an old question, asked by Erdos in 1955.",
     "times13", True),
    ("6a6dfe2", "found", "A zero of Riemann's draws rings on the times table",
     "A zero's wave depends only on the product, so on a multiplication table it makes the same rounded rings as the lines where the product gains a bit, at its own spacing: 0.64 of a bit for the first zero. The two never lock together. All 600 zeros added light the primes on the edges and the squares of primes on the diagonal.",
     "times13", False),
    ("0fcba9e", "found", "A ring of the times table is all new exactly when its number is prime",
     "Put the 13s round a 12 x 12 table like a ring. Every square of the ring is the square inside it plus the edge number, so no multiplying is needed. Whether a ring's numbers are new is another matter: the 13 ring brings 13 new numbers and the 12 ring only 6. Checked for every ring up to 400. It is the sieve, seen as rings.",
     "limit12", True),
    ("ff2b42e", "found", "The ring of a times table is a seesaw",
     "Open the outer ring of a times table out flat at its corner, with each square marked new or already inside. The two arms always match, because 3 x 7 is 7 x 3, so the ring balances on the seesaw at every size. Every arm ends with two new squares and starts with one only for a prime. It follows from the table being symmetric.",
     "ringsaw", True),
    ("9479847", "found", "The seesaw's tilt is two numbers",
     "Cut a binary string in half, turn the right half round, and read each half with places 1, 3, 9, 27. The tilt is three times the difference, and it tips towards whichever half is the bigger ordinary number. With one half across and the other up, the numbers that balance are the diagonal of a square. It is the seesaw's own rule rearranged.",
     "tiltsquare", True),
    ("8b624c5", "found", "Three arms",
     "A made-up balanced system in the plane. Pairs of bits point along three arms a third of a turn apart, and every point of the grid gets exactly one number. Replace a number by the squared distance of its point from the pin, and repeat: nearly every number ends at 7, 27 or 1. Whether every number ends is not known.",
     "threearms", False),
    ("a0e4fdb", "found", "The seesaw",
     "Fold a binary number at its middle onto places 3, 9, 27: the right adds, the left takes away, and the tilt goes back on the seesaw. A string that reads the same both ways balances. Below 65,536, 33.6 of 63 end rocking between 12 and -12, 21.7 of 63 balance, and the rest stick at 21 or 87. Only 12 rocks, only 21 and 87 stick.",
     "seesaw", False),
    ("96e6bf2", "found", "The crossings",
     "The anchor, the seesaw and three arms, lined up against the 369. A binary palindrome padded to even length balances the seesaw and only a palindrome does (33 is 100001). Moving the 1 to the end collapses Three Arms from 22 endings to 2. The echo family is a straight ray on arm 1. The squared distance is a multiple of 3 exactly when the count of on switches is.",
     "crossings", False),
    ("f233c9c", "found", "The perfect split, and the not perfect one",
     "In Three Arms with the 1 moved to the end, every walk comes in through one of five doors below 16: 1, 3, 7, 9, 13. 7 and 13 lead to 7 and carry about two in three of the walks. Read in 3 6 9 13, the doors to 1 all end at 22 and the doors to 7 at 28, a perfect split until 25 breaks it. Counted exactly to 22 bits, the share sits 0.14 of 63 above two in three.",
     "split", False),
    ("ce47067", "found", "The prime projections",
     "Draw every ring of the times table as one picture, orange where a product is new. A ring is new all the way along exactly when it is prime, and a prime square past half-way is always new, so the primes are cast across it both ways and every prime gap becomes a window: 523 to 541, the record gap of 18, makes the biggest below ring 800. The green breaks off in a fan at 1/2, 2/3, 3/4, 4/5, 5/6 and 6/7, one factoring rule per edge.",
     "projections", False),
    ("762a3b8", "found", "The projection explorer",
     "The prime projections picture at any ring up to ten million, worked out square by square with nothing stored: n x k is already inside exactly when it has a divisor between n x k / (n - 1) and n - 1. A search of 182,411 windows out to ring 12,000 found mirror-symmetric shapes about twice as often as shuffling allows, most of them just past half-way along the rings, where the fan rules lay their lattices.",
     "explorer", False),
    ("20737fd", "found", "Do you like jazz?",
     "The chord run 1 4 7 3 6 2 5 1, read backwards and added to itself, makes 2 9 9 9 9 9 9 2: the multiples of 3 go from the middle two to everything but the ends, a 1null1 left dead. It works for x bits exactly when the divisor divides x + 1. Counted with no tens, every third number ends in 3, 6 or 9 and 33 is the first time home. Set against look-alikes, the row finds no primes.",
     "jazz", False),
    ("a05bbc0", "found", "The wobble",
     "Grow the jazz row for ever (places 1 4 7 10 13) and read a number again and again: forwards it ends at 20, 21 or the loop 23 25 24, backwards at 1, 21, the loop 11 18 or 47. Followed exactly to 8,192 bits, the share at each ending never settles. Three causes were picked apart: a slow echo of much shorter numbers, the leading bits of the average reading, and the remainder on 3, which carries the backwards beat, once per doubling.",
     "wobble", False),
    ("150bc7a", "proved", "How long the lines are",
     "Every line in the prime projections picture has a length. Split the number as squarely as you can, d x e: a column runs new from the diagonal for d + e + 1 rings, a ring runs new from the corner for d + e - 1 squares. So a prime column is p + 2 rings tall and a prime ring never stops. Behind it is a 2 x 2 grid of factors that sits under every green square. The column ends pile up on the fan lines, and a solid column ends on a prime row exactly when 2p + 1 is prime too.",
     "lines", False),
]

KINDS = [
    ["found", "Pattern", "counted or measured"],
    ["proved", "Proved", "settled for every row"],
    ["held", "Held on fresh data", "built on one set of numbers, held on another"],
    ["none", "Nothing there", "tested, and nothing was found"],
    ["hunt", "Prime hunt", "a search or a run of tests"],
]


def git_time(h):
    out = subprocess.run(["git", "-C", ROOT, "log", "-1", "--format=%H %aI", h],
                         capture_output=True, text=True, check=True).stdout.split()
    return out[0], datetime.fromisoformat(out[1])


def verify_line():
    """Read the verify run's own output and compare it with the published list."""
    raw = open(os.path.join(PFGW, "verify", "out.txt"), "rb").read().decode("latin1")
    raw = raw.replace("\r", "\n")
    mine = sorted({int(m) for m in re.findall(r"2\^(\d+)\+3 is (?:3-PRP!|trivially prime)", raw)})
    tested = sum(1 for ln in open(os.path.join(PFGW, "verify", "cand.txt")) if ln.strip())
    top = max(int(re.search(r"\^(\d+)", ln).group(1))
              for ln in open(os.path.join(PFGW, "verify", "cand.txt")) if ln.strip())
    pub = []
    for ln in open(os.path.join(ROOT, "clock", "known-primes.txt"), encoding="utf-8"):
        p = ln.split("\t")
        if len(p) > 2 and p[0] == "67s":
            k = int(p[2])
            if mine[0] <= k <= top:
                pub.append(k)
    if mine != sorted(pub):
        raise SystemExit("verify run does not match the published list: %s vs %s" % (mine, pub))
    return "%s powers tested, %d primes, the same %d as the published list." % (
        format(tested, ","), len(mine), len(pub))


def main():
    vline = verify_line() if os.path.isdir(PFGW) else None
    items = []
    for rec, kind, title, note, page, known in E:
        if not os.path.isdir(os.path.join(ROOT, page)):
            raise SystemExit("no such page folder: " + page)
        if "VERIFY_LINE" in note:
            if vline is None:
                raise SystemExit("the test logs are needed for the verify entry")
            note = note.replace("VERIFY_LINE", vline)
        if rec.startswith("log:"):
            t = datetime.strptime(rec[4:], "%Y-%m-%d %H:%M")
            commit = None
        else:
            full, t = git_time(rec)
            commit = full[:7]
        items.append({"t": t.strftime("%Y-%m-%dT%H:%M"), "kind": kind, "title": title,
                      "note": note, "page": page, "commit": commit, "known": known})
    items.sort(key=lambda x: x["t"])   # stable: entries from one record keep their order
    out = {"repo": REPO, "kinds": KINDS, "items": items}
    json.dump(out, open(os.path.join(HERE, "timeline.json"), "w", encoding="utf-8"), indent=1)
    os.makedirs(os.path.join(ROOT, "timeline"), exist_ok=True)
    with open(os.path.join(ROOT, "timeline", "data.js"), "w", encoding="utf-8") as fh:
        fh.write("window.TL=" + json.dumps(out, separators=(",", ":")) + ";\n")
    tally = {}
    for it in items:
        tally[it["kind"]] = tally.get(it["kind"], 0) + 1
    print(len(items), "entries,", items[0]["t"], "to", items[-1]["t"], tally)


if __name__ == "__main__":
    main()
