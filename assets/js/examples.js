function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined) item.textContent = text;
  return item;
}

export function mountExamples(root) {
  root.replaceChildren(
    node("p", "examples-eyebrow", "Contoh Survei"),
    node("h2", "examples-title", "Mulai dari contoh yang dekat dengan kebutuhan Anda"),
    node("p", "examples-intro", "Lihat contoh lengkap, lalu gunakan sebagai inspirasi saat menyusun survei.")
  );

  const examples = [
    {
      title: "Kepuasan pelanggan Mitra Auto",
      category: "Bisnis",
      description: "Contoh survei layanan bengkel, pengalaman pelanggan, dan evaluasi layanan.",
      href: "/masters/bisnis/survei-app-master-mitra-auto.html"
    },
    {
      title: "Contoh survei akademik",
      category: "Akademik",
      description: "Contoh alur survei akademik yang dapat dijadikan referensi untuk penelitian.",
      href: "/masters/akademik/survei-app-master-contoh.html"
    }
  ];

  const list = node("div", "examples-list");
  examples.forEach(example => {
    const card = node("article", "examples-card");
    card.append(
      node("span", "examples-category", example.category),
      node("h3", "", example.title),
      node("p", "", example.description)
    );
    const actions = node("div", "examples-actions");
    const view = node("a", "dashboard-button secondary", "Lihat contoh");
    view.href = example.href;
    view.target = "_blank";
    view.rel = "noopener noreferrer";
    const create = node("a", "dashboard-button", "Buat survei baru");
    create.href = "#/buat";
    actions.append(view, create);
    card.appendChild(actions);
    list.appendChild(card);
  });
  root.appendChild(list);
  return { destroy() { root.replaceChildren(); } };
}
