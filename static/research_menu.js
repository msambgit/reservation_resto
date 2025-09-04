document.addEventListener("DOMContentLoaded", () => {
const input = document.getElementById('search-input');
if (!input){
    console.warn("Champ de recherche introuvable : #search-input");
    return;
}
const tbody = document.getElementById('results-body');
const fullTable = document.getElementById('full-table');
const filteredTable = document.getElementById('filtered-table');
const resultCount = document.getElementById('result-count');
let timer;

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }[char]));
}

function renderTable(data) {
  resultCount.textContent = `Résultats trouvés : ${data.length}`;

  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#666;">Aucun résultat trouvé</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(men => `
    <tr>
      <td>${escapeHTML(men.id)}</td>
      <td>${escapeHTML(men.nom)}</td>
      <td>${escapeHTML(men.description)}</td>
      <td>${escapeHTML(men.prix)}</td>
      <td>${men.image
        ? `<img src="${escapeHTML(men.image)}" alt="Image" style="width:60px;height:auto;">`
        :`<span style="color:#888;">Aucune image</span>`}
      </td>
      <td>${escapeHTML(men.categorie)}</td>
      <td>
        <a href="/edit/${escapeHTML(men.id)}" class="button">Modifier</a>
        <a href="/delete/${escapeHTML(men.id)}" class="button danger"
           onclick="return confirm('Vous voulez vraiment supprimer ?')">Supprimer</a>
      </td>
    </tr>
  `).join('');
}

input.addEventListener('input', () => {
  clearTimeout(timer);

  timer = setTimeout(() => {
    const f = input.value.trim();

    console.log("Recherche déclenchée :", f);

    if (!f) {
    fetch(`/admin/search_menus?ajax=1`)
        .then(resp => resp.json())
        .then(data => {
          // Mode initial : recharge toutes les données
          filteredTable.style.display = "none";
          fullTable.style.display = "table";
          resultCount.textContent = "";
          renderTable(data);
          console.log("Données reçues :", data);
        })
        .catch(err =>{
            console.error("Erreur de chargement :", err);
        });
      return;
    }

    fetch(`/admin/search_menus?ajax=1&f=${encodeURIComponent(f)}`)
      .then(resp => resp.json());
      .then(data => {
        fullTable.style.display = "none";
        filteredTable.style.display = "table";
        renderTable(data);
        console.log("Données reçues :", data);

      })
      .catch(err => {
        console.error("Erreur de recherche :", err);
      });
  }, 300);
});
});
