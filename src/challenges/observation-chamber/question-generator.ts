import type { Scene, SceneObject, Question, QuestionType, ObjectColor, Shape, Size } from './types';
import type { DifficultyLevel } from './difficulty-config';
import { ALL_COLORS, ALL_SHAPES, COLOR_LABELS, SHAPE_LABELS, SIZE_LABELS, QUADRANT_LABELS, SCENE_WIDTH, SCENE_HEIGHT } from './types';
import { pickOne, shuffle } from '../../utils/random';
import { withArticle } from '../../utils/text';
import { generateNumericDistractors, generateColorDistractors } from './distractor-generator';

interface QuestionCandidate {
  question: Question;
  topics: string[]; // Questions sharing a topic could give each other away
}

// Harder types come up more often than easier ones
const TYPE_WEIGHTS: Record<QuestionType, number> = {
  totalCount: 1,
  count: 2,
  existence: 2,
  size: 3,
  color: 3,
  position: 4,
  relativePosition: 5,
  combination: 5,
};
const MAX_PER_TYPE = 2;

export function generateQuestions(scene: Scene, config: DifficultyLevel): Question[] {
  const pool: QuestionCandidate[] = [];

  for (const type of config.questionTypes) {
    const candidates = generateCandidatesForType(type, scene, config);
    pool.push(...candidates);
  }

  return selectQuestions(pool, config.questionCount);
}

function selectQuestions(pool: QuestionCandidate[], count: number): Question[] {
  const selected: QuestionCandidate[] = [];
  const typeCounts = new Map<QuestionType, number>();
  const usedTopics = new Set<string>();

  while (selected.length < count) {
    const unused = pool.filter(c => !selected.includes(c));
    const underLimit = unused.filter(c => (typeCounts.get(c.question.type) || 0) < MAX_PER_TYPE);
    const independent = underLimit.filter(c => !c.topics.some(t => usedTopics.has(t)));

    // Relax the rules only if the round could not be filled otherwise
    const available = [independent, underLimit, unused].find(list => list.length > 0);
    if (!available) break;

    const candidate = pickCandidate(available, typeCounts);
    const type = candidate.question.type;
    typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
    candidate.topics.forEach(t => usedTopics.add(t));
    selected.push(candidate);
  }

  return shuffle(selected.map(c => c.question));
}

function pickCandidate(available: QuestionCandidate[], typeCounts: Map<QuestionType, number>): QuestionCandidate {
  // Type first (weighted, less likely if already used), so that types with many candidates have no advantage
  const types = [...new Set(available.map(c => c.question.type))];
  const weights = types.map(t => TYPE_WEIGHTS[t] / ((typeCounts.get(t) || 0) + 1));
  let roll = Math.random() * weights.reduce((sum, w) => sum + w, 0);
  const index = weights.findIndex(w => (roll -= w) < 0);
  const type = types[Math.max(0, index)];
  const ofType = available.filter(c => c.question.type === type);

  // Then the answer, so that no answer (e.g. "Yes") is more likely than another
  const answer = pickOne([...new Set(ofType.map(c => c.question.correctAnswer))]);
  return pickOne(ofType.filter(c => c.question.correctAnswer === answer));
}

function generateCandidatesForType(type: QuestionType, scene: Scene, config: DifficultyLevel): QuestionCandidate[] {
  switch (type) {
    case 'totalCount': return generateTotalCountQuestions(scene);
    case 'count': return generateCountQuestions(scene);
    case 'existence': return generateExistenceQuestions(scene, config);
    case 'color': return generateColorQuestions(scene);
    case 'size': return generateSizeQuestions(scene);
    case 'position': return generatePositionQuestions(scene);
    case 'relativePosition': return generateRelativePositionQuestions(scene);
    case 'combination': return generateCombinationQuestions(scene);
    default: return [];
  }
}

let qId = 0;
function nextId(): string { return `q-${++qId}`; }

function generateTotalCountQuestions(scene: Scene): QuestionCandidate[] {
  const count = scene.objects.length;
  return [{
    question: {
      id: nextId(),
      type: 'totalCount',
      text: 'How many objects were there?',
      correctAnswer: String(count),
      answerFormat: 'numberInput',
      min: 1,
      max: 30, // Independent of the count, otherwise the + button would reveal it
    },
    topics: [],
  }];
}

