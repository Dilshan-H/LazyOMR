/**
 * layout.js - Defines the layout of the OMR sheet in millimeters.
 * and provides utility functions to be used by exam.js and scan.js
 * Grid: 50 questions max, arranged in 2 columns of 25 rows, 4 options (A/B/C/D) per question.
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

  // Bubble grid
  grid: {
    top: 70,
    bottom: 20, // mm reserved at bottom below the grid
    numQuestions: 50,
    columns: 2,
    optionsPerQuestion: 4,
    optionLabels: ["A", "B", "C", "D"],
    colGap: 10, // mm gap between the two column blocks
    bubbleDiameter: 4.2,
    bubbleGap: 8.2, // mm, center-to-center spacing between option bubbles
    questionLabelWidth: 10, // mm reserved for the label before bubbles ("1.", "2.")
  },
};

// px-per-mm used for all canonical (post de-warp) pixel calculations.
// Chosen to keep the warped canvas a manageable size for phone-grade
// cameras while giving enough resolution per bubble (~17px bubble diameter).

const PX_PER_MM = 4;

function mmToPx(mm) {
  return Math.round(mm * PX_PER_MM);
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

function getBubbleGrid() {
  const g = LAYOUT_MM.grid;
  const rowsPerCol = Math.ceil(g.numQuestions / g.columns);
  const colWidth =
    (LAYOUT_MM.page.width - 2 * 15 - (g.columns - 1) * g.colGap) / g.columns; // 15mm side margin
  const rowHeight = 7.6; // mm per question row

  const bubbles = []; // { question, option, xMm, yMm }
  for (let q = 1; q <= g.numQuestions; q++) {
    const col = Math.floor((q - 1) / rowsPerCol);
    const rowInCol = (q - 1) % rowsPerCol;
    const colLeft = 15 + col * (colWidth + g.colGap);
    const yMm = g.top + rowInCol * rowHeight;
    for (let o = 0; o < g.optionsPerQuestion; o++) {
      const xMm = colLeft + g.questionLabelWidth + o * g.bubbleGap;
      bubbles.push({ question: q, option: g.optionLabels[o], xMm, yMm });
    }
  }
  return bubbles;
}

function getBubbleGridPx() {
  return getBubbleGrid().map((b) => ({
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
  getCanonicalMarkerCenters,
  getCanonicalSize,
  getBubbleGrid,
  getBubbleGridPx,
};
