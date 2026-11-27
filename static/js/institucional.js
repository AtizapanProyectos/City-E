/* Responsive presentation only. Existing API, forms and data remain in mapa.js. */
let institutionalPendingBounds = null;
let institutionalMunicipalBounds = null;
function moveInstitutionalMap(bounds, options = {}) {
    institutionalPendingBounds = {bounds, options};
    requestAnimationFrame(refreshInstitutionalMap);
}
function refreshInstitutionalMap() {
    if (typeof map === 'undefined' || !map || !map.getContainer().clientWidth || !map.getContainer().clientHeight || map.getContainer().closest('[hidden]')) return;
    map.stop();
    map.invalidateSize({animate:false, pan:false});
    if (institutionalMunicipalBounds) {
        map.setMinZoom(Math.max(3, map.getBoundsZoom(institutionalMunicipalBounds) - 1));
        map.setMaxBounds(institutionalMunicipalBounds.pad(.3));
    }
    if (institutionalPendingBounds) {
        const pending = institutionalPendingBounds;
        institutionalPendingBounds = null;
        map.fitBounds(pending.bounds, {...pending.options, animate:false});
    }
}
function refreshInstitutionalCharts() {
    Object.values(Chart.instances).forEach(chart => { if (chart.canvas?.getClientRects().length) chart.resize(); });
}
const mobileDashboard = (() => {
    const media = matchMedia('(max-width: 1200px)');
    let workspace, navigation;
    let active = 'mapa';
    const positions = [];
    const panels = {};

    function select(name, focus = false) {
        if (!media.matches || !workspace) return;
        document.body.toggleAttribute('data-has-section', document.getElementById('mapa-wrapper').classList.contains('modo-cuadrante'));
        if (typeof map !== 'undefined' && map) map.stop();
        active = name;
        for (const [id, panel] of Object.entries(panels)) panel.hidden = id !== name;
        navigation.querySelectorAll('button').forEach(button => {
            const selected = button.dataset.view === name;
            button.setAttribute('aria-selected', String(selected));
            button.tabIndex = selected ? 0 : -1;
            if (selected && focus) button.focus();
        });
        if (name === 'promovidos') cargarTablaPromovidos();
        requestAnimationFrame(() => {
            if (name === 'mapa') refreshInstitutionalMap();
            refreshInstitutionalCharts();
        });
    }

    function layout() {
        if (typeof map !== 'undefined' && map) map.stop();
        document.body.classList.toggle('mobile-dashboard', media.matches);
        workspace.hidden = navigation.hidden = !media.matches;
        if (media.matches) {
            positions.forEach(({ node, view }) => panels[view].appendChild(node));
            select(active);
        } else {
            positions.forEach(({ node, marker }) => marker.after(node));
            requestAnimationFrame(() => {
                refreshInstitutionalMap();
                refreshInstitutionalCharts();
            });
        }
    }

    function init() {
        workspace = document.createElement('main'); workspace.id = 'mobile-workspace';
        navigation = document.createElement('nav'); navigation.id = 'mobile-navigation';
        navigation.setAttribute('role', 'tablist'); navigation.setAttribute('aria-label', 'Herramientas electorales');
        for (const [id, title] of Object.entries({ mapa: 'Mapa', resultados: 'Resultados', promovidos: 'Promovidos', escucha: 'Escucha' })) {
            const panel = document.createElement('section');
            panel.id = `mobile-${id}`; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', `mobile-tab-${id}`);
            panels[id] = panel; workspace.appendChild(panel);
            const button = document.createElement('button');
            button.type = 'button'; button.id = `mobile-tab-${id}`; button.dataset.view = id;
            button.setAttribute('role', 'tab'); button.setAttribute('aria-controls', panel.id); button.setAttribute('aria-label', title);
            const navIcons = {"mapa":"<path d=\"m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z\"/><path d=\"M9 3v15m6-12v15\"/>","resultados":"<path d=\"M4 19h16M7 15V9m5 6V5m5 10v-4\"/>","promovidos":"<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-3a6 6 0 0 1 12 0v3m2-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 2 4v2\"/>","escucha":"<path d=\"M4 9v6m4-10v14m4-12v10m4-14v18m4-12v6\"/>"};
            button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + navIcons[id] + '</svg><span>' + title + '</span>';
            button.onclick = () => select(id);
            button.onkeydown = event => {
                const buttons = [...navigation.querySelectorAll('button')];
                let index = buttons.indexOf(button);
                if (event.key === 'ArrowRight') index = (index + 1) % buttons.length;
                else if (event.key === 'ArrowLeft') index = (index + buttons.length - 1) % buttons.length;
                else if (event.key === 'Home') index = 0;
                else if (event.key === 'End') index = buttons.length - 1;
                else return;
                event.preventDefault(); select(buttons[index].dataset.view, true);
            };
            navigation.appendChild(button);
        }
        const tools = document.createElement('div'); tools.className = 'mobile-result-tools';
        tools.innerHTML = '<button type="button" id="mobile-municipio">Ver municipio</button><button type="button" id="mobile-encuestas">Gestión de encuestas</button><button type="button" id="mobile-volver-mapa">Volver al mapa</button>';
        panels.resultados.appendChild(tools);
        tools.querySelector('#mobile-municipio').onclick = () => { document.getElementById('btn-restaurar-mapa').click(); select('resultados'); };
        tools.querySelector('#mobile-encuestas').onclick = () => abrirModalEncuestas();
        tools.querySelector('#mobile-volver-mapa').onclick = () => select('mapa');
        const escuchaUpload = document.createElement('button'); escuchaUpload.type = 'button'; escuchaUpload.className = 'mobile-upload btn-magenta';
        escuchaUpload.textContent = 'Cargar Escucha Social (3 Excel)';
        escuchaUpload.onclick = () => document.getElementById('file-escucha-global').click();
        panels.escucha.appendChild(escuchaUpload);
        for (const [id, view] of [
            ['mapa-wrapper', 'mapa'], ['panel-totales-municipio', 'resultados'],
            ['cuadrante-superior-derecho', 'resultados'], ['cuadrante-inferior-izquierdo', 'promovidos'], ['cuadrante-superior-izquierdo', 'escucha'],
        ]) {
            const node = document.getElementById(id), marker = document.createComment(id);
            node.before(marker); positions.push({ node, marker, view });
        }
        const appbar = document.createElement('header'); appbar.className = 'mobile-appbar';
        appbar.innerHTML = '<img class="mobile-brand-mark" src="/static/gota.png" alt="Logo Elías Rescala"><div><strong>Elías Rescala</strong><span>Inteligencia territorial</span></div><a href="/logout/" class="mobile-logout">Salir</a>';
        workspace.prepend(appbar);
        const padronUpload = document.createElement('button'); padronUpload.type = 'button'; padronUpload.className = 'mobile-upload btn-magenta';
        padronUpload.textContent = 'Cargar padrón global (Excel)';
        padronUpload.onclick = () => document.getElementById('file-promovidos-global').click();
        panels.promovidos.prepend(padronUpload);
        const legend = document.getElementById('leyenda-mapa');
        const legendBody = document.createElement('div'); legendBody.id = 'legend-body';
        while (legend.firstChild) legendBody.appendChild(legend.firstChild);
        const legendToggle = document.createElement('button'); legendToggle.type = 'button'; legendToggle.id = 'legend-toggle';
        legendToggle.setAttribute('aria-controls', 'legend-body'); legendToggle.textContent = 'Intensidad de voto';
        legendToggle.onclick = () => { legendBody.hidden = !legendBody.hidden; legendToggle.setAttribute('aria-expanded', String(!legendBody.hidden)); };
        legend.append(legendToggle, legendBody);
        function adaptLegend() { legendBody.hidden = media.matches; legendToggle.setAttribute('aria-expanded', String(!media.matches)); }
        media.addEventListener('change', adaptLegend); adaptLegend();
        document.body.append(workspace, navigation);
        media.addEventListener('change', layout);
        layout();
        window.addEventListener('resize', () => requestAnimationFrame(() => { refreshInstitutionalMap(); refreshInstitutionalCharts(); }));
    }
    document.addEventListener('DOMContentLoaded', init);
    return { select, isMobile: () => media.matches };
})();

// Keyboard access stays within an open dialog; Escape uses the existing close action.
document.addEventListener('keydown', event => {
    const modal = document.querySelector('.modal-overlay.active');
    if (!modal) return;
    if (event.key === 'Escape') { event.preventDefault(); modal.querySelector('.close-modal')?.click(); }
    if (event.key !== 'Tab') return;
    const controls = [...modal.querySelectorAll('button, input, select, textarea, [tabindex="0"]')]
        .filter(node => !node.disabled && node.getClientRects().length);
    if (!controls.length) return;
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
});
