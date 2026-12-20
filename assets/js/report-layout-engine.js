import { REPORT_LAYOUT_DEFAULTS } from "./report-design-system.js";

const EPSILON = 0.001;

function assertFinitePositive(value, label) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new TypeError(`${label} harus berupa angka positif.`);
  }
}

function getPageDimensions(doc) {
  const pageSize = doc?.internal?.pageSize;
  const width = pageSize?.getWidth?.();
  const height = pageSize?.getHeight?.();
  assertFinitePositive(width, "Lebar halaman");
  assertFinitePositive(height, "Tinggi halaman");
  return { width, height };
}

function getActivePage(doc) {
  const pageInfo = doc?.internal?.getCurrentPageInfo?.();
  if (Number.isInteger(pageInfo?.pageNumber) && pageInfo.pageNumber > 0) {
    return pageInfo.pageNumber;
  }
  const pageCount = doc?.getNumberOfPages?.();
  return Number.isInteger(pageCount) && pageCount > 0 ? pageCount : 1;
}

function normalizeLines(value) {
  if (Array.isArray(value)) {
    return value.map(line => String(line));
  }
  return value == null || value === "" ? [] : [String(value)];
}

function withFont(doc, fontOptions, callback) {
  const oldFont = doc.getFont();
  const oldFontSize = doc.getFontSize();
  const oldLineHeightFactor = doc.getLineHeightFactor();
  const fontFamily = fontOptions.fontFamily || oldFont.fontName;
  const fontStyle = fontOptions.fontStyle || oldFont.fontStyle;
  const fontSize = fontOptions.fontSize || oldFontSize;

  doc.setFont(fontFamily, fontStyle);
  doc.setFontSize(fontSize);
  if (Number.isFinite(fontOptions.lineHeightFactor)) {
    doc.setLineHeightFactor(fontOptions.lineHeightFactor);
  }

  try {
    return callback({
      font: doc.getFont(),
      fontSize,
      lineHeightFactor: doc.getLineHeightFactor(),
      lineHeightMm: doc.getLineHeight() / doc.internal.scaleFactor,
      firstLineHeightMm: fontSize / doc.internal.scaleFactor
    });
  } finally {
    doc.setFont(oldFont.fontName, oldFont.fontStyle);
    doc.setFontSize(oldFontSize);
    doc.setLineHeightFactor(oldLineHeightFactor);
  }
}

export function measureText(doc, text, options = {}) {
  const width = Number(options.width);
  assertFinitePositive(width, "Lebar teks");
  const value = text == null ? "" : String(text);

  return withFont(doc, options, font => {
    const lines = value === ""
      ? []
      : normalizeLines(doc.splitTextToSize(value, width));
    const dimensions = lines.length
      ? doc.getTextDimensions(lines, {
        fontSize: font.fontSize,
        font: font.font,
        scaleFactor: doc.internal.scaleFactor
      })
      : { w: 0, h: 0 };

    return {
      lines,
      width: dimensions.w,
      height: dimensions.h,
      lineHeight: font.lineHeightMm,
      firstLineHeight: font.firstLineHeightMm,
      fontSize: font.fontSize,
      lineHeightFactor: font.lineHeightFactor
    };
  });
}

function getCellContent(cell) {
  if (cell && typeof cell === "object" && !Array.isArray(cell) &&
      Object.prototype.hasOwnProperty.call(cell, "content")) {
    return cell.content;
  }
  return cell;
}

function getRowCells(row, columns) {
  if (Array.isArray(row)) {
    return row;
  }
  if (row && typeof row === "object") {
    if (Array.isArray(columns) && columns.length) {
      return columns.map(column => {
        const key = column && typeof column === "object"
          ? column.dataKey
          : column;
        return row[key];
      });
    }
    return Object.values(row);
  }
  return [row];
}

function getCellPadding(value, fallback) {
  if (Number.isFinite(value)) {
    return { top: value, right: value, bottom: value, left: value };
  }
  if (value && typeof value === "object") {
    return {
      top: Number.isFinite(value.top) ? value.top : fallback,
      right: Number.isFinite(value.right) ? value.right : fallback,
      bottom: Number.isFinite(value.bottom) ? value.bottom : fallback,
      left: Number.isFinite(value.left) ? value.left : fallback
    };
  }
  return { top: fallback, right: fallback, bottom: fallback, left: fallback };
}

