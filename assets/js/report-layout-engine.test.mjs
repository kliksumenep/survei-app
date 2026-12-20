import assert from "node:assert/strict";
import test from "node:test";
import {
  createReportLayoutEngine,
  measureAutoTable,
  measureText
} from "./report-layout-engine.js";

const SCALE_FACTOR = 72 / 25.4;
const DEFAULT_LINE_HEIGHT_FACTOR = 1.15;

class MockPdf {
  constructor({ width = 210, height = 297 } = {}) {
    this.pages = [[]];
    this.currentPage = 1;
    this.width = width;
    this.height = height;
    this.font = { fontName: "MockSans", fontStyle: "normal" };
    this.fontSize = 10;
    this.lineHeightFactor = DEFAULT_LINE_HEIGHT_FACTOR;
    this.internal = {
      scaleFactor: SCALE_FACTOR,
      pageSize: {
        getWidth: () => this.width,
        getHeight: () => this.height
      },
      getCurrentPageInfo: () => ({ pageNumber: this.currentPage })
    };
    this.lastAutoTable = null;
  }

  getFont() {
    return { ...this.font };
  }

  getFontSize() {
    return this.fontSize;
  }

  getLineHeightFactor() {
    return this.lineHeightFactor;
  }

  getLineHeight() {
    return this.fontSize * this.lineHeightFactor;
  }

  setFont(fontName, fontStyle) {
    this.font = { fontName, fontStyle };
    return this;
  }

  setFontSize(fontSize) {
    this.fontSize = fontSize;
    return this;
  }

  setLineHeightFactor(factor) {
    this.lineHeightFactor = factor;
    return this;
  }

  splitTextToSize(value, width) {
    const capacity = Math.max(1, Math.floor(width / (this.fontSize * 0.16)));
    const result = [];
    String(value).split("\n").forEach(paragraph => {
      const words = paragraph.split(/\s+/).filter(Boolean);
      let line = "";
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (candidate.length <= capacity) {
          line = candidate;
          continue;
        }
        if (line) {
          result.push(line);
          line = "";
        }
        if (word.length <= capacity) {
          line = word;
          continue;
        }
        for (let offset = 0; offset < word.length; offset += capacity) {
          const part = word.slice(offset, offset + capacity);
          if (part.length === capacity) {
            result.push(part);
          } else {
            line = part;
          }
        }
      }
      if (line) {
        result.push(line);
      }
    });
    return result;
  }

  getTextDimensions(value, options = {}) {
    const lines = Array.isArray(value) ? value : [String(value)];
    const size = options.fontSize || this.fontSize;
    const lineHeight = this.lineHeightFactor;
    const hasText = lines.some(line => String(line).length > 0);
    const height = hasText
      ? Math.max(
        (lines.length * size * lineHeight -
          size * (lineHeight - 1)) / SCALE_FACTOR,
        0
      )
      : 0;
    const width = Math.max(0, ...lines.map(line => String(line).length * size * 0.16));
    return { w: width / SCALE_FACTOR, h: height };
  }

  text(value, x, y, options = {}) {
    this.pages[this.currentPage - 1].push({
      kind: "text",
      value: Array.isArray(value) ? [...value] : value,
      x,
      y,
      options: { ...options }
    });
    return this;
  }

  line(x1, y1, x2, y2, options = {}) {
    this.pages[this.currentPage - 1].push({
      kind: "line",
      x1,
      y1,
      x2,
      y2,
      options: { ...options }
    });
    return this;
  }

  addPage() {
    this.pages.push([]);
    this.currentPage = this.pages.length;
    return this;
  }

  getNumberOfPages() {
    return this.pages.length;
  }

  setPage(pageNumber) {
    if (pageNumber < 1 || pageNumber > this.pages.length) {
      throw new RangeError("Nomor halaman mock tidak valid.");
    }
    this.currentPage = pageNumber;
    return this;
  }
}

