import { loadPairs } from "./nights";
import { loadCsv, createTable } from "./table";

export async function renderSolution(el: HTMLElement): Promise<void> {
    console.log("renderSolution");
    const [pairs, [header, ...rows]] = await Promise.all([loadPairs(el.dataset.src), loadCsv(el.dataset.matchboxes!)]);
    const { table, tbody } = createTable([header[1], header[2]]);
    pairs.forEach(k => {
        const [l, r] = k.split("|");
        const tr = tbody.insertRow();
        tr.insertCell().textContent = l;
        tr.insertCell().textContent = r;
    })
    el.replaceChildren(table);
}