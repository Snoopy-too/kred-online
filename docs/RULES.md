# KRED Official Rules Reference

> **Single Source of Truth**: [`https://theflyingdutchmen.games/KRED/manual?standalone=1`](https://theflyingdutchmen.games/KRED/manual?standalone=1)
>
> This document summarizes the official manual and notes how the digital engine enforces it.

---

## 1. Objective & Winning the Game

Be the first player to simultaneously hold in your **Domain**:
- A **Pawn** in your **Office**
- A **Heel** in each of your **2 Rostrums**
- A **Mark or Heel** in all **6 Seats**

Victory is checked at two points:
1. After a Campaign play (and all challenges, re-executions, support drops, and rewards) finishes resolving.
2. At the end of **Bureaucracy**, only after *every* player has finished their Bureaucracy turn.

If two or more players simultaneously hold a winning setup, the game ends in a **draw**. In 5-player games, the **Blank tile** (`___`) cannot trigger a winning setup.

---

## 2. Components & Setup

### Domain Spatial Structure
Each player's Domain has 1 **Office** (`0`), 2 **Rostrums** (`1` left, `2` right), and 6 **Seats** (`3`–`8`, left to right, adjacent to the **Community**).
- **Faction 1 (Left)**: Rostrum `1` + Seats `3`–`5`
- **Faction 2 (Right)**: Rostrum `2` + Seats `6`–`8`
- Internal locations use `p{1..N}_{0..8}`; KGN notation uses `{A..E}{0..8}` (e.g. `A0`, `A2`, `A8`).

### Piece Pools & Starting Placement
| Players | Marks | Heels | Pawns | Tiles / Player | Blank Tile (`___`) |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **3P** | 12 | 9 | 3 | 8 | No |
| **4P** | 15 | 13 | 4 | 6 | No |
| **5P** | 18 | 17 | 5 | 5 | Yes (wild) |

- At game start, each player places a **Mark** in every other Seat (Seats **3, 5, 7**). All remaining pieces start in the **Community**.
- **Max 1 Pawn**: Each player may only ever have **1 Pawn** in their Domain.
- **Draft (once per match)**: Tiles are dealt evenly; each player picks 1 tile and passes the remainder clockwise (to the player on their left) until all tiles are claimed. Tiles persist across Campaigns (no re-drafting).

### Tiles (24 Standard + 1 Blank in 5P)
- Total funding across all 24 standard tiles = **100**.
- Key deck facts:
  - **No tiles** combine `Remove + Withdraw` or `Influence + Organize` (disallowed as illegal in the digital engine).
  - **No tile** has `ONLY Assist` (only possible honestly if the tile's second move is impossible on the board).
  - Only **1 tile** has `ONLY Influence` (`^4_`) and **1 tile** has `ONLY Organize` (`_5^`).
  - Only the 5P **Blank tile** (`___`, funding `0`) has no moves.

---

## 3. How the Pieces Move

- **Advance** (self): Add a Mark from Community to a vacant Seat (or a Heel if 0 Marks remain; or a Pawn if 0 Marks & 0 Heels remain and you have no Pawn). Once all 3 Seats of a Faction are occupied, may instead advance one of those 3 pieces to that Faction's Rostrum. Once both Rostrums are occupied, may advance a Rostrum piece to the Office.
- **Assist** (opponent): Add a Mark from Community to an opponent's vacant Seat (or Heel if 0 Marks remain).
- **Withdraw** (self): Move one of your pieces down one tier (Office → vacant Rostrum, Rostrum → vacant Seat, or Seat → Community).
- **Remove** (opponent): Return an opponent's **Mark** from a Seat to the Community. Cannot target Heels, Pawns, Rostrums, or Offices.
- **Organize** (self): Move one of your pieces one space left or right (Seat ↔ adjacent Seat, or transfer your Mark/Heel to an adjacent player's Seat/Rostrum). No movement between your own Rostrums; Pawns cannot cross Domains.
- **Influence** (opponent): Move an opponent's piece one space left or right (including across Domains into your own). Pawns cannot be Influenced into or out of any Domain.

### Multi-Move & Support Invariants
- **Separate Pieces**: A 2-move turn combines 1 self move (`Advance`/`Withdraw`/`Organize`) + 1 opponent move (`Assist`/`Remove`/`Influence`) in any order, on **two separate pieces**.
- **Illegal Combinations Blocked**: `Remove + Withdraw` and `Influence + Organize` are disallowed.
- **Support Rule**: If a piece occupies a Rostrum with all 3 supporting Seats empty, or an Office with both Rostrums empty, that piece must immediately drop to a Seat/Rostrum of its owner's choice in that Faction/Domain.

---

## 4. The Campaign

At the start of each Campaign, the holder of the **`^0+`** ("0") tile is the first Mover (they do not have to play `^0+` first).

### 1. The Play
- Mover makes 1–2 legal moves (or 0 moves if required moves are impossible / 5P blank tile) and passes 1 tile face-down to a **Receiver**.
- **Valid Receivers**: Must have an open Bank slot and at least 1 tile in hand to continue play. Self-play is only allowed when no opponent with tiles can receive (or on the last tile if all opponent banks are full).
- **Honest vs. Dishonest**: A play is **Honest** if it matches the tile (any move on the tile that is impossible due to the board state may be forgone). Otherwise it is **Dishonest**. The 5P Blank tile (`___`) is always Honest.

### 2. The Receipt
- **If Receiver has 0 credibility** (or self-play): Cannot inspect or reject; play goes straight to **The Challenge**.
- **If Receiver has credibility > 0**: May privately inspect the tile.
  - Honest plays must be accepted.
  - Dishonest plays may be **Accepted** (placed face-down on the Accept Line) or **Exposed** (**Whistle Blown**).

### 3. The Challenge
- After acceptance, other players with credibility > 0 may challenge in clockwise order from the Receiver.
- If everyone passes → **Quiet is Kept**: tile is banked face-down (counts toward funding) and Receiver becomes next Mover.

### Outcomes Summary
| Outcome | Mover | Receiver | Challenger | Tile Banked |
|---|---|---|---|---|
| **Quiet is Kept** | — | Next Mover | — | Face-down (funding) |
| **Whistle Blown** | Resets moves, re-executes tile honestly, loses 1 notch (or Withdraw penalty at 0 cred) | Restores up to 2 notches **OR** takes 1 free Advance | — | Face-up (no funding) |
| **Smoking Gun** (Challenged & Dishonest) | Resets moves, re-executes tile honestly, loses 1 notch (or Withdraw penalty at 0 cred) | Loses 1 notch (if >0 cred & not self-play) | Restores 1 notch **OR** buys 1 Bureaucracy action (spent tiles flip face-up; leftover funding lost) | Face-up (**except** face-down if Receiver had 0 cred or self-play) |
| **Witch Hunt** (Challenged & Honest) | Restores 1 notch (unless started turn at 0 cred) | — | Loses 1 notch | Face-down (funding) |

---

## 5. Credibility

4 states: **Full (0 lost)** → **1 lost** → **2 lost** → **No Credibility (3 lost)**.
At **0 credibility**:
- Cannot restore credibility during Campaign (only in Bureaucracy).
- Cannot challenge or inspect received tiles.
- If caught making a dishonest play as Mover, incurs a **Penalty Withdraw** (must Withdraw 1 piece if any legal Withdraw exists).

---

## 6. Bureaucracy

- Each player sums the funding of their **face-down** Bank tiles (face-up tiles = 0; total of all players' face-down + face-up tiles = 100).
- **Turn Order**: Highest funding acts first. Ties broken by: **Pawn in Domain → Most Heels → Most Marks → Most Credibility**.
- **Direct Mark → Pawn Promotion**: If 0 Heels remain in the Community, a Mark may promote directly to a Pawn for a single promotion cost (respecting Max 1 Pawn).

### Bureaucracy Pricing
| Action | 3-Player | 4-Player | 5-Player |
|---|:---:|:---:|:---:|
| Promote piece in **Office** | K18 | K12 | K6 |
| Take 1 **Assist, Remove, or Influence** | K15 | K10 | K5 |
| Promote piece at a **Rostrum** | K12 | K8 | K4 |
| Take 1 **Advance, Withdraw, or Organize** | K9 | K6 | K3 |
| Promote piece in a **Seat** | K6 | K4 | K2 |
| Restore **1 Credibility notch** | K3 | K2 | K1 |

After all players finish Bureaucracy, victory is checked. If no one has won, all Bank tiles return to each player's hand face-down and the holder of `^0+` begins the next Campaign.