function makeAutoTable({ rowsPerPage = 3 } = {}) {
  return (doc, options) => {
    let pageNumber = doc.currentPage;
    let y = options.startY;
    const allRows = [
      ...(options.head || []).map(row => ({ row, section: "head" })),
      ...(options.body || []).map(row => ({ row, section: "body" }))
    ];
    let rowsOnPage = 0;

    const beginPage = () => {
      options.willDrawPage?.({
        pageNumber,
        cursor: { x: options.margin.left, y },
        doc
      });
    };
    const endPage = () => {
      options.didDrawPage?.({
        pageNumber,
        cursor: { x: options.margin.left, y },
        doc
      });
    };

    beginPage();
    for (const item of allRows) {
      if (rowsOnPage >= rowsPerPage) {
        endPage();
        doc.addPage();
        pageNumber = doc.currentPage;
        y = options.margin.top;
        rowsOnPage = 0;
        beginPage();
      }
      y += item.section === "head" ? 7 : 9;
      rowsOnPage += 1;
    }
    endPage();
    doc.lastAutoTable = { finalY: y, pageNumber };
  };
}

function assertNoTraceOverflow(engine) {
  for (const item of engine.getTrace()) {
    for (const fragment of item.fragments) {
      assert.ok(fragment.yStart >= engine.contentTop - 0.001);
      assert.ok(fragment.yEnd <= engine.contentBottom + 0.001);
    }
  }
}

test("measures one line and multiple wrapped lines using jsPDF metrics", () => {
  const doc = new MockPdf();
  const oneLine = measureText(doc, "Satu baris", {
    width: 100,
    fontSize: 12,
    lineHeightFactor: 1.2
  });
  const multipleLines = measureText(doc, "kalimat panjang ".repeat(20), {
    width: 30,
    fontSize: 12,
    lineHeightFactor: 1.2
  });

  assert.equal(oneLine.lines.length, 1);
  assert.ok(oneLine.height > 0);
  assert.ok(multipleLines.lines.length > 1);
  assert.ok(multipleLines.height > oneLine.height);
  assert.equal(doc.getFontSize(), 10);
  assert.equal(doc.getLineHeightFactor(), DEFAULT_LINE_HEIGHT_FACTOR);
});

test("places long wrapped text across pages without crossing content bounds", () => {
  const doc = new MockPdf({ height: 100 });
  const engine = createReportLayoutEngine(doc, {
    margins: { top: 10, bottom: 10 },
    blockSpacing: 0
  });
  const text = "baris panjang ".repeat(100);
  const measured = measureText(doc, text, {
    width: 45,
    fontSize: 12,
    lineHeightFactor: 1.2
  });
  const trace = engine.placeText({
    id: "long-paragraph",
    text,
    width: 45,
    fontSize: 12,
    lineHeightFactor: 1.2
  });

  assert.ok(measured.lines.length > 10);
  assert.ok(trace.continued);
  assert.equal(trace.measuredHeight, measured.height);
  assert.equal(
    doc.pages.flat().filter(item => item.kind === "text")
      .flatMap(item => item.value).length,
    measured.lines.length
  );
  assert.ok(doc.getNumberOfPages() > 1);
  assertNoTraceOverflow(engine);
});

test("places a fitting block on the active page and traces measured positions", () => {
  const doc = new MockPdf();
  const engine = createReportLayoutEngine(doc, { blockSpacing: 0 });
  const source = { id: "summary", height: 24 };
  engine.placeBlock({
    ...source,
    type: "summary",
    draw: ({ doc: target, x, y }) => target.line(x, y, x + 20, y + 1)
  });

  const [record] = engine.getTrace();
  assert.equal(record.page, 1);
  assert.equal(record.yStart, engine.contentTop);
  assert.equal(record.yEnd, engine.contentTop + source.height);
  assert.equal(record.measuredHeight, source.height);
  assert.equal(record.moved, false);
  assert.equal(record.continued, false);
});

test("moves an indivisible block to the next page when it does not fit", () => {
  const doc = new MockPdf();
  const engine = createReportLayoutEngine(doc, {
    margins: { top: 20, bottom: 20 },
    blockSpacing: 0
  });
  engine.placeBlock({
    id: "first",
    height: 240,
    draw: () => {}
  });
  engine.placeBlock({
    id: "second",
    height: 30,
    draw: () => {}
  });

  const trace = engine.getTrace();
  assert.equal(doc.getNumberOfPages(), 2);
  assert.equal(trace[1].pageStart, 2);
  assert.equal(trace[1].yStart, engine.contentTop);
  assert.equal(trace[1].moved, true);
});

