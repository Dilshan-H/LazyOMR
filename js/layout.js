/**
 * layout.js - Defines the layout of the OMR sheet in millimeters.
 * Shared geometry for exam.js, sheet.html, and scan.js.
 * Supports up to 100 questions using 2-4 columns of 25 rows each.
 * The original two-column geometry is preserved for existing sheets (1-50).
 *
 * (c) 2026 Dilshan-H (https://github.com/Dilshan-H)
 * Licensed under MIT
 */

const LAYOUT_MM = {
  page: { width: 210, height: 297 }, // A4

  // Solid square markers, one per corner
  marker: {
    size: 12, // mm, edge length of each square
    inset: 8, // mm, distance from page edge to the marker's outer edge
  },

  // Institution name, exam title, date
  header: {
    top: 14,
    height: 26,
  },

  // Instructional text
  noteBox: {
    top: 32,
  },

  // Student info fields [name, id]
  studentInfo: {
    top: 44,
    height: 16,
  },

  // Bubble grid. The first 50 questions retain the original two-column geometry.
  grid: {
    top: 70,
    bottom: 20, // mm reserved at bottom below the grid
    numQuestions: 50, // default for existing callers and new-exam wizard
    maxQuestions: 100,
    maxRowsPerColumn: 25,
    columns: 2, // minimum/legacy column count
    optionsPerQuestion: 4,
    optionLabels: ["A", "B", "C", "D"],
    colGap: 10, // mm; preserves the original two-column layout
    threeColumnGap: 7.5,
    fourColumnGap: 4,
    sideMargin: 15, // mm; preserves the original two-column layout
    fourColumnSideMargin: 12,
    bubbleDiameter: 4.2,
    bubbleGap: 8.2, // mm, center-to-center spacing between option bubbles
    questionLabelWidth: 10, // mm reserved for the label before bubbles ("1.")
    rowHeight: 7.6, // mm per question row
  },
};

// px-per-mm used for all canonical (post de-warp) pixel calculations.
// Chosen to keep the warped canvas a manageable size for phone-grade
// cameras while giving enough resolution per bubble (~17px bubble diameter).
const PX_PER_MM = 4;

function mmToPx(mm) {
  return Math.round(mm * PX_PER_MM);
}

/**
 * Clamp a requested question count to the supported range.
 * Missing/invalid values retain the historical 50-question default.
 */
function normalizeQuestionCount(numQuestions = LAYOUT_MM.grid.numQuestions) {
  const parsed = Number.parseInt(numQuestions, 10);
  if (!Number.isFinite(parsed)) return LAYOUT_MM.grid.numQuestions;
  return Math.max(1, Math.min(LAYOUT_MM.grid.maxQuestions, parsed));
}

/**
 * Return the dimensions used by the printable/scannable bubble grid.
 * The number of rows stays fixed at 25 so sheets with 1-50 questions retain
 * exactly the same coordinates as older LazyOMR releases.
 */
function getGridLayout(numQuestions = LAYOUT_MM.grid.numQuestions) {
  const g = LAYOUT_MM.grid;
  const questionCount = normalizeQuestionCount(numQuestions);
  const columns = Math.max(
    g.columns,
    Math.ceil(questionCount / g.maxRowsPerColumn),
  );
  const sideMargin =
    columns >= 4 ? g.fourColumnSideMargin : g.sideMargin;
  const colGap =
    columns === 2
      ? g.colGap
      : columns === 3
        ? g.threeColumnGap
        : g.fourColumnGap;
  const colWidth =
    (LAYOUT_MM.page.width - 2 * sideMargin - (columns - 1) * colGap) /
    columns;

  return {
    questionCount,
    columns,
    rowsPerColumn: g.maxRowsPerColumn,
    sideMargin,
    colGap,
    colWidth,
  };
}

function getCanonicalMarkerCenters() {
  const { page, marker } = LAYOUT_MM;
  const half = marker.size / 2;
  const left = marker.inset + half;
  const right = page.width - marker.inset - half;
  const top = marker.inset + half;
  const bottom = page.height - marker.inset - half;
  return [
    { x: mmToPx(left), y: mmToPx(top) }, // top-left
    { x: mmToPx(right), y: mmToPx(top) }, // top-right
    { x: mmToPx(right), y: mmToPx(bottom) }, // bottom-right
    { x: mmToPx(left), y: mmToPx(bottom) }, // bottom-left
  ];
}

function getCanonicalSize() {
  return {
    width: mmToPx(LAYOUT_MM.page.width),
    height: mmToPx(LAYOUT_MM.page.height),
  };
}

/**
 * Generate bubble coordinates for a requested exam size.
 * Questions are placed top-to-bottom in each column, 25 rows per column.
 */
function getBubbleGrid(numQuestions = LAYOUT_MM.grid.numQuestions) {
  const g = LAYOUT_MM.grid;
  const layout = getGridLayout(numQuestions);
  const bubbles = []; // { question, option, xMm, yMm }

  for (let q = 1; q <= layout.questionCount; q++) {
    const col = Math.floor((q - 1) / layout.rowsPerColumn);
    const rowInCol = (q - 1) % layout.rowsPerColumn;
    const colLeft =
      layout.sideMargin + col * (layout.colWidth + layout.colGap);
    const yMm = g.top + rowInCol * g.rowHeight;

    for (let o = 0; o < g.optionsPerQuestion; o++) {
      const xMm = colLeft + g.questionLabelWidth + o * g.bubbleGap;
      bubbles.push({ question: q, option: g.optionLabels[o], xMm, yMm });
    }
  }

  return bubbles;
}

function getBubbleGridPx(numQuestions = LAYOUT_MM.grid.numQuestions) {
  return getBubbleGrid(numQuestions).map((b) => ({
    question: b.question,
    option: b.option,
    x: mmToPx(b.xMm),
    y: mmToPx(b.yMm),
  }));
}

window.LayoutUtils = {
  LAYOUT_MM,
  PX_PER_MM,
  mmToPx,
  normalizeQuestionCount,
  getGridLayout,
  getCanonicalMarkerCenters,
  getCanonicalSize,
  getBubbleGrid,
  getBubbleGridPx,
};