function getColumnWidths(options, columnCount, availableWidth) {
  const explicit = options.columnWidths;
  const styles = options.columnStyles || {};
  return Array.from({ length: columnCount }, (_, index) => {
    const style = styles[index] || styles[String(index)] || {};
    const configured = Array.isArray(explicit) ? explicit[index] : undefined;
    const styled = typeof style.cellWidth === "number"
      ? style.cellWidth
      : undefined;
    const width = configured || styled || availableWidth / columnCount;
    assertFinitePositive(width, `Lebar kolom ${index + 1}`);
    return width;
  });
}

function measureTableRow(doc, row, options, widths, section) {
  const cells = getRowCells(row, options.columns);
  const baseStyle = options.styles || {};
  const sectionStyle = section === "head"
    ? options.headStyles || {}
    : options.bodyStyles || {};
  const fallbackPadding = 5;

  return Math.max(0, ...cells.map((cell, index) => {
    const columnStyle = (options.columnStyles || {})[index] ||
      (options.columnStyles || {})[String(index)] || {};
    const style = { ...baseStyle, ...sectionStyle, ...columnStyle };
    const padding = getCellPadding(style.cellPadding, fallbackPadding);
    const innerWidth = Math.max(1, widths[index] - padding.left - padding.right);
    const content = getCellContent(cell);
    const measured = measureText(
      doc,
      content == null ? "" : String(content),
      {
        width: innerWidth,
        fontFamily: typeof style.font === "string" ? style.font : undefined,
        fontStyle: style.fontStyle,
        fontSize: Number.isFinite(style.fontSize) ? style.fontSize : 10
      }
    );
    return measured.height + padding.top + padding.bottom;
  }));
}

export function measureAutoTable(doc, options = {}, layout = {}) {
  const head = Array.isArray(options.head) ? options.head : [];
  const body = Array.isArray(options.body) ? options.body : [];
  const rows = [...head, ...body];
  if (rows.length === 0) {
    return {
      totalHeight: 0,
      headHeight: 0,
      bodyRowHeights: [],
      minimumHeight: 0,
      columnWidths: []
    };
  }

  const margins = layout.margins || REPORT_LAYOUT_DEFAULTS.margin;
  const { width: pageWidth } = getPageDimensions(doc);
  const availableWidth = pageWidth - margins.left - margins.right;
  const firstRowCells = getRowCells(rows[0], options.columns);
  const columnCount = Math.max(
    firstRowCells.length,
    Array.isArray(options.columns) ? options.columns.length : 0
  );
  if (columnCount === 0) {
    throw new TypeError("Tabel harus memiliki setidaknya satu kolom.");
  }

  const columnWidths = getColumnWidths(options, columnCount, availableWidth);
  const headHeights = head.map(row =>
    measureTableRow(doc, row, options, columnWidths, "head")
  );
  const bodyRowHeights = body.map(row =>
    measureTableRow(doc, row, options, columnWidths, "body")
  );
  const headHeight = headHeights.reduce((total, height) => total + height, 0);
  const minimumRows = Math.min(
    bodyRowHeights.length,
    Number.isInteger(layout.minimumRows) && layout.minimumRows > 0
      ? layout.minimumRows
      : 2
  );
  const minimumHeight = headHeight +
    bodyRowHeights.slice(0, minimumRows)
      .reduce((total, height) => total + height, 0);

  return {
    totalHeight: headHeight +
      bodyRowHeights.reduce((total, height) => total + height, 0),
    headHeight,
    bodyRowHeights,
    minimumHeight,
    columnWidths
  };
}

function cloneTableValue(value, seen = new WeakMap()) {
  if (Array.isArray(value)) {
    if (seen.has(value)) {
      return seen.get(value);
    }
    const clone = [];
    seen.set(value, clone);
    value.forEach(item => clone.push(cloneTableValue(item, seen)));
    return clone;
  }
  if (!value || typeof value !== "object") {
    return value;
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    return value;
  }
  if (seen.has(value)) {
    return seen.get(value);
  }
  const clone = Object.create(prototype);
  seen.set(value, clone);
  Object.keys(value).forEach(key => {
    clone[key] = cloneTableValue(value[key], seen);
  });
  return clone;
}

