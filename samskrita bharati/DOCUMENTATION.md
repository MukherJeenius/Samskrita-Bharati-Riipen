# Samskrita Bharati Gameshow Prototype Documentation

## Project Goal
Build a functional prototype that demonstrates Sanskrit vocabulary learning through a small gamified gameshow flow.

## Development Process Summary
1. Defined a class-based model:
- `VocabularyItem` stores each word pair and optional audio filename.
- `GameConfig` stores host-configurable game settings.
- `PlayerProgress` stores quiz state (score, streak, question index, answers).
- `SanskritGameshow` controls question generation and answer evaluation.

2. Built the user interface:
- Host configuration panel for title, question count, point value, and optional custom vocabulary.
- Practice deck with pronunciation playback buttons.
- Quiz stage with multiple-choice questions.
- Results and local history section.

3. Added gamification and persistence:
- Point rewards for correct answers.
- Streak counter.
- Final summary message after each round.
- Recent attempt history and high score saved in `localStorage`.

4. Added pronunciation support:
- Tries `Audio/<filename>` first.
- Falls back to browser speech synthesis if no file exists.

## Deliverables Mapping
- Configurable gameshow hosting: Host Configuration form in `sbhtml.html`.
- User-friendly interface: Responsive layout and visual feedback in `css/sbcss.css`.
- Interactive exercises: Practice deck + multiple-choice quiz in `js/sbjs.js`.
- Reward system: Points, streak, high score, and recent history in `js/sbjs.js`.
- Documentation: This file.

## User Instructions
1. Open `sbhtml.html` in a browser.
2. Optionally change round settings and add custom vocabulary lines:
- Format: `English|Sanskrit|audioFile`
- Example: `Water|जलम्|water.mp3`
3. Click `Start Gameshow`.
4. Use `Help` during a round for instructions.
5. Complete all questions to see final results and updated history.

## Media Notes
- Put pronunciation files in `Audio/`.
- Audio filenames should match the entries used in the vocabulary list.

## Feedback Notes (Initial)
- Positive: Clear quiz flow, immediate answer feedback, and visible score progression.
- Improvement ideas: Add timed rounds, levels of difficulty, and richer reward badges.
