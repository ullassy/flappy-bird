
import React, { useEffect, useRef, useState } from 'react';
import './App.css';

const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
const BIRD_SIZE = 30;
const GRAVITY = 0.5;
const JUMP_HEIGHT = 8;
const PIPE_WIDTH = 60;
const PIPE_GAP = 150;
const PIPE_SPEED = 2;

function getRandomPipeY() {
	const min = 50;
	const max = GAME_HEIGHT - PIPE_GAP - 50;
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

function App() {
	const [birdY, setBirdY] = useState(GAME_HEIGHT / 2);
	const [velocity, setVelocity] = useState(0);
	const [pipes, setPipes] = useState([
		{ x: GAME_WIDTH, y: getRandomPipeY() },
		{ x: GAME_WIDTH + 200, y: getRandomPipeY() },
	]);
	const [score, setScore] = useState(0);
	const [gameOver, setGameOver] = useState(false);
	const gameRef = useRef();

	// Game loop
	useEffect(() => {
		if (gameOver) return;
		const interval = setInterval(() => {
			setBirdY(prev => {
				const nextY = prev + velocity;
				if (nextY < 0) return 0;
				if (nextY > GAME_HEIGHT - BIRD_SIZE) return GAME_HEIGHT - BIRD_SIZE;
				return nextY;
			});
			setVelocity(v => v + GRAVITY);
			setPipes(prevPipes => {
				let newPipes = prevPipes.map(pipe => ({ ...pipe, x: pipe.x - PIPE_SPEED }));
				// Add new pipe if needed
				if (newPipes[0].x < -PIPE_WIDTH) {
					newPipes.shift();
					newPipes.push({ x: GAME_WIDTH, y: getRandomPipeY() });
				}
				return newPipes;
			});
		}, 16);
		return () => clearInterval(interval);
	}, [velocity, gameOver]);

	// Collision and scoring
	useEffect(() => {
		if (gameOver) return;
		const birdBox = {
			top: birdY,
			bottom: birdY + BIRD_SIZE,
			left: 60,
			right: 60 + BIRD_SIZE,
		};
		pipes.forEach((pipe, idx) => {
			// Top pipe
			const topPipeBox = {
				top: 0,
				bottom: pipe.y,
				left: pipe.x,
				right: pipe.x + PIPE_WIDTH,
			};
			// Bottom pipe
			const bottomPipeBox = {
				top: pipe.y + PIPE_GAP,
				bottom: GAME_HEIGHT,
				left: pipe.x,
				right: pipe.x + PIPE_WIDTH,
			};
			// Collision
			if (
				(birdBox.right > topPipeBox.left && birdBox.left < topPipeBox.right && birdBox.top < topPipeBox.bottom) ||
				(birdBox.right > bottomPipeBox.left && birdBox.left < bottomPipeBox.right && birdBox.bottom > bottomPipeBox.top)
			) {
				setGameOver(true);
			}
			// Score
			if (!gameOver && pipe.x + PIPE_WIDTH < birdBox.left && !pipe.passed) {
				setScore(s => s + 1);
				pipe.passed = true;
			}
		});
		// Ground collision
		if (birdY >= GAME_HEIGHT - BIRD_SIZE) {
			setGameOver(true);
		}
	}, [birdY, pipes, gameOver]);

	// Jump handler
	const handleJump = () => {
		if (gameOver) {
			// Reset game
			setBirdY(GAME_HEIGHT / 2);
			setVelocity(0);
			setPipes([
				{ x: GAME_WIDTH, y: getRandomPipeY() },
				{ x: GAME_WIDTH + 200, y: getRandomPipeY() },
			]);
			setScore(0);
			setGameOver(false);
			return;
		}
		setVelocity(-JUMP_HEIGHT);
	};

	useEffect(() => {
		const handleSpace = (e) => {
			if (e.code === 'Space') {
				handleJump();
			}
		};
		window.addEventListener('keydown', handleSpace);
		return () => window.removeEventListener('keydown', handleSpace);
	});

	return (
		<div className="game-container" ref={gameRef} onClick={handleJump}>
			<h2 className="score">Score: {score}</h2>
			<div
				className="bird"
				style={{ top: birdY, left: 60, width: BIRD_SIZE, height: BIRD_SIZE }}
			/>
			{pipes.map((pipe, idx) => (
				<React.Fragment key={idx}>
					<div
						className="pipe pipe-top"
						style={{
							left: pipe.x,
							height: pipe.y,
							width: PIPE_WIDTH,
						}}
					/>
					<div
						className="pipe pipe-bottom"
						style={{
							left: pipe.x,
							top: pipe.y + PIPE_GAP,
							height: GAME_HEIGHT - pipe.y - PIPE_GAP,
							width: PIPE_WIDTH,
						}}
					/>
				</React.Fragment>
			))}
			{gameOver && (
				<div className="game-over">
					<h1>Game Over</h1>
					<p>Click or press Space to restart</p>
				</div>
			)}
		</div>
	);
}

export default App;
