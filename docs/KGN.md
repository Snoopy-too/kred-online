# KGN — KRED Game Notation (v1.0)

**KGN** is a compact, strictly chronological plain-text notation for recording and exporting KRED matches (similar to PGN for chess). Every line reads left to right in the exact order events occurred.

---

## 1. Document Structure

An exported KGN file has a **header block** followed by a blank line and the **move list**:

```text
[Format "KGN 1.0"]
[Date "2026-12-02"]
[Players "3"]
[A "Josh"]
[B "Vance"]
[C "Thorne"]
[Result "A"]

1.A m>A8 @B
2.B m>B8 @C! [_6-] B3>c +2
3.C A8>c @A B? [-3_]
$1.A(21) +1 A0>p # A
```

- `[A "Name"]` … `[E "Name"]` map player letters to display names (seat order).
- `[Result "A"]` is the winning player's letter, `"Draw"`, or `"*"` if the match is still in progress.

---

## 2. Players, Pieces, and Coordinates

| Symbol | Meaning |
|---|---|
| `A`, `B`, `C`, `D`, `E` | Players 1–5 (also their Domain prefixes) |
| `m`, `h`, `p` | Piece types: **Mark**, **Heel**, **Pawn** |
| `c` | **Community** (center pool) |

### Domain Spots (single-digit coordinates)

Every spot in a player's Domain is `<Player><0-8>`:

```text
 [3][4][5] [6][7][8]    Seats (left to right; 3–5 support Rostrum 1, 6–8 support Rostrum 2)
   [  1  ] [  2  ]      Rostrums (1 = left, 2 = right)
     [    0    ]        Office
```

Examples: `A0` = A's Office, `B1` = B's left Rostrum, `C7` = C's Seat 7.

---

## 3. Moves

Every board move is written `from>to`:

| Example | Meaning |
|---|---|
| `m>A4` | Move a **Mark** from Community into `A4` (Advance / Assist) |
| `h>B7` | Move a **Heel** from Community into `B7` (Assist, or Advance when no Marks remain) |
| `A4>A1` | Move the piece at `A4` up to Rostrum `A1` (Advance) |
| `C7>c` | Return the piece at `C7` to Community (Remove / Withdraw) |
| `pass` | No board move taken (legal no-op when no move of that type is possible) |

Multiple moves in a single play are separated by spaces (e.g., `C7>c m>A4` for Remove + Advance).

---

## 4. Campaign Turns

Each Campaign turn is numbered sequentially (`1.`, `2.`, `3.`, …) followed by the **Mover's** letter, their **move(s)**, and `@<Receiver>`:

### Quiet is Kept (Accepted, no challenge)

```text
1.A m>A8 @B
```
Player A advanced a Mark from Community to `A8` and passed a tile to Player B. Quiet was kept (tile banked face-down; not revealed).

### Whistle Blow (`@<Receiver>!`)

```text
8.A m>A4 @C! [-4_] C7>c +m>C7
```
Read left to right:
1. `8.A m>A4 @C` — Turn 8: A moved a Mark to `A4` and played a tile to C.
2. `! [-4_]` — Receiver C blew the whistle (`@C!`), revealing tile `-4_` (Remove). A's dishonest move was undone and A lost 1 credibility notch.
3. `C7>c` — A re-executed `-4_` honestly by removing C's piece at `C7`.
4. `+m>C7` — C claimed their Whistle Blow reward: a free Advance of a Mark into `C7` (or `+2` if C restored credibility instead).

With a **0-credibility Withdraw penalty** (`-<move>`):

```text
8.A m>A4 @C! [-4_] C7>c -A5>c +m>C7
```
After re-executing `C7>c`, A had 0 credibility so A performed a penalty Withdraw (`-A5>c`), and then C took `+m>C7`.

### Smoking Gun (`<Challenger>!`)

```text
8.A m>A4 @C B! [-4_] C7>c +B7>h
```
1. `8.A m>A4 @C` — A played a tile to C; C accepted it.
2. `B! [-4_]` — Challenger B challenged and exposed a dishonest play (`B!`), revealing `-4_`. A's move was undone, A lost 1 notch (or took a `-<move>` Withdraw penalty), and C lost 1 notch (if eligible).
3. `C7>c` — A re-executed `-4_` honestly.
4. `+B7>h` — B claimed their Challenger reward: promoting their Mark at `B7` to a Heel via Bureaucracy (or `+1` for restoring 1 credibility notch, or `+<move>` for a purchased move).

### Witch Hunt (`<Challenger>?`)

```text
8.A m>A4 @C B? [_2+]
```
1. `8.A m>A4 @C` — A played a tile to C; C accepted it.
2. `B? [_2+]` — Challenger B challenged (`B?`), revealing `_2+` (Advance). The play was honest, so B lost 1 credibility notch and the tile was banked face-down.

### Unsupported Piece Drops (`-<from>><to>`)

If a play leaves an Office or Rostrum piece without supporting pieces below it, the owner's mandatory drop is appended with a `-` prefix in chronological order:

```text
5.A A1>A4 @B -A0>A2
```
A withdrew `A1` to `A4`, Quiet was kept, and A dropped their unsupported Office piece `A0` onto Rostrum `A2`.

---

## 5. Tile Codes (`[tileId]`)

Each revealed tile ID has 3 characters: **`[left move][funding][right move]`**:

- **Middle digit (`0`–`9`)**: Funding value of the tile.
- **Left character** (opponent-domain / O-move):
  - `-` = **Remove**
  - `^` = **Influence**
  - `+` = **Assist**
  - `_` = none
- **Right character** (own-domain / M-move):
  - `+` = **Advance**
  - `^` = **Organize**
  - `-` = **Withdraw**
  - `_` = none
- **`___`**: Blank (wild) tile in 5-player games (0 funding).

Examples: `^0+` = Influence + Advance (0 funding); `-4_` = Remove only (4 funding); `_2+` = Advance only (2 funding); `+9-` = Assist + Withdraw (9 funding).

---

## 6. Bureaucracy Turns

Bureaucracy turns are numbered sequentially across the match (`$1`, `$2`, `$3`, …) and prefixed with `$<n>.<Player>(<startingFunding>)` followed by each purchased action in order:

```text
$1.A(21) +1 A8>h A2>h
```

| Token | Meaning |
|---|---|
| `$1.A(21)` | Bureaucracy turn 1: Player A starts with 21 funding (3P prices: 3 + 6 + 12 = 21) |
| `+1`, `+2`, `+3` | Restore 1, 2, or 3 credibility notches |
| `A8>h` | Promote the Mark at `A8` to a **Heel** |
| `A0>p` | Promote the Heel at `A0` to a **Pawn** |
| `m>A5`, `C3>c`, … | Purchased Basic or Extra board move (`from>to`) |
| `-B1>B4` | Mandatory unsupported-piece drop triggered during the turn |

A player who buys nothing simply has `$2.B(6)` with no action tokens.

---

## 7. Match Result

When a winning setup (or simultaneous draw) ends the game, `# <Winner>` or `# Draw` is appended to the final line:

```text
$1.A(21) +1 A0>p # A
```
