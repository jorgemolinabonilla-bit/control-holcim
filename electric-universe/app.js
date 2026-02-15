// --- Data Management ---
let visitors = JSON.parse(localStorage.getItem('secure_access_visitors')) || [];

function saveToStorage() {
    localStorage.setItem('secure_access_visitors', JSON.stringify(visitors));
}

// --- DOM Elements ---
const visitorForm = document.getElementById('visitor-form');
const recentList = document.getElementById('recent-list');
const activeVisitorsTable = document.getElementById('active-visitors-table');
const reportsBody = document.getElementById('reports-body');
const idInput = document.getElementById('idNumber');
const idAutocomplete = document.getElementById('id-autocomplete');

// --- Form Handling ---

visitorForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const newEntry = {
        id: crypto.randomUUID(),
        visitorType: document.getElementById('visitorType').value,
        idNumber: document.getElementById('idNumber').value,
        fullName: document.getElementById('fullName').value,
        company: document.getElementById('company').value,
        personToVisit: document.getElementById('personToVisit').value,
        reason: document.getElementById('reason').value,
        vehiclePlate: document.getElementById('vehiclePlate').value || 'N/A',
        internalId: document.getElementById('internalId').value,
        safetyInduction: document.getElementById('safetyInduction').checked,
        entryTime: new Date().toISOString(),
        exitTime: null
    };

    visitors.unshift(newEntry);
    saveToStorage();
    showToast("Ingreso registrado exitosamente");
    visitorForm.reset();
    renderRecent();
    renderDashboard();
    lucide.createIcons();
});

// --- Autocomplete ---

idInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    if (query.length < 3) {
        idAutocomplete.classList.add('hidden');
        return;
    }

    const matches = visitors
        .filter(v => v.idNumber.includes(query))
        .reduce((acc, curr) => { // Keep only unique IDs, most recent first
            if (!acc.find(item => item.idNumber === curr.idNumber)) acc.push(curr);
            return acc;
        }, [])
        .slice(0, 5);

    if (matches.length > 0) {
        idAutocomplete.innerHTML = matches.map(m => `
            <div class="p-3 hover:bg-slate-700 cursor-pointer border-b border-slate-700 last:border-0" 
                 onclick="fillFromHistory('${m.idNumber}')">
                <div class="font-bold text-white">${m.fullName}</div>
                <div class="text-xs text-slate-400">${m.idNumber} | ${m.company}</div>
            </div>
        `).join('');
        idAutocomplete.classList.remove('hidden');
    } else {
        idAutocomplete.classList.add('hidden');
    }
});

function fillFromHistory(idNum) {
    const match = visitors.find(v => v.idNumber === idNum);
    if (match) {
        document.getElementById('idNumber').value = match.idNumber;
        document.getElementById('fullName').value = match.fullName;
        document.getElementById('company').value = match.company;
    }
    idAutocomplete.classList.add('hidden');
}

// Close autocomplete when clicking outside
document.addEventListener('click', (e) => {
    if (!idInput.contains(e.target) && !idAutocomplete.contains(e.target)) {
        idAutocomplete.classList.add('hidden');
    }
});

// --- Exit Logic ---

function markExit(visitorId) {
    const visitor = visitors.find(v => v.id === visitorId);
    if (visitor) {
        visitor.exitTime = new Date().toISOString();
        saveToStorage();
        showToast(`Salida registrada para: ${visitor.fullName}`);
        renderDashboard();
        renderRecent();
    }
}

// --- Rendering Functions ---

function renderRecent() {
    const top5 = visitors.slice(0, 5);
    recentList.innerHTML = top5.map(v => `
        <div class="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div>
                <div class="font-medium text-sm">${v.fullName}</div>
                <div class="text-xs text-slate-500">${new Date(v.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} | ${v.company}</div>
            </div>
            <div class="text-xs ${v.exitTime ? 'text-slate-500' : 'text-emerald-400 font-bold'}">
                ${v.exitTime ? 'Salió' : 'En Planta'}
            </div>
        </div>
    `).join('');
    if (top5.length === 0) recentList.innerHTML = '<p class="text-slate-500 text-sm text-center">No hay registros hoy</p>';
}