function validateMargins(margins, pageWidth, pageHeight) {
  const result = {
    left: Number(margins.left),
    right: Number(margins.right),
    top: Number(margins.top),
    bottom: Number(margins.bottom)
  };
  Object.entries(result).forEach(([name, value]) => {
    if (!Number.isFinite(value) || value < 0) {
      throw new TypeError(`Margin ${name} harus berupa angka non-negatif.`);
    }
  });
  if (result.left + result.right >= pageWidth ||
      result.top + result.bottom >= pageHeight) {
    throw new RangeError("Margin menyisakan area konten yang tidak valid.");
  }
  return result;
}

export function createReportLayoutEngine(doc, options = {}) {
  if (!doc || typeof doc.addPage !== "function" ||
      typeof doc.getNumberOfPages !== "function") {
    throw new TypeError("Dokumen jsPDF yang valid diperlukan.");
  }
  const page = getPageDimensions(doc);
  const margins = validateMargins(
    { ...REPORT_LAYOUT_DEFAULTS.margin, ...(options.margins || {}) },
    page.width,
    page.height
  );
  const contentLeft = margins.left;
  const contentRight = page.width - margins.right;
  const contentTop = margins.top;
  const contentBottom = page.height - margins.bottom;
  const contentHeight = contentBottom - contentTop;
  const blockSpacing = options.blockSpacing === undefined
    ? 6
    : Number(options.blockSpacing);
  if (!Number.isFinite(blockSpacing) || blockSpacing < 0) {
    throw new TypeError("Jarak antarblok harus berupa angka non-negatif.");
  }
  const initialPageCount = doc.getNumberOfPages();
  const firstManagedPage = Math.max(1, initialPageCount);
  let activePage = getActivePage(doc);
  let cursorY = contentTop;
  let finalized = false;
  let autoTable = options.autoTable;
  const occupiedPages = new Set();
  const trace = [];

  function assertOpen() {
    if (finalized) {
      throw new Error("Layout sudah difinalisasi dan tidak dapat diubah.");
    }
  }

  function updateActivePage() {
    activePage = getActivePage(doc);
    return activePage;
  }

  function startPageIfNeeded() {
    updateActivePage();
    const pageHasContent = occupiedPages.has(activePage);
    if (!pageHasContent && cursorY <= contentTop + EPSILON) {
      return activePage;
    }
    doc.addPage();
    updateActivePage();
    cursorY = contentTop;
    return activePage;
  }

  function ensureSpace(height) {
    assertOpen();
    assertFinitePositive(height, "Tinggi blok");
    if (height > contentHeight + EPSILON) {
      throw new RangeError(
        "Blok lebih tinggi dari area konten; gunakan pemecahan blok."
      );
    }
    const available = contentBottom - cursorY;
    if (height <= available + EPSILON) {
      return false;
    }
    startPageIfNeeded();
    if (height > contentHeight + EPSILON) {
      throw new RangeError("Blok minimum tidak muat pada satu halaman.");
    }
    return true;
  }

  function addTrace(record) {
    const result = {
      id: record.id,
      type: record.type,
      page: record.pageStart,
      pageStart: record.pageStart,
      pageEnd: record.pageEnd,
      yStart: record.yStart,
      yEnd: record.yEnd,
      measuredHeight: record.measuredHeight,
      actualHeight: record.actualHeight,
      moved: record.moved,
      continued: record.continued,
      fragments: record.fragments.map(fragment => ({ ...fragment }))
    };
    if (record.parentId) {
      result.parentId = record.parentId;
    }
    trace.push(result);
    return result;
  }

  function placeBlock(block) {
    assertOpen();
    if (!block || typeof block !== "object") {
      throw new TypeError("Blok yang valid diperlukan.");
    }
    const height = Number(block.height);
    if (!Number.isFinite(height) || height < 0) {
      throw new TypeError("Tinggi blok harus berupa angka non-negatif.");
    }
    const measuredHeight = Number.isFinite(block.measuredHeight)
      ? Number(block.measuredHeight)
      : height;
    if (measuredHeight < 0) {
      throw new TypeError("Tinggi terukur blok tidak boleh negatif.");
    }
    if (height <= EPSILON) {
      return null;
    }
    const id = block.id;
    if (id == null || String(id).trim() === "") {
      throw new TypeError("Blok harus memiliki id.");
    }

    const startingPage = updateActivePage();
    const startingY = cursorY;
    const startPage = startingPage;
    const fragments = [];

    if (height <= contentHeight + EPSILON) {
      if (typeof block.draw !== "function") {
        throw new TypeError("Blok harus menyediakan fungsi draw.");
      }
      ensureSpace(height);
      const currentPage = updateActivePage();
      const yStart = cursorY;
      const context = {
        doc,
        page: currentPage,
        x: contentLeft,
        y: yStart,
        width: contentRight - contentLeft,
        contentTop,
        contentBottom,
        height
      };
      occupiedPages.add(currentPage);
      block.draw(context);
      cursorY = yStart + height + blockSpacing;
      fragments.push({
        page: currentPage,
        yStart,
        yEnd: yStart + height,
        height
      });
      return addTrace({
        id: String(id),
        type: block.type || "block",
        pageStart: currentPage,
        pageEnd: currentPage,
        yStart,
        yEnd: yStart + height,
        measuredHeight: height,
        actualHeight: height,
        moved: currentPage > startPage ||
          (currentPage === startPage && yStart > startingY + EPSILON),
        continued: false,
        fragments
      });
    }

    if (typeof block.split !== "function") {
      throw new RangeError(
        "Blok lebih tinggi dari area konten dan tidak menyediakan splitter."
      );
    }
    let remainingHeight = Number.isFinite(block.flowHeight)
      ? Number(block.flowHeight)
      : height;
    if (remainingHeight <= 0) {
      throw new TypeError("Tinggi aliran blok harus berupa angka positif.");
    }
    let pendingFragment = null;
    let splitGuard = 0;

    while (remainingHeight > EPSILON) {
      splitGuard += 1;
      if (splitGuard > 10000) {
        throw new Error("Pemecahan blok tidak menghasilkan kemajuan.");
      }
      let available = contentBottom - cursorY;
      const minimumHeight = Number(block.minimumFragmentHeight) || EPSILON;
      if (available < minimumHeight - EPSILON) {
        startPageIfNeeded();
        available = contentBottom - cursorY;
      }

      const fragment = pendingFragment || block.split(available, {
        doc,
        page: updateActivePage(),
        cursorY,
        contentTop,
        contentBottom,
        remainingHeight
      });
      if (!fragment || !Number.isFinite(fragment.height) ||
          fragment.height <= EPSILON) {
        const pageBefore = updateActivePage();
        const yBefore = cursorY;
        startPageIfNeeded();
        if (pageBefore === updateActivePage() &&
            Math.abs(yBefore - cursorY) <= EPSILON) {
          throw new RangeError(
            "Splitter tidak dapat menghasilkan fragmen minimum pada halaman."
          );
        }
        continue;
      }
      if (fragment.height > available + EPSILON) {
        if (fragment.height > contentHeight + EPSILON) {
          throw new RangeError("Fragmen lebih tinggi dari area konten.");
        }
        pendingFragment = fragment;
        const pageBefore = updateActivePage();
        const yBefore = cursorY;
        startPageIfNeeded();
        if (pageBefore === updateActivePage() &&
            Math.abs(yBefore - cursorY) <= EPSILON) {
          throw new RangeError("Fragmen tidak muat pada halaman baru.");
        }
        continue;
      }
      if (typeof fragment.draw !== "function") {
        throw new TypeError("Setiap fragmen harus menyediakan fungsi draw.");
      }
      pendingFragment = null;

      const currentPage = updateActivePage();
      const yStart = cursorY;
      occupiedPages.add(currentPage);
      fragment.draw({
        doc,
        page: currentPage,
        x: contentLeft,
        y: yStart,
        width: contentRight - contentLeft,
        contentTop,
        contentBottom,
        height: fragment.height
      });
      const yEnd = yStart + fragment.height;
      fragments.push({
        page: currentPage,
        yStart,
        yEnd,
        height: fragment.height
      });
      cursorY = yEnd + blockSpacing;
      remainingHeight = Number.isFinite(fragment.remainingHeight)
        ? fragment.remainingHeight
        : Math.max(0, remainingHeight - fragment.height);
      if (fragment.complete) {
        remainingHeight = 0;
      }
    }

    const first = fragments[0];
    const last = fragments[fragments.length - 1];
    return addTrace({
      id: String(id),
      type: block.type || "block",
      pageStart: first.page,
      pageEnd: last.page,
      yStart: first.yStart,
      yEnd: last.yEnd,
      measuredHeight,
      actualHeight: fragments.reduce((total, fragment) =>
        total + fragment.height, 0),
      moved: first.page > startPage ||
        (first.page === startPage && first.yStart > startingY + EPSILON),
      continued: fragments.length > 1 || first.page !== last.page,
      fragments
    });
  }

  function placeText(textBlock) {
    assertOpen();
    if (!textBlock || textBlock.id == null) {
      throw new TypeError("Blok teks harus memiliki id.");
    }
    const textOptions = {
      ...textBlock,
      width: Number(textBlock.width) || contentRight - contentLeft
    };
    const measured = measureText(doc, textBlock.text, textOptions);
    if (measured.lines.length === 0) {
      return null;
    }
    const initialFont = doc.getFont();
    const fontFamily = textBlock.fontFamily || initialFont.fontName;
    const fontStyle = textBlock.fontStyle || initialFont.fontStyle;
    const drawLines = (lines, context) => {
      withFont(doc, {
        fontFamily,
        fontStyle,
        fontSize: measured.fontSize,
        lineHeightFactor: measured.lineHeightFactor
      }, font => {
        doc.text(
          lines,
          textBlock.x === undefined ? context.x : textBlock.x,
          context.y + font.firstLineHeightMm,
          { ...(textBlock.textOptions || {}) }
        );
      });
    };

    if (measured.height <= contentHeight + EPSILON) {
      return placeBlock({
        id: textBlock.id,
        type: textBlock.type || "text",
        height: measured.height,
        draw: context => drawLines(measured.lines, context)
      });
    }

    let lineIndex = 0;
    const lineFlowHeight = measured.lines.length * measured.lineHeight;
    return placeBlock({
      id: textBlock.id,
      type: textBlock.type || "text",
      height: measured.height,
      measuredHeight: measured.height,
      flowHeight: lineFlowHeight,
      minimumFragmentHeight: measured.firstLineHeight,
      split: available => {
        if (available + EPSILON < measured.firstLineHeight) {
          return null;
        }
        const count = Math.min(
          measured.lines.length - lineIndex,
          1 + Math.floor(
            (available - measured.firstLineHeight + EPSILON) /
              measured.lineHeight
          )
        );
        if (count < 1) {
          return null;
        }
        const lines = measured.lines.slice(lineIndex, lineIndex + count);
        lineIndex += count;
        const fragmentHeight = measured.firstLineHeight +
          Math.max(0, count - 1) * measured.lineHeight;
        return {
          height: fragmentHeight,
          complete: lineIndex >= measured.lines.length,
          remainingHeight: lineIndex >= measured.lines.length
            ? 0
            : (measured.lines.length - lineIndex) * measured.lineHeight,
          draw: context => drawLines(lines, context)
        };
      }
    });
  }

  function drawTableChunk({
    id,
    parentId,
    rows,
    options: tableOptions,
    columnWidths,
    grouped
  }) {
    const optionsCopy = cloneTableValue(tableOptions || {});
    const body = cloneTableValue(rows);
    const heads = cloneTableValue(
      Array.isArray(optionsCopy.head) ? optionsCopy.head : []
    );
    const metric = measureAutoTable(
      doc,
      { ...optionsCopy, head: heads, body, columnWidths },
      { margins, minimumRows: 2 }
    );
    if (metric.totalHeight <= EPSILON) {
      return null;
    }
    if (metric.bodyRowHeights.some(rowHeight =>
      rowHeight > contentHeight + EPSILON
    )) {
      throw new RangeError("Baris tabel lebih tinggi dari area konten.");
    }

    const requiredHeight = metric.totalHeight <= contentHeight
      ? metric.totalHeight
      : metric.minimumHeight;
    if (requiredHeight > contentHeight + EPSILON) {
      throw new RangeError("Baris minimum tabel tidak muat pada halaman.");
    }
    const initialPage = updateActivePage();
    const initialY = cursorY;
    ensureSpace(Math.max(requiredHeight, EPSILON));

    const startY = cursorY;
    const startPage = updateActivePage();
    const pagePositions = new Map();
    const userWillDrawPage = optionsCopy.willDrawPage;
    const userDidDrawPage = optionsCopy.didDrawPage;
    const optionMargins = optionsCopy.margin || {};
    const autoTableFn = optionsCopy.autoTable || autoTable;
    delete optionsCopy.autoTable;
    delete optionsCopy.columnWidths;

    if (typeof autoTableFn !== "function") {
      throw new TypeError(
        "Fungsi AutoTable harus diberikan ke layout engine atau blok tabel."
      );
    }

    const onWillDrawPage = data => {
      const pageNumber = Number.isInteger(data?.pageNumber)
        ? data.pageNumber
        : getActivePage(doc);
      const cursor = data?.cursor;
      const position = pagePositions.get(pageNumber) || {
        yStart: Number.isFinite(cursor?.y)
          ? cursor.y
          : pageNumber === startPage ? startY : contentTop,
        yEnd: Number.isFinite(cursor?.y) ? cursor.y : contentTop
      };
      if (Number.isFinite(cursor?.y)) {
        position.yStart = cursor.y;
      }
      pagePositions.set(pageNumber, position);
      occupiedPages.add(pageNumber);
      return typeof userWillDrawPage === "function"
        ? userWillDrawPage(data)
        : undefined;
    };
    const onDidDrawPage = data => {
      const pageNumber = Number.isInteger(data?.pageNumber)
        ? data.pageNumber
        : getActivePage(doc);
      const cursor = data?.cursor;
      const position = pagePositions.get(pageNumber) || {
        yStart: pageNumber === startPage ? startY : contentTop,
        yEnd: contentTop
      };
      if (Number.isFinite(cursor?.y)) {
        position.yEnd = cursor.y;
      }
      pagePositions.set(pageNumber, position);
      occupiedPages.add(pageNumber);
      return typeof userDidDrawPage === "function"
        ? userDidDrawPage(data)
        : undefined;
    };
    const userMargin = { ...optionMargins };
    const mergedOptions = {
      ...optionsCopy,
      head: heads,
      body,
      startY,
      margin: {
        ...userMargin,
        left: margins.left,
        right: margins.right,
        top: contentTop,
        bottom: page.height - contentBottom
      },
      showHead: "everyPage",
      rowPageBreak: "avoid",
      pageBreak: grouped && metric.totalHeight <= contentHeight
        ? "avoid"
        : "auto",
      willDrawPage: onWillDrawPage,
      didDrawPage: onDidDrawPage
    };

    occupiedPages.add(startPage);
    autoTableFn(doc, mergedOptions);
    const tableResult = doc.lastAutoTable;
    if (!tableResult || !Number.isFinite(tableResult.finalY)) {
      throw new Error("AutoTable tidak mengembalikan doc.lastAutoTable.finalY.");
    }

    const endPage = updateActivePage();
    const finalY = Number(tableResult.finalY);
    if (finalY < contentTop - EPSILON ||
        finalY > contentBottom + EPSILON) {
      throw new RangeError(
        `AutoTable finalY (${finalY}) berada di luar area konten.`
      );
    }
    const tablePages = Array.from(pagePositions.entries())
      .sort((first, second) => first[0] - second[0]);
    if (tablePages.length === 0) {
      pagePositions.set(startPage, { yStart: startY, yEnd: finalY });
    }
    const pageFragments = Array.from(pagePositions.entries())
      .sort((first, second) => first[0] - second[0])
      .map(([pageNumber, position]) => {
        const fragmentStart = Number.isFinite(position.yStart)
          ? position.yStart
          : pageNumber === startPage ? startY : contentTop;
        const fragmentEnd = pageNumber === endPage
          ? finalY
          : Number.isFinite(position.yEnd)
            ? position.yEnd
            : contentBottom;
        return {
          page: pageNumber,
          yStart: fragmentStart,
          yEnd: fragmentEnd,
          height: Math.max(0, fragmentEnd - fragmentStart)
        };
      });
    const actualHeight = pageFragments.reduce((total, fragment) =>
      total + fragment.height, 0);

    cursorY = finalY + blockSpacing;
    return addTrace({
      id,
      parentId,
      type: grouped ? "table-group" : "table",
      pageStart: startPage,
      pageEnd: endPage,
      yStart: startY,
      yEnd: finalY,
      measuredHeight: metric.totalHeight,
      actualHeight,
      moved: startPage > initialPage ||
        (startPage === initialPage && startY > initialY + EPSILON),
      continued: startPage !== endPage || pageFragments.length > 1,
      fragments: pageFragments
    });
  }

  function placeAutoTable(tableBlock) {
    assertOpen();
    if (!tableBlock || tableBlock.id == null ||
        String(tableBlock.id).trim() === "") {
      throw new TypeError("Blok tabel harus memiliki id.");
    }
    const body = Array.isArray(tableBlock.body) ? tableBlock.body : [];
    if (body.length === 0) {
      return null;
    }
    return drawTableChunk({
      id: String(tableBlock.id),
      rows: body,
      options: {
        ...(tableBlock.options || {}),
        head: tableBlock.head === undefined
          ? tableBlock.options?.head
          : tableBlock.head
      },
      columnWidths: tableBlock.columnWidths,
      grouped: false
    });
  }

  function placeAutoTableGroups(tableBlock) {
    assertOpen();
    if (!tableBlock || tableBlock.id == null ||
        String(tableBlock.id).trim() === "") {
      throw new TypeError("Kelompok tabel harus memiliki id.");
    }
    if (!Array.isArray(tableBlock.groups)) {
      throw new TypeError("Kelompok tabel harus berupa array.");
    }
    return tableBlock.groups.map((group, index) => {
      const rows = Array.isArray(group) ? group : group?.rows;
      if (!Array.isArray(rows) || rows.length < 2) {
        throw new RangeError(
          "Setiap kelompok tabel harus berisi minimal dua baris."
        );
      }
      return drawTableChunk({
        id: `${tableBlock.id}-group-${index + 1}`,
        parentId: String(tableBlock.id),
        rows,
        options: {
          ...(tableBlock.options || {}),
          head: tableBlock.head === undefined
            ? tableBlock.options?.head
            : tableBlock.head
        },
        columnWidths: tableBlock.columnWidths,
        grouped: true
      });
    }).filter(Boolean);
  }

  function finalize() {
    if (finalized) {
      return getTrace();
    }
    finalized = true;
    const pageCount = doc.getNumberOfPages();
    if (occupiedPages.size === 0) {
      throw new Error("Tidak ada konten; menolak dokumen kosong.");
    }
    const managedPages = [];
    for (let pageNumber = firstManagedPage;
      pageNumber <= pageCount;
      pageNumber += 1) {
      if (!occupiedPages.has(pageNumber)) {
        throw new Error(
          `Halaman ${pageNumber} tidak berisi blok; menolak halaman kosong.`
        );
      }
      managedPages.push(pageNumber);
    }
    if (managedPages.length === 0) {
      throw new Error("Tidak ada konten; menolak dokumen kosong.");
    }

    const previousPage = getActivePage(doc);
    try {
      for (const pageNumber of managedPages) {
        doc.setPage(pageNumber);
        const chromeContext = {
          doc,
          page: pageNumber,
          pageCount,
          pageWidth: page.width,
          pageHeight: page.height,
          margins,
          contentLeft,
          contentRight,
          contentTop,
          contentBottom
        };
        const beforeHeaderPages = doc.getNumberOfPages();
        if (typeof options.drawHeader === "function") {
          options.drawHeader(chromeContext);
        }
        if (doc.getNumberOfPages() !== beforeHeaderPages) {
          throw new Error("Header tidak boleh menambahkan halaman.");
        }
        const beforeFooterPages = doc.getNumberOfPages();
        if (typeof options.drawFooter === "function") {
          options.drawFooter(chromeContext);
        }
        if (doc.getNumberOfPages() !== beforeFooterPages) {
          throw new Error("Footer tidak boleh menambahkan halaman.");
        }
      }
    } finally {
      doc.setPage(previousPage);
    }
    return getTrace();
  }

  function getTrace() {
    return trace.map(record => ({
      ...record,
      fragments: record.fragments.map(fragment => ({ ...fragment }))
    }));
  }

  return {
    pageWidth: page.width,
    pageHeight: page.height,
    margins: { ...margins },
    contentLeft,
    contentRight,
    contentTop,
    contentBottom,
    contentWidth: contentRight - contentLeft,
    contentHeight,
    blockSpacing,
    get cursorY() {
      return cursorY;
    },
    get pageNumber() {
      return updateActivePage();
    },
    ensureSpace,
    placeBlock,
    placeText,
    placeAutoTable,
    placeAutoTableGroups,
    finalize,
    getTrace
  };
}
