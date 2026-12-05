// Algoritmos comunes (candidatos). No importa en qué caso estén escritos:
// build-common.js verifica cada uno en el simulador y lo asigna al caso que de verdad resuelve.
module.exports = {
  PLL: `
x R' U R' D2 R U' R' D2 R2 x' | x L2 D2 L' U' L D2 L' U L' x' | R' F R' B2 R F' R' B2 R2 | l' U R' D2 R U' R' D2 R2
x R2 D2 R U R' D2 R U' R x' | x L U' L D2 L' U L D2 L2 x' | R B' R F2 R' B R F2 R2 | l U' R D2 R' U R D2 R2
x' R U' R' D R U R' D' R U R' D R U' R' D' x | R2 U R' U' y R U R' U' R U R' U' R U R' y' R U' R2 | x' L' U L D' L' U' L D L' U' L D' L' U L D x
R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R | R' U R U' R2 F' U' F U R F R' F' R2 | R' U2 R' d' R' F' R2 U' R' U R' F R U' F
R2 U R' U R' U' R U' R2 U' D R' U R D' | R2 u R' U R' U' R u' R2 F' U F | R2 U R' U R' U' R U' R2 D U' R' U R D'
R' U' R U D' R2 U R' U R U' R U' R2 D | F' U' F R2 u R' U R U' R u' R2 | R' U' R y R2 u R' U R U' R u' R2
R2 U' R U' R U R' U R2 U D' R U' R' D | R2 u' R U' R U R' u R2 f R' f' | R2 U' R U' R U R' U R2 D' U R U' R' D
R U R' U' D R2 U' R U' R' U R' U R2 D' | f R f' R2 u' R U' R' U R' u R2 | R U R' y' R2 u' R U' R' U R' u R2
M2 U M2 U2 M2 U M2 | M2 U' M2 U2 M2 U' M2 | R2 U2 R U2 R2 U2 R2 U2 R U2 R2
x R2 F R F' R U2 r' U r U2 x' | L' U' L F L' U' L U L F' L2 U L | R' U L' U2 R U' R' U2 R L
R U R' F' R U R' U' R' F R2 U' R' | R U2 R' U' R U2 L' U R' U' L | L' U R U' L U2 R' U R U2 R'
R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R' | z U R' D R2 U' R D' U R' D R2 U' R D' z' | R F U' R' U R U F' R2 F' R U R U' R' F | L U' R U2 L' U R' L U' R U2 L' U R'
R' U R U' R' F' U' F R U R' F R' F' R U' R | z U' R D' R2 U R' D U' R D' R2 U R' D z' | r' D' F r U' r' F' D r2 U r' U' r' F r F' | R' U L' U2 R U' L R' U L' U2 R U' L
R U' R' U' R U R D R' U' R D' R' U2 R' | R U R' F' R U2 R' U2 R' F R U R U2 R' | L U2 L' U2 L F' L' U' L U L F L2
R2 F R U R U' R' F' R U2 R' U2 R | R' U2 R U2 R' F R U R' U' R' F' R2 | R' U2 R' D' R U' R' D R U R U' R' U' R
R U R' U' R' F R2 U' R' U' R U R' F' | R U R' U' R' F R2 U' R' U F' L' U L | L' U' L U L F' L2 U L U L' U' L F
M2 U M U2 M' U M2 | R U' R U R U R U' R' U' R2 | R2 U' R' U' R U R U R U' R
M2 U' M U2 M' U' M2 | R2 U R U R' U' R' U' R' U R' | R' U R' U' R' U' R' U R U R2
R' U R' U' y R' F' R2 U' R' U R' F R F | R' U R U' R' f' U' R U2 R' U' R U' R' f R | R U2 R' D R U' R U' R U R2 D R' U' R D2
F R U' R' U' R U R' F' R U R' U' R' F R F' | F R' F R2 U' R' U' R U R' F' R U R' U' F' | R2 U' R' U R U' x' U' z' U' R U' R' U' z U R x
M' U M2 U M2 U M' U2 M2 | M2 U M2 U M' U2 M2 U2 M' | R' U' R U' R U R U' R' U R U R2 U' R'`,
  OLL: `
R U2 R2 F R F' U2 R' F R F' | R U B' R B R2 U' R' F R F' | y R U' R2 D' r U' r' D R2 U R'
F R U R' U' F' f R U R' U' f' | r U r' U2 r U2 R' U2 R U' r' | F R U R' U' S R U R' U' f'
r' R2 U R' U r U2 r' U M' | f R U R' U' f' U' F R U R' U' F' | y' f R U R' U' f' U' F R U R' U' F'
M U' r U2 r' U' R U' R' M' | f R U R' U' f' U F R U R' U' F' | y' f R U R' U' f' U F R U R' U' F'
r' U2 R U R' U r | l' U2 L U L' U l | y2 r' U2 R U R' U r
r U2 R' U' R U' r' | l U2 L' U' L U' l' | y2 r U2 R' U' R U' r'
r U R' U R U2 r' | L' U2 L U2 L F' L' F | F R' F' R U2 R U2 R'
l' U' L U' L' U2 l | r' U' R U' R' U2 r | R U2 R' U2 R' F R F'
R U R' U' R' F R2 U R' U' F' | r' R2 U R' U R U2 R' U M'
R U R' U R' F R F' R U2 R' | R U R' y R' F R U' R' F' R
r U R' U R' F R F' R U2 r' | M R U R' U R U2 R' U M' | r' R2 U R' U R U2 R' U M'
F R U R' U' F' U F R U R' U' F' | M' R' U' R U' R' U2 R U' R r'
F U R U' R2 F' R U R U' R' | r U' r' U' r U r' F' U F | F U R U2 R' U' R U R' F'
R' F R U R' F' R F U' F' | R' F R U R' F' R y' R U' R'
l' U' l L' U' L U l' U l | r' U' r R' U' R U r' U r
r U r' R U R' U' r U' r' | R' F R U R' U' F' R U' R' U2 R
R U R' U R' F R F' U2 R' F R F' | F R' F' R2 r' U R U' R' U' M'
F R U R' U y' R' U2 R' F R F' | r U R' U R U2 r2 U' R U' R' U2 r | R U2 R2 F R F' U2 M' U R U' r'
M U R U R' U' M' R' F R F' | r' R U R U R' U' M' R' F R F'
M U R U R' U' M2 U R U' r' | r U R' U' M2 U R U' R' U' M' | M' U2 M U2 M' U M U2 M' U2 M
R U2 R' U' R U R' U' R U' R' | R U R' U R U' R' U R U2 R' | R' U' R U' R' U R U' R' U2 R
R U2 R2 U' R2 U' R2 U2 R | R' U2 R2 U R2 U R2 U2 R'
R2 D' R U2 R' D R U2 R | R2 D R' U2 R D' R' U2 R'
r U R' U' r' F R F' | L F R' F' L' F R F' | R U R D R' U' R D' R2
F' r U R' U' r' F R | R' F R B' R' F' R B | F R' F' r U R U' r'
R U2 R' U' R U' R' | R' U' R U' R' U2 R | L' U' L U' L' U2 L
R U R' U R U2 R' | R' U2 R U R' U R | L' U2 L U L' U L
r U R' U' r' R U R U' R' | M' U M U2 M' U M | M' U' M U2 M' U' M
R U R' U' R U' R' F' U' F R U R' | M U R U R' U' R' F R F' M' | r2 D' r U r' D r2 U' r' U' r
F R' F R2 U' R' U' R U R' F2 | F U R U2 R' U' R U2 R' U' F' | r' D' r U' r' D r2 U' r' U r U r'
R' U' F U R U' R' F' R | S' L' U' L U L F' L' f
L U F' U' L' U L F L' | S R U R' U' R' F R f' | R U B' U' R' U R B R'
R U R' U' R' F R F' | F R U' R' U R U R' F'
R U R2 U' R' F R U R U' F' | R U R' U' B' R' F R F' B
R U2 R2 F R F' R U2 R'
L' U' L U' L' U L U L F' L' F | R' U' R U' R' U R U l U' R' U x
F R' F' R U R U' R' | F R U' R' U' R U R' F'
R U R' U R U' R' U' R' F R F'
L F' L' U' L U F U' L' | R U R' F' U' F U R U2 R'
R' F R U R' U' F' U R | R' U' R F U F' U' R' U2 R
R U R' U R U2 R' F R U R' U' F' | R U' R' U2 R U y R U' R' U' F'
R' U' R U' R' U2 R F R U R' U' F' | R' F R F' R' F R F' R U R' U' R U R'
f' L' U' L U f | R' U' F' U F R | F' U' L' U L F
f R U R' U' f' | F U R U' R' F'
F R U R' U' F' | f R f' U' r' U' R U M'
R' U' R' F R F' U R | R' U' F R' F' R U R
F' L' U' L U L' U' L U F | R' U' R' F R F' R' F R F' U R
F R U R' U' R U R' U' F' | R U2 R' U' R U R' U2 R' F R F'
R' F R' F' R2 U2 y R' F R F' | r U' r2 U r2 U r2 U' r | l U' l2 U l2 U l2 U' l
R' F R2 B' R2 F' R2 B R' | r' U r2 U' r2 U' r2 U r' | R B' R2 F R2 B R2 F' R
f R U R' U' R U R' U' f' | F U R U' R' U R U' R' F'
R U R' U R d' R U' R' F' | R' F' U' F U' R U R' U R | R U R' U R U' B U' B' R'
l' U2 L U L' U' L U L' U l | r' U' R U' R' U R U' R' U2 r
r U2 R' U' R U R' U' R U' r' | r U R' U R U' R' U R U2 r'
R U2 R2 U' R U' R' U2 F R F' | R' F R U R U' R2 F' R2 U' R' U R U R' | r U2 R2 F R F' U2 r' F R F'
F R U R' U' R F' r U R' U' r' | r U r' U R U' R' U R U' R' r U' r' | r' U' r U' R' U R U' R' U R r' U r
R U R' U' M' U R U' r' | M' U M' U M' U2 M U M U M U2 | R U R' U' r R' U R U' r'`
};