test("splits an oversized block at supplied safe fragment boundaries", () => {
  const doc = new MockPdf();
  const engine = createReportLayoutEngine(doc, {
    margins: { top: 10, bottom: 10 },
    blockSpacing: 0
  });
  const heights = [120, 120, 80];
  let index = 0;
  engine.placeBlock({
    id: "long-block",
    type: "long-content",
    height: heights.reduce((sum, value) => sum + value, 0),
    split: available => {
      const fragmentHeight = heights[index];
      if (fragmentHeight > available) {
        return null;
      }
      index += 1;
      return {
        height: fragmentHeight,
        complete: index === heights.length,
        draw: () => {}
      };
    }
  });

  const [record] = engine.getTrace();
  assert.equal(record.continued, true);
  assert.equal(record.fragments.length, 3);
  assert.equal(record.pageStart, 1);
  assert.equal(record.pageEnd, 2);
  assert.equal(doc.getNumberOfPages(), 2);
  assertNoTraceOverflow(engine);
});

test("does not create empty pages when a following block moves", () => {
  const doc = new MockPdf();
  const engine = createReportLayoutEngine(doc, {
    margins: { top: 10, bottom: 10 },
    blockSpacing: 0
  });
  engine.placeBlock({ id: "one", height: 270, draw: () => {} });
  engine.placeBlock({ id: "two", height: 10, draw: () => {} });
  engine.finalize();

  assert.equal(doc.getNumberOfPages(), 2);
  assert.deepEqual(
    engine.getTrace().map(item => item.pageStart),
    [1, 2]
  );
  assert.ok(doc.pages.every((pageItems, index) =>
    pageItems.length > 0 || engine.getTrace().some(item =>
      item.fragments.some(fragment => fragment.page === index + 1)
    )
  ));
});

test("draws header and footer on every normal content page", () => {
  const doc = new MockPdf();
  const chrome = [];
  const engine = createReportLayoutEngine(doc, {
    margins: { top: 20, bottom: 20 },
    drawHeader: context => chrome.push(`header-${context.page}`),
    drawFooter: context => chrome.push(`footer-${context.page}`)
  });
  engine.placeBlock({ id: "first", height: 250, draw: () => {} });
  engine.placeBlock({ id: "second", height: 20, draw: () => {} });
  engine.finalize();

  assert.deepEqual(chrome, [
    "header-1", "footer-1",
    "header-2", "footer-2"
  ]);
});

test("draws header and footer on pages automatically created by AutoTable", () => {
  const doc = new MockPdf();
  const chrome = [];
  const engine = createReportLayoutEngine(doc, {
    drawHeader: context => chrome.push(`header-${context.page}`),
    drawFooter: context => chrome.push(`footer-${context.page}`),
    autoTable: makeAutoTable({ rowsPerPage: 2 })
  });
  engine.placeAutoTable({
    id: "long-table",
    head: [["Kategori"]],
    body: [["A"], ["B"], ["C"], ["D"], ["E"]]
  });
  engine.finalize();

  assert.equal(doc.getNumberOfPages(), 3);
  assert.deepEqual(chrome, [
    "header-1", "footer-1",
    "header-2", "footer-2",
    "header-3", "footer-3"
  ]);
});

test("repeats table heads and traces AutoTable continuation and finalY", () => {
  const doc = new MockPdf();
  const engine = createReportLayoutEngine(doc, {
    autoTable: makeAutoTable({ rowsPerPage: 2 })
  });
  const original = {
    head: [["Kode"]],
    body: [["A"], ["B"], ["C"], ["D"]]
  };
  const snapshot = structuredClone(original);
  const result = engine.placeAutoTable({
    id: "continued-table",
    head: original.head,
    body: original.body,
    columnWidths: [150]
  });

  assert.deepEqual(original, snapshot);
  assert.equal(result.continued, true);
  assert.equal(result.pageEnd, 3);
  assert.equal(result.yEnd, doc.lastAutoTable.finalY);
  assert.equal(doc.lastAutoTable.finalY, 23 + 9);
  assert.equal(result.fragments.length, 3);
  assertNoTraceOverflow(engine);
});

