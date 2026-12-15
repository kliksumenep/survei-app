/* Buat Kuesioner: editor satu layar. Isian hanya tersimpan di memori (belum ada database). */
(function () {
  "use strict";

  const types = ["Isian singkat", "Isian panjang", "Pilihan ganda", "Kotak centang", "Dropdown", "Skala 1–5"];
  const hasOptions = (t) => t === "Pilihan ganda" || t === "Kotak centang" || t === "Dropdown";
  const state = { title: "", preview: false, questions: [{ text: "", type: types[0], options: "" }] };
  let root;

  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const option = (v, selected) => '<option' + (v === selected ? " selected" : "") + '>' + esc(v) + '</option>';

  function editor() {
    return '<input class="ed-title" data-title placeholder="Judul survei" aria-label="Judul survei" value="' + esc(state.title) + '">' +
      state.questions.map((q, i) =>
        '<div class="lp-box" data-i="' + i + '">' +
        '<input class="ed-input" data-key="text" placeholder="Tulis pertanyaan ' + (i + 1) + '" aria-label="Pertanyaan ' + (i + 1) + '" value="' + esc(q.text) + '">' +
        '<div class="ed-row"><select class="ed-input" data-key="type" aria-label="Jenis jawaban">' + types.map((t) => option(t, q.type)).join("") + '</select>' +
        (state.questions.length > 1 ? '<button class="ed-remove" type="button" data-remove>Hapus</button>' : "") + '</div>' +
        (hasOptions(q.type) ? '<textarea class="ed-input" data-key="options" rows="3" placeholder="Satu pilihan per baris" aria-label="Pilihan jawaban">' + esc(q.options) + '</textarea>' : "") +
        '</div>').join("") +
      '<button class="ed-add" type="button" data-add><i class="bi bi-plus-circle" aria-hidden="true"></i> Tambah pertanyaan</button>' +
      '<button class="btn btn--primary btn--block" type="button" data-preview>Lihat Pratinjau</button>';
  }

  function answer(q, i) {
    const list = q.options.split("\n").map((o) => o.trim()).filter(Boolean);
    const choices = list.length ? list : ["Pilihan 1", "Pilihan 2"];
    const choice = (type, v) => '<label class="ed-choice"><input type="' + type + '" name="q' + i + '"> ' + esc(v) + '</label>';
    if (q.type === "Isian singkat") return '<input class="ed-input" placeholder="Jawaban">';
    if (q.type === "Isian panjang") return '<textarea class="ed-input" rows="3" placeholder="Jawaban"></textarea>';
    if (q.type === "Dropdown") return '<select class="ed-input"><option value="">Pilih jawaban</option>' + choices.map((c) => option(c)).join("") + '</select>';
    if (q.type === "Skala 1–5") return '<div class="ed-scale">' + [1, 2, 3, 4, 5].map((n) => choice("radio", n)).join("") + '</div>';
    return choices.map((c) => choice(q.type === "Kotak centang" ? "checkbox" : "radio", c)).join("");
  }

  function preview() {
    return '<p class="lp-eyebrow">Pratinjau responden</p><h2 class="ed-heading">' + esc(state.title || "Judul survei") + '</h2>' +
      state.questions.map((q, i) => '<div class="lp-box"><strong>' + (i + 1) + ". " + esc(q.text || "Pertanyaan belum diisi") + '</strong>' + answer(q, i) + '</div>').join("") +
      '<button class="btn btn--secondary btn--block" type="button" data-edit>Kembali menyunting</button>' +
      '<p class="lp-muted ed-note">Bagikan tautan segera hadir.</p>';
  }

  function draw() {
    root.innerHTML = '<div class="ed">' + (state.preview ? preview() : editor()) + '</div>';
  }

  function onInput(e) {
    const t = e.target;
    if (state.preview) return;
    if (t.hasAttribute("data-title")) state.title = t.value;
    const box = t.closest("[data-i]");
    if (box && t.dataset.key) {
      state.questions[box.dataset.i][t.dataset.key] = t.value;
      if (t.dataset.key === "type" && e.type === "change") draw();
    }
  }

  function onClick(e) {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-add")) state.questions.push({ text: "", type: types[0], options: "" });
    else if (b.hasAttribute("data-remove")) state.questions.splice(b.closest("[data-i]").dataset.i, 1);
    else if (b.hasAttribute("data-preview")) state.preview = true;
    else if (b.hasAttribute("data-edit")) state.preview = false;
    draw();
    if (b.hasAttribute("data-preview") || b.hasAttribute("data-edit")) window.scrollTo(0, 0);
  }

  window.SURVEI_CREATE = {
    mount(node) {
      root = node;
      root.addEventListener("input", onInput);
      root.addEventListener("change", onInput);
      root.addEventListener("click", onClick);
      draw();
    }
  };
})();
