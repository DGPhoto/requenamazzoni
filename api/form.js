// Recepció dels formularis d'alta de la pòlissa (Vercel Function).
// Variables d'entorn necessàries a Vercel:
//   RESEND_API_KEY  clau de Resend
//   FORM_FROM       remitent, p. ex. "Web Requena & Mazzoni <web@requenaadvocats.com>"
//   FORM_TO         destinatari, p. ex. info@requenaadvocats.com
// Les dades no es desen ni s'escriuen als logs: només s'envien per correu.

const COLLECTIUS = {
    mossos: "Mossos d'Esquadra",
    policies: 'Policies Locals'
};

// [camp, etiqueta, longitud màxima, validació]
const CAMPS = [
    ['nom', 'Nom i cognoms', 120],
    ['nif', 'NIF / NIE', 12, nifValid],
    ['adreca', 'Adreça', 200],
    ['localitat', 'Localitat', 100],
    ['cp', 'Codi postal', 5, v => /^\d{5}$/.test(v)],
    ['telefon', 'Telèfon', 20, v => /^\+?[\d\s\-()]{9,}$/.test(v)],
    ['email', 'Correu electrònic', 150, v => /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(v)],
    ['localitat_treball', 'Localitat on treballa', 100]
];

function nifValid(v) {
    const nif = v.toUpperCase().replace(/[\s-]/g, '');
    if (!/^[XYZ\d]\d{7}[A-Z]$/.test(nif)) return false;
    const num = Number(nif.slice(0, 8).replace(/^[XYZ]/, c => 'XYZ'.indexOf(c)));
    return 'TRWAGMYFPDXBNJZSQVHLCKE'[num % 23] === nif[8];
}

module.exports = async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'method' });
    }
    // Exigir JSON impedeix l'enviament directe des de formularis d'altres webs
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
        return res.status(415).json({ error: 'type' });
    }

    let body;
    try { body = req.body; } catch { body = null; }
    if (!body || typeof body !== 'object') return res.status(400).json({ error: 'body' });

    // Camp trampa: les persones no el veuen, els robots l'omplen
    if (body.web) return res.status(200).json({ ok: true });

    const collectiu = Object.hasOwn(COLLECTIUS, body.collectiu) ? COLLECTIUS[body.collectiu] : null;
    const invalids = collectiu ? [] : ['collectiu'];
    const dades = {};
    for (const [camp, , max, valida] of CAMPS) {
        const v = typeof body[camp] === 'string' ? body[camp].replace(/\s+/g, ' ').trim() : '';
        if (!v || v.length > max || (valida && !valida(v))) invalids.push(camp);
        dades[camp] = v;
    }
    if (body.privacitat !== true) invalids.push('privacitat');
    if (invalids.length) return res.status(400).json({ error: 'validation', camps: invalids });

    const { RESEND_API_KEY, FORM_FROM, FORM_TO } = process.env;
    if (!RESEND_API_KEY || !FORM_FROM || !FORM_TO) {
        console.error('Formulari: falten variables d\'entorn');
        return res.status(503).json({ error: 'config' });
    }

    const text = [
        `Nova sol·licitud d'alta de la pòlissa - ${collectiu}`,
        'Modalitat: fins a 2.500€/mes, 79,90€ anuals',
        '',
        ...CAMPS.map(([camp, etiqueta]) => `${etiqueta}: ${dades[camp]}`),
        '',
        'Política de privacitat: acceptada',
        `Comunicacions comercials: ${body.comercial === true ? 'SÍ' : 'NO'}`,
        `Data: ${new Date().toLocaleString('ca-ES', { timeZone: 'Europe/Madrid' })}`
    ].join('\n');

    try {
        const r = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                from: FORM_FROM,
                to: [FORM_TO],
                reply_to: dades.email,
                subject: `Alta pòlissa ${collectiu}: ${dades.nom}`,
                text
            }),
            signal: AbortSignal.timeout(8000)
        });
        if (!r.ok) {
            console.error('Formulari: error de Resend', r.status);
            return res.status(502).json({ error: 'send' });
        }
    } catch (e) {
        console.error('Formulari: error de connexió', e.name);
        return res.status(502).json({ error: 'send' });
    }
    return res.status(200).json({ ok: true });
};