function generateCountQuestions(scene: Scene): QuestionCandidate[] {
  const candidates: QuestionCandidate[] = [];
  const colorCounts = new Map<ObjectColor, number>();
  const shapeCounts = new Map<Shape, number>();

  for (const obj of scene.objects) {
    colorCounts.set(obj.color, (colorCounts.get(obj.color) || 0) + 1);
    shapeCounts.set(obj.shape, (shapeCounts.get(obj.shape) || 0) + 1);
  }

  // Count by color
  for (const [color, count] of colorCounts) {
    const distractors = generateNumericDistractors(count, 3, 0, Math.min(scene.objects.length, count + 3));
    const options = shuffle([String(count), ...distractors.map(String)]);
    candidates.push({
      question: {
        id: nextId(),
        type: 'count',
        text: `How many ${COLOR_LABELS[color].toLowerCase()} objects were there?`,
        correctAnswer: String(count),
        answerFormat: 'multipleChoice',
        options,
      },
      topics: [`count-${color}`],
    });
  }

  // Count by shape
  for (const [shape, count] of shapeCounts) {
    const distractors = generateNumericDistractors(count, 3, 0, Math.min(scene.objects.length, count + 3));
    const options = shuffle([String(count), ...distractors.map(String)]);
    candidates.push({
      question: {
        id: nextId(),
        type: 'count',
        text: `How many ${SHAPE_LABELS[shape].toLowerCase()}s were there?`,
        correctAnswer: String(count),
        answerFormat: 'multipleChoice',
        options,
      },
      topics: [],
    });
  }

  return candidates;
}

function generateExistenceQuestions(scene: Scene, config: DifficultyLevel): QuestionCandidate[] {
  const existingPairs = new Set(scene.objects.map(o => `${o.color}|${o.shape}`));
  const sceneColors = [...new Set(scene.objects.map(o => o.color))];
  const sceneShapes = [...new Set(scene.objects.map(o => o.shape))];

  const createCandidates = (colors: ObjectColor[], shapes: Shape[], exists: boolean): QuestionCandidate[] =>
    colors.flatMap(color => shapes
      .filter(shape => existingPairs.has(`${color}|${shape}`) === exists)
      .map(shape => ({
        question: {
          id: nextId(),
          type: 'existence',
          text: `Was there ${withArticle(COLOR_LABELS[color].toLowerCase())} ${SHAPE_LABELS[shape].toLowerCase()}?`,
          correctAnswer: exists ? 'Yes' : 'No',
          answerFormat: 'yesNo',
          options: ['Yes', 'No'],
        },
        topics: [
          `colors-${shape}`,
          ...scene.objects.filter(o => o.color === color && o.shape === shape).map(o => o.id),
        ],
      })));

  const yesCandidates = createCandidates(sceneColors, sceneShapes, true);

  // No questions (color exists, shape exists, but not together)
  let noCandidates = createCandidates(sceneColors, sceneShapes, false);
  if (noCandidates.length === 0) {
    // Every pair was in the scene: use colors and shapes that were not
    noCandidates = createCandidates(
      ALL_COLORS.slice(0, config.colorsAvailable),
      ALL_SHAPES.slice(0, config.shapesAvailable),
      false
    );
  }

  return [...yesCandidates, ...noCandidates];
}

function generateColorQuestions(scene: Scene): QuestionCandidate[] {
  const candidates: QuestionCandidate[] = [];
  const sceneColors = [...new Set(scene.objects.map(o => o.color))];

  // Find objects with unique (size, shape) combinations
  const sizeShapeCounts = new Map<string, SceneObject[]>();
  for (const obj of scene.objects) {
    const key = `${obj.size}|${obj.shape}`;
    const arr = sizeShapeCounts.get(key) || [];
    arr.push(obj);
    sizeShapeCounts.set(key, arr);
  }

  for (const [, objs] of sizeShapeCounts) {
    if (objs.length !== 1) continue;
    const obj = objs[0];
    const distractors = generateColorDistractors(obj.color, sceneColors, 3);
    const options = shuffle([COLOR_LABELS[obj.color], ...distractors]);
    candidates.push({
      question: {
        id: nextId(),
        type: 'color',
        text: `What color was the ${SIZE_LABELS[obj.size].toLowerCase()} ${SHAPE_LABELS[obj.shape].toLowerCase()}?`,
        correctAnswer: COLOR_LABELS[obj.color],
        answerFormat: 'multipleChoice',
        options,
      },
      topics: [obj.id, `colors-${obj.shape}`],
    });
  }

  return candidates;
}

function generateSizeQuestions(scene: Scene): QuestionCandidate[] {
  const candidates: QuestionCandidate[] = [];

  // Find objects with unique (color, shape) combinations
  const colorShapeCounts = new Map<string, SceneObject[]>();
  for (const obj of scene.objects) {
    const key = `${obj.color}|${obj.shape}`;
    const arr = colorShapeCounts.get(key) || [];
    arr.push(obj);
    colorShapeCounts.set(key, arr);
  }

  for (const [, objs] of colorShapeCounts) {
    if (objs.length !== 1) continue;
    const obj = objs[0];
    const options = ['Small', 'Medium', 'Large'];
    candidates.push({
      question: {
        id: nextId(),
        type: 'size',
        text: `What size was the ${COLOR_LABELS[obj.color].toLowerCase()} ${SHAPE_LABELS[obj.shape].toLowerCase()}?`,
        correctAnswer: SIZE_LABELS[obj.size],
        answerFormat: 'multipleChoice',
        options,
      },
      topics: [obj.id],
    });
  }

  return candidates;
}

