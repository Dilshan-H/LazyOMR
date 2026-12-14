const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const source = fs.readFileSync(
  path.join(__dirname, "..", "js", "layout.js"),
  "utf8",
);
const browserWindow = {};
vm.runInNewContext(source, { window: browserWindow });
const LayoutUtils = browserWindow.LayoutUtils;

function groupByQuestion(bubbles) {
  return bubbles.reduce((groups, bubble) => {
    groups[bubble.question] = (groups[bubble.question] || []).concat(bubble);
    return groups;
  }, {});
}

test("keeps legacy 50-question coordinates unchanged", () => {
  const bubbles = LayoutUtils.getBubbleGrid(50);
  const firstA = bubbles.find((b) => b.question === 1 && b.option === "A");
  const q26A = bubbles.find((b) => b.question === 26 && b.option === "A");
  const q50D = bubbles.find((b) => b.question === 50 && b.option === "D");

  assert.equal(firstA.xMm, 25);
  assert.equal(firstA.yMm, 70);
  assert.equal(q26A.xMm, 120);
  assert.equal(q26A.yMm, 70);
  assert.equal(q50D.xMm, 144.6);
  assert.ok(Math.abs(q50D.yMm - 252.4) < 1e-9);
});

test("retains the original two-column coordinates for smaller exams", () => {
  const q30 = LayoutUtils.getBubbleGrid(30).find(
    (b) => b.question === 30 && b.option === "A",
  );
  assert.equal(q30.xMm, 120);
  assert.ok(Math.abs(q30.yMm - 100.4) < 1e-9);
});

test("selects a 2-, 3-, or 4-column A4 layout at the right thresholds", () => {
  assert.equal(LayoutUtils.getGridLayout(50).columns, 2);
  assert.equal(LayoutUtils.getGridLayout(51).columns, 3);
  assert.equal(LayoutUtils.getGridLayout(75).columns, 3);
  assert.equal(LayoutUtils.getGridLayout(76).columns, 4);
  assert.equal(LayoutUtils.getGridLayout(100).columns, 4);
  assert.equal(LayoutUtils.getGridLayout(100).rowsPerColumn, 25);
});

test("generates exactly four option coordinates for every question up to 100", () => {
  for (const count of [1, 25, 26, 50, 51, 75, 76, 99, 100]) {
    const bubbles = LayoutUtils.getBubbleGrid(count);
    const byQuestion = groupByQuestion(bubbles);

    assert.equal(bubbles.length, count * 4, `${count} question bubble count`);
    assert.equal(Object.keys(byQuestion).length, count);
    for (let q = 1; q <= count; q++) {
      assert.deepEqual(
        byQuestion[q].map((b) => b.option),
        ["A", "B", "C", "D"],
        `question ${q} options for ${count}-question layout`,
      );
    }
  }
});

test("keeps every 100-question question label and bubble inside the A4 printable area", () => {
  const { page, grid } = LayoutUtils.LAYOUT_MM;
  const radius = grid.bubbleDiameter / 2;
  const bubbles = LayoutUtils.getBubbleGrid(100);
  const maxX = Math.max(...bubbles.map((b) => b.xMm + radius));
  const maxY = Math.max(...bubbles.map((b) => b.yMm + radius));
  const minX = Math.min(...bubbles.map((b) => b.xMm - radius));
  const minY = Math.min(...bubbles.map((b) => b.yMm - radius));
  const minLabelX = Math.min(
    ...bubbles.map((b) => b.xMm - grid.questionLabelWidth),
  );

  assert.ok(minLabelX >= 0, `leftmost question label ${minLabelX}mm`);
  assert.ok(minY > 0, `top edge ${minY}mm`);
  assert.ok(maxX < page.width, `right edge ${maxX}mm`);
  assert.ok(maxY <= page.height - grid.bottom, `bottom edge ${maxY}mm`);
});

test("clamps invalid and out-of-range counts safely", () => {
  assert.equal(LayoutUtils.normalizeQuestionCount(0), 1);
  assert.equal(LayoutUtils.normalizeQuestionCount(150), 100);
  assert.equal(LayoutUtils.normalizeQuestionCount("not-a-number"), 50);
  assert.equal(LayoutUtils.getBubbleGridPx(100).length, 400);
  assert.equal(LayoutUtils.getBubbleGrid().length, 200);
});