function renderDashboard() {
    const active = visitors.filter(v => v.exitTime === null);

    // Stats
    document.getElementById('stat-active').innerText = active.length;

    const eightHoursAgo = new Date();
    eightHoursAgo.setHours(eightHoursAgo.getHours() - 8);

    const overdue = active.filter(v => new Date(v.entryTime) < eightHoursAgo);
    document.getElementById('stat-alert').innerText = overdue.length;

    // Table
    document.getElementById('no-active-msg').classList.toggle('hidden', active.length > 0);

    activeVisitorsTable.innerHTML = active.map(v => {
        const isOverdue = new Date(v.entryTime) < eightHoursAgo;
        return `
            <tr class="${isOverdue ? 'bg-red-900/10' : ''} hover:bg-slate-800/30 transition-colors">
                <td class="p-4 font-mono text-blue-400 font-bold">${v.internalId}</td>
                <td class="p-4">
                    <div class="font-bold border-l-2 ${isOverdue ? 'border-red-500' : 'border-blue-500'} pl-3">
                        ${v.fullName}
                        ${isOverdue ? '<span class="ml-2 inline-block px-1.5 py-0.5 rounded text-[10px] bg-red-600 text-white animate-pulse">ALERTA > 8H</span>' : ''}
                    </div>
                    <div class="text-xs text-slate-400 pl-3">${v.company} (${v.visitorType})</div>
                </td>
                <td class="p-4 text-sm">
                    ${new Date(v.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    <div class="text-[10px] text-slate-500">${new Date(v.entryTime).toLocaleDateString()}</div>
                </td>
                <td class="p-4 text-sm text-slate-400">${v.reason}</td>
                <td class="p-4">
                    <button onclick="markExit('${v.id}')" class="bg-slate-700 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1">
                        <i data-lucide="log-out" size="14"></i> Salida
                    </button>
                </td>
            </tr>
        `;
    }).join('');
    lucide.createIcons();
}

function renderReports() {
    applyFilters(); // Initial render with defaults
}

function applyFilters() {
    const from = document.getElementById('filter-from').value;
    const to = document.getElementById('filter-to').value;
    const search = document.getElementById('filter-search').value.toLowerCase();

    let filtered = visitors;

    if (from) filtered = filtered.filter(v => new Date(v.entryTime) >= new Date(from));
    if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59);
        filtered = filtered.filter(v => new Date(v.entryTime) <= toDate);
    }
    if (search) {
        filtered = filtered.filter(v =>
            v.fullName.toLowerCase().includes(search) ||
            v.company.toLowerCase().includes(search) ||
            v.idNumber.includes(search)
        );
    }

    reportsBody.innerHTML = filtered.map(v => `
        <tr class="hover:bg-slate-800/30 transition-colors">
            <td class="p-4 text-sm">${new Date(v.entryTime).toLocaleDateString()}</td>
            <td class="p-4">
                <div class="font-bold text-sm">${v.fullName}</div>
                <div class="text-[10px] text-slate-500">${v.idNumber}</div>
            </td>
            <td class="p-4 text-sm text-slate-400">${v.company}</td>
            <td class="p-4">
                <span class="px-2 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700">${v.visitorType}</span>
            </td>
            <td class="p-4 font-mono text-xs">${v.internalId}</td>
            <td class="p-4 text-xs">${new Date(v.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
            <td class="p-4 text-xs">
                ${v.exitTime ? new Date(v.exitTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '<span class="text-emerald-500 font-bold">ACTIVO</span>'}
            </td>
        </tr>
    `).join('');
}

// --- Export Functions ---

function exportToExcel() {
    const data = visitors.map(v => ({
        "Fecha": new Date(v.entryTime).toLocaleDateString(),
        "Tipo": v.visitorType,
        "Nombre completo": v.fullName,
        "Cédula": v.idNumber,
        "Empresa": v.company,
        "Motivo": v.reason,
        "Persona visitada": v.personToVisit,
        "Placa Vehículo": v.vehiclePlate,
        "Gafete": v.internalId,
        "Inducción": v.safetyInduction ? "Sí" : "No",
        "Hora Entrada": new Date(v.entryTime).toLocaleTimeString(),
        "Hora Salida": v.exitTime ? new Date(v.exitTime).toLocaleTimeString() : "En Planta"
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Reporte_Accesos");
    XLSX.writeFile(wb, `Reporte_Seguridad_${new Date().toISOString().split('T')[0]}.xlsx`);
}

function exportToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('l', 'mm', 'a4');

    doc.setFontSize(18);
    doc.text("Reporte de Control de Acceso", 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generado el: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = visitors.map(v => [
        new Date(v.entryTime).toLocaleDateString(),
        v.fullName,
        v.company,
        v.visitorType,
        v.internalId,
        new Date(v.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        v.exitTime ? new Date(v.exitTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Activo"
    ]);

    doc.autoTable({
        startY: 35,
        head: [['Fecha', 'Nombre', 'Empresa', 'Tipo', 'Gafete', 'Entrada', 'Salida']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59] },
        styles: { fontSize: 9 }
    });

    doc.save(`Reporte_Seguridad_${new Date().toISOString().split('T')[0]}.pdf`);
}

// --- UI Helpers ---

function showToast(message) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-message');
    msgEl.innerText = message;

    toast.classList.remove('opacity-0', 'translate-y-10');
    toast.classList.add('opacity-100', 'translate-y-0');

    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-10');
        toast.classList.remove('opacity-100', 'translate-y-0');
    }, 3000);
}

// Initial Run
renderRecent();
renderDashboard();
