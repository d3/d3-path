import assert from "node:assert";
import {it} from "vitest";
import {path, pathRound} from "../src/index.js";

it("pathRound() defaults to three digits of precision", () => {
  const p = pathRound();
  p.moveTo(Math.PI, Math.E);
  assert.strictEqual(p + "", "M3.142,2.718");
});

it("pathRound(null) is equivalent to pathRound(0)", () => {
  const p = pathRound(null);
  p.moveTo(Math.PI, Math.E);
  assert.strictEqual(p + "", "M3,3");
});

it("pathRound(digits) validates the specified digits", () => {
  assert.throws(() => pathRound(NaN), /invalid digits/);
  assert.throws(() => pathRound(-1), /invalid digits/);
});

it("pathRound(digits) ignores digits if greater than 15", () => {
  const p = pathRound(40);
  p.moveTo(Math.PI, Math.E);
  assert.strictEqual(p + "", "M3.141592653589793,2.718281828459045");
});

it("pathRound.moveTo(x, y) limits the precision", () => {
  const p = pathRound(1);
  p.moveTo(123.456, 789.012);
  assert.strictEqual(p + "", "M123.5,789");
});

it("pathRound.lineTo(x, y) limits the precision", () => {
  const p = pathRound(1);
  p.moveTo(0, 0);
  p.lineTo(123.456, 789.012);
  assert.strictEqual(p + "", "M0,0L123.5,789");
});

it("pathRound.arc(x, y, r, a0, a1, ccw) limits the precision", () => {
  const p0 = path(), p = pathRound(1);
  p0.arc(10.0001, 10.0001, 123.456, 0, Math.PI+0.0001);
  p.arc(10.0001, 10.0001, 123.456, 0, Math.PI+0.0001);
  assert.strictEqual(p + "", precision(p0 + "", 1));
  p0.arc(10.0001, 10.0001, 123.456, 0, Math.PI-0.0001);
  p.arc(10.0001, 10.0001, 123.456, 0, Math.PI-0.0001);
  assert.strictEqual(p + "", precision(p0 + "", 1));
  p0.arc(10.0001, 10.0001, 123.456, 0, Math.PI / 2, true);
  p.arc(10.0001, 10.0001, 123.456, 0, Math.PI / 2, true);
  assert.strictEqual(p + "", precision(p0 + "", 1));
});

it("pathRound.arc(x, y, r, a0, a1, false) draws two arcs for near-circular arcs with rounding", () => {
  const p0 = path(), p = pathRound(1);
  const a0 = -1.5707963267948966;
  const a1 = 4.712383653719071;
  const a00 = a0 + (a1 - a0) / 2;
  p0.arc(0, 0, 75, a0, a00);
  p0.arc(0, 0, 75, a00, a1);
  p.arc(0, 0, 75, a0, a1);
  assert.strictEqual(p + "", precision(p0 + "", 1));
});

it("pathRound.arc(x, y, r, a0, a1, true) draws two arcs for near-circular arcs with rounding", () => {
  const p0 = path(), p = pathRound(1);
  const a0 = 0;
  const a1 = a0 + 1e-5;
  const da = 2 * Math.PI - 1e-5;
  const a00 = a0 - da / 2;
  p0.arc(0, 0, 75, a0, a00, true);
  p0.arc(0, 0, 75, a00, a1, true);
  p.arc(0, 0, 75, a0, a1, true);
  assert.strictEqual(p + "", precision(p0 + "", 1));
});

it.each([0.02, 0.02 - 2 * Math.PI])("pathRound.arc places the anticlockwise split point at end angle %s", (a1) => {
  const p = pathRound(0);
  p.arc(32, 32.55, 20, 0, a1, true);
  assert.strictEqual(p + "", "M52,33A20,20,0,0,0,12,32A20,20,0,0,0,52,33");
});

it("pathRound.arc places the split point on the clockwise sweep", () => {
  const p = pathRound(0);
  p.arc(32, 32.45, 20, 0, 2 * Math.PI - 0.02);
  assert.strictEqual(p + "", "M52,32A20,20,0,0,1,12,33A20,20,0,0,1,52,32");
});

it("pathRound.arcTo(x1, y1, x2, y2, r) limits the precision", () => {
  const p0 = path(), p = pathRound(1);
  p0.arcTo(10.0001, 10.0001, 123.456, 456.789, 12345.6789);
  p.arcTo(10.0001, 10.0001, 123.456, 456.789, 12345.6789);
  assert.strictEqual(p + "", precision(p0 + "", 1));
});

it("pathRound.quadraticCurveTo(x1, y1, x, y) limits the precision", () => {
  const p0 = path(), p = pathRound(1);
  p0.quadraticCurveTo(10.0001, 10.0001, 123.456, 456.789);
  p.quadraticCurveTo(10.0001, 10.0001, 123.456, 456.789);
  assert.strictEqual(p + "", precision(p0 + "", 1));
});

it("pathRound.bezierCurveTo(x1, y1, x2, y2, x, y) limits the precision", () => {
  const p0 = path(), p = pathRound(1);
  p0.bezierCurveTo(10.0001, 10.0001, 123.456, 456.789, 0.007, 0.006);
  p.bezierCurveTo(10.0001, 10.0001, 123.456, 456.789, 0.007, 0.006);
  assert.strictEqual(p + "", precision(p0 + "", 1));
});

it("pathRound.rect(x, y, w, h) limits the precision", () => {
  const p0 = path(), p = pathRound(1);
  p0.rect(10.0001, 10.0001, 123.456, 456.789);
  p.rect(10.0001, 10.0001, 123.456, 456.789);
  assert.strictEqual(p + "", precision(p0 + "", 1));
});

function precision(str, precision) {
  return str.replace(/-?\d+\.\d+(e-?\d+)?/g, s => +parseFloat(s).toFixed(precision));
}
