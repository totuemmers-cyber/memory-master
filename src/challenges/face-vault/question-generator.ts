import type { Accessory, FaceData, FaceQuestion, HairColor, HairStyle, HeadShape } from './types';
import { generateFaces, generateFallbackFaces } from './face-generator';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Build 4 MC options: the correct answer + 3 distractors from the face name pool */
function buildNameOptions(correctName: string, allNames: string[]): string[] {
  const distractors = allNames.filter(n => n !== correctName);
  const picked = shuffle(distractors).slice(0, 3);
  return shuffle([correctName, ...picked]);
}

/**
 * Generate name-recall questions: one per face.
 * "What was this person's name?" — shows the face, 4 MC name options.
 */
export function generateNameQuestions(faces: FaceData[]): FaceQuestion[] {
  const allNames = faces.map(f => f.name);

  return shuffle(faces).map((face, i) => ({
    id: `name-q-${i}`,
    text: "What was this person's name?",
    correctAnswer: face.name,
    options: buildNameOptions(face.name, allNames),
    faceId: face.id,
  }));
}

/** Under a hat, short, spiky and mohawk hair all look like the same small strip */
const STYLES_HIDDEN_BY_HAT: HairStyle[] = ['short', 'spiky', 'mohawk'];

function isStyleHiddenByHat(face: FaceData): boolean {
  return face.accessory === 'hat' && STYLES_HIDDEN_BY_HAT.includes(face.hairStyle);
}

/**
 * Attribute-based questions:
 * "Who had glasses?", "Who had blue hair?", "Who had a hat?", etc.
 * Only asks about attributes that exactly one face visibly has, so it can
 * return fewer than `count` questions. Use generateRound to get the full count.
 */
export function generateAttributeQuestions(faces: FaceData[], count: number): FaceQuestion[] {
  if (count === 0) return [];

  const allNames = faces.map(f => f.name);
  const candidates: FaceQuestion[] = [];

  const addIfUnique = (attribute: string, hasAttribute: (face: FaceData) => boolean) => {
    const matches = faces.filter(hasAttribute);
    if (matches.length !== 1) return;
    candidates.push({
      id: `attr-${candidates.length}`,
      text: `Who had ${attribute}?`,
      correctAnswer: matches[0].name,
      options: buildNameOptions(matches[0].name, allNames),
    });
  };

  // Accessory questions
  const accessoryLabels: Record<Exclude<Accessory, 'none'>, string> = {
    glasses: 'glasses',
    hat: 'a hat',
    earring: 'an earring',
  };

  for (const [accessory, label] of Object.entries(accessoryLabels)) {
    addIfUnique(label, f => f.accessory === accessory);
  }

  // Hair color questions (a bald face has no visible hair color)
  const hairColors: HairColor[] = ['black', 'brown', 'blonde', 'red', 'gray', 'blue'];

  for (const color of hairColors) {
    addIfUnique(`${color} hair`, f => f.hairStyle !== 'bald' && f.hairColor === color);
  }

  // Hair style questions
  const hairStyleLabels: Record<HairStyle, string> = {
    short: 'short hair',
    long: 'long hair',
    curly: 'curly hair',
    bald: 'no hair',
    ponytail: 'a ponytail',
    spiky: 'spiky hair',
    bob: 'a bob cut',
    mohawk: 'a mohawk',
  };
  const hasHiddenStyle = faces.some(isStyleHiddenByHat);

  for (const [style, label] of Object.entries(hairStyleLabels)) {
    // A hidden style could be any of these, so none of them is clearly unique
    if (hasHiddenStyle && STYLES_HIDDEN_BY_HAT.includes(style as HairStyle)) continue;
    addIfUnique(label, f => f.hairStyle === style);
  }

  // Skin tone question (only for distinctive tones)
  addIfUnique('the lightest skin', f => f.skinTone === 'light');
  addIfUnique('the darkest skin', f => f.skinTone === 'dark');

  // Head shape questions
  const shapeLabels: Record<HeadShape, string> = {
    round: 'a round face',
    square: 'a square face',
    oval: 'an oval face',
  };

  for (const [shape, label] of Object.entries(shapeLabels)) {
    addIfUnique(label, f => f.headShape === shape);
  }

  // Shuffle and return requested count
  return shuffle(candidates).slice(0, count).map((q, i) => ({
    ...q,
    id: `attr-q-${i}`,
  }));
}

interface FaceRound {
  faces: FaceData[];
  questions: FaceQuestion[];
}

function buildRound(faces: FaceData[], extraQuestions: number): FaceRound {
  return {
    faces,
    questions: [...generateNameQuestions(faces), ...generateAttributeQuestions(faces, extraQuestions)],
  };
}

/**
 * Generate the faces and all questions for one round.
 * Draws new faces until they have enough unique attributes for the extra questions.
 */
export function generateRound(faceCount: number, extraQuestions: number): FaceRound {
  const maxAttempts = 50;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const round = buildRound(generateFaces(faceCount), extraQuestions);
    if (round.questions.length === faceCount + extraQuestions) return round;
  }

  return buildRound(generateFallbackFaces(faceCount), extraQuestions);
}