test("rejects AutoTable output that crosses the content bottom", () => {
  const doc = new MockPdf();
  const engine = createReportLayoutEngine(doc, {
    autoTable: (target, options) => {
      target.lastAutoTable = { finalY: engine.contentBottom + 1 };
      options.willDrawPage?.({
        pageNumber: target.currentPage,
        cursor: { y: options.startY },
        doc: target
      });
    }
  });

  assert.throws(() => engine.placeAutoTable({
    id: "overflowing-table",
    body: [["row"]]
  }), /di luar area konten/);
});

test("keeps measured table rows inside the content bounds", () => {
  const doc = new MockPdf();
  const metric = measureAutoTable(doc, {
    head: [["Pertanyaan"]],
    body: [["Jawaban panjang ".repeat(10)]],
    columnWidths: [120],
    styles: { fontSize: 10, cellPadding: 2 }
  });

  assert.ok(metric.headHeight > 0);
  assert.ok(metric.bodyRowHeights[0] > 0);
  assert.equal(
    metric.totalHeight,
    metric.headHeight + metric.bodyRowHeights[0]
  );
});

test("uses measured row groups and rejects groups that cannot be kept together", () => {
  const doc = new MockPdf();
  const optionsSeen = [];
  const engine = createReportLayoutEngine(doc, {
    autoTable: (target, options) => {
      optionsSeen.push(options);
      target.lastAutoTable = { finalY: options.startY + 25 };
    }
  });
  const traces = engine.placeAutoTableGroups({
    id: "matrix",
    head: [["Pernyataan", "Skala"]],
    columnWidths: [100, 50],
    groups: [
      { rows: [["P1", "Ya"], ["P2", "Tidak"]] }
    ]
  });

  assert.equal(traces.length, 1);
  assert.equal(traces[0].parentId, "matrix");
  assert.equal(optionsSeen[0].pageBreak, "avoid");
  assert.equal(optionsSeen[0].showHead, "everyPage");
  assert.throws(() => engine.placeAutoTableGroups({
    id: "bad-matrix",
    groups: [{ rows: [["P1", "Ya"]] }]
  }), /minimal dua baris/);
});

test("layout trace reports actual page positions and rejects bottom overflow", () => {
  const doc = new MockPdf();
  const engine = createReportLayoutEngine(doc, {
    margins: { top: 12, bottom: 18 },
    blockSpacing: 0
  });
  engine.placeBlock({
    id: "measured",
    type: "paragraph",
    height: 31,
    draw: ({ doc: target, x, y }) => target.line(x, y, x + 5, y + 1)
  });

  const [record] = engine.getTrace();
  assert.deepEqual(
    {
      page: record.page,
      yStart: record.yStart,
      yEnd: record.yEnd,
      measuredHeight: record.measuredHeight,
      moved: record.moved,
      continued: record.continued
    },
    {
      page: 1,
      yStart: 12,
      yEnd: 43,
      measuredHeight: 31,
      moved: false,
      continued: false
    }
  );
  assertNoTraceOverflow(engine);
  assert.throws(() => engine.placeBlock({
    id: "too-tall",
    height: engine.contentHeight + 1,
    draw: () => {}
  }), /lebih tinggi dari area konten/);
});

test("does not mutate table input or return mutable trace internals", () => {
  const doc = new MockPdf();
  const engine = createReportLayoutEngine(doc, {
    autoTable: makeAutoTable()
  });
  const table = {
    id: "immutable-table",
    head: [[{ content: "Header", styles: { cellPadding: 2 } }]],
    body: [[{ content: "Value", styles: { cellPadding: 3 } }]],
    options: { styles: { fontSize: 10 } }
  };
  const snapshot = structuredClone(table);
  engine.placeAutoTable(table);

  const trace = engine.getTrace();
  trace[0].fragments[0].yEnd = -1;
  assert.deepEqual(table, snapshot);
  assert.notEqual(engine.getTrace()[0].fragments[0].yEnd, -1);
});

test("refuses empty output and disallows placement after finalization", () => {
  const doc = new MockPdf();
  const engine = createReportLayoutEngine(doc);
  assert.throws(() => engine.finalize(), /Tidak ada konten/);
  assert.throws(() => engine.placeBlock({
    id: "late",
    height: 1,
    draw: () => {}
  }), /sudah difinalisasi/);
});
