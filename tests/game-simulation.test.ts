import { createGame } from '../src/game';
import { getAllLevels, getLevel } from '../src/level-generation';
import type { StartingPlayer } from '../src/types/level';

test.each(['Easy', 'Medium', 'Hard'] as const)('plays all 200 levels on %s', difficulty => {
  let games = 0;
  let moves = 0;
  let hundredChestGames = 0;
  for (const level of getAllLevels()) {
    const { levelNumber, chests } = level;
    const total = chests.reduce((sum, value) => sum + value, 0);
    let draws = 0;
    const game = createGame(levelNumber, difficulty, () => draws++ % 2 ? 0.75 : 0.25);
    let left = 0;
    let right = chests.length - 1;
    let actor: StartingPlayer = level.startingPlayer;
    const scores = { Player: 0, Computer: 0 };
    for (let k = 0; k < chests.length; k++) {
      const side = k % 4 < 2 ? 'Left' : 'Right';
      const next = actor === 'Player' ? game.playerMove(side) : game.computerMove();
      const move = next.history[k];
      const index = move.side === 'Left' ? left++ : right--;
      scores[actor] += chests[index];
      const remaining = next.remaining.reduce((sum, value) => sum + value, 0);
      const following = actor === 'Player' ? 'Computer' : 'Player';
      if (move.moveNumber !== k + 1 || next.history.length !== k + 1 ||
          move.participant !== actor || (actor === 'Player' && move.side !== side) ||
          (move.side !== 'Left' && move.side !== 'Right') ||
          move.index !== index || move.value !== chests[index] ||
          next.left !== left || next.right !== right || next.remaining.length !== right - left + 1 ||
          next.remaining.some((value, i) => value !== chests[left + i]) ||
          next.leftValue !== (left <= right ? chests[left] : null) ||
          next.rightValue !== (left <= right ? chests[right] : null) ||
          move.playerScore !== scores.Player || move.computerScore !== scores.Computer ||
          next.playerScore !== scores.Player || next.computerScore !== scores.Computer ||
          remaining + next.playerScore + next.computerScore !== total ||
          (left <= right && (next.status !== 'Active' || next.turn !== following || next.result !== null))) {
        throw new Error(`Invalid ${difficulty} transition on level ${levelNumber}, move ${k + 1}`);
      }
      actor = following;
      moves++;
    }
    const end = game.getState();
    const margin = scores.Player - scores.Computer;
    expect(end.result).toBe(margin === 0 ? 'Draw' : margin > 0 ? 'Player' : 'Computer');
    expect(end.status).toBe('Completed');
    expect(end.turn).toBeNull();
    expect(end.remaining).toHaveLength(0);
    expect(end.history).toHaveLength(chests.length);
    expect(end.chests).toEqual(chests);
    expect(end.startingPlayer).toBe(level.startingPlayer);
    expect(getLevel(levelNumber)).toEqual(level);
    if (chests.length === 100) {
      expect(end.history).toHaveLength(100);
      hundredChestGames++;
    }
    games++;
  }
  expect({ games, moves, hundredChestGames }).toEqual({ games: 200, moves: 15296, hundredChestGames: 104 });
});