function generatePositionQuestions(scene: Scene): QuestionCandidate[] {
  const candidates: QuestionCandidate[] = [];
  const midX = SCENE_WIDTH / 2;
  const midY = SCENE_HEIGHT / 2;
  const clearance = 40; // Object must be this far from center lines

  // Find uniquely identifiable objects that are clearly in their quadrant
  const colorShapeCounts = new Map<string, SceneObject[]>();
  for (const obj of scene.objects) {
    const key = `${obj.color}|${obj.shape}`;
    const arr = colorShapeCounts.get(key) || [];
    arr.push(obj);
    colorShapeCounts.set(key, arr);
  }

  for (const [, objs] of colorShapeCounts) {
    if (objs.length !== 1) continue;
    const obj = objs[0];
    if (Math.abs(obj.x - midX) < clearance || Math.abs(obj.y - midY) < clearance) continue;

    const options = Object.values(QUADRANT_LABELS);
    candidates.push({
      question: {
        id: nextId(),
        type: 'position',
        text: `Where was the ${COLOR_LABELS[obj.color].toLowerCase()} ${SHAPE_LABELS[obj.shape].toLowerCase()}?`,
        correctAnswer: QUADRANT_LABELS[obj.quadrant],
        answerFormat: 'quadrantSelect',
        options,
      },
      topics: [obj.id],
    });
  }

  return candidates;
}

function generateRelativePositionQuestions(scene: Scene): QuestionCandidate[] {
  const candidates: QuestionCandidate[] = [];

  // Find uniquely identifiable object pairs
  const colorShapeCounts = new Map<string, SceneObject[]>();
  for (const obj of scene.objects) {
    const key = `${obj.color}|${obj.shape}`;
    const arr = colorShapeCounts.get(key) || [];
    arr.push(obj);
    colorShapeCounts.set(key, arr);
  }

  // Shuffled, because the scene lists the largest objects first
  const uniqueObjects = shuffle([...colorShapeCounts.values()]
    .filter(objs => objs.length === 1)
    .map(objs => objs[0]));

  for (let i = 0; i < uniqueObjects.length; i++) {
    for (let j = i + 1; j < uniqueObjects.length; j++) {
      const a = uniqueObjects[i];
      const b = uniqueObjects[j];
      const dx = Math.abs(a.x - b.x);
      const dy = Math.abs(a.y - b.y);

      if (Math.max(dx, dy) < 80) continue; // Too close

      // Ask for the opposite direction in half of the cases
      const isTrue = Math.random() < 0.5;
      let direction: string;
      if (dx > dy) {
        direction = (a.x < b.x) === isTrue ? 'to the left of' : 'to the right of';
      } else {
        direction = (a.y < b.y) === isTrue ? 'above' : 'below';
      }

      const nameA = `${COLOR_LABELS[a.color].toLowerCase()} ${SHAPE_LABELS[a.shape].toLowerCase()}`;
      const nameB = `${COLOR_LABELS[b.color].toLowerCase()} ${SHAPE_LABELS[b.shape].toLowerCase()}`;

      candidates.push({
        question: {
          id: nextId(),
          type: 'relativePosition',
          text: `Was the ${nameA} ${direction} the ${nameB}?`,
          correctAnswer: isTrue ? 'Yes' : 'No',
          answerFormat: 'yesNo',
          options: ['Yes', 'No'],
        },
        topics: [a.id, b.id],
      });
    }
  }

  return candidates;
}

function generateCombinationQuestions(scene: Scene): QuestionCandidate[] {
  const candidates: QuestionCandidate[] = [];
  const sizes: Size[] = ['small', 'medium', 'large'];
  const sceneColors = [...new Set(scene.objects.map(o => o.color))];

  for (const size of sizes) {
    for (const color of sceneColors) {
      const count = scene.objects.filter(o => o.size === size && o.color === color).length;

      candidates.push({
        question: {
          id: nextId(),
          type: 'combination',
          text: `How many ${SIZE_LABELS[size].toLowerCase()} ${COLOR_LABELS[color].toLowerCase()} objects were there?`,
          correctAnswer: String(count),
          answerFormat: 'numberInput',
          min: 0,
          max: Math.min(scene.objects.length, 10),
        },
        topics: [`count-${color}`],
      });
    }
  }

  return candidates;
}
