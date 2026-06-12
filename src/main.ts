import './ui/styles/global.css';

const gameRoot = document.querySelector<HTMLDivElement>('#game-root');

if (gameRoot) {
  gameRoot.classList.add('boot-surface');
}

console.info('Farm game booted.');
