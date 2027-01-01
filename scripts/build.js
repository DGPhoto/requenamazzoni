// Genera el web a dist/ a partir de les pàgines HTML i de la carpeta contingut/.
// Un fitxer mal escrit no atura mai la publicació: s'avisa i es continua.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const CONTINGUT = path.join(ROOT, 'contingut');
const NO_PUBLICAR = ['requena-advocats-equip.html'];
const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];

const avis = msg => console.warn('AVÍS: ' + msg);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sense = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const slug = s => sense(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const compara = (a, b) => a.localeCompare(b, 'ca', { numeric: true });

// Accepta UTF-8 i també els fitxers antics del Bloc de notes de Windows
function llegeix(fitxer) {
    const buf = fs.readFileSync(fitxer);
    let text;
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); }
    catch { text = new TextDecoder('windows-1252').decode(buf); }
    return text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').normalize('NFC');
}

function enLinia(text) {
    return esc(text)
        .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(?=\S)([^*]+?)(?<=\S)\*/g, '<em>$1</em>')
        .replace(/https?:\/\/[^\s<*]*[^\s<*.,;:!?)]/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
}

// Cada línia és un paràgraf; "## " subtítol, "- " llista, "1. " llista numerada
function cos(linies) {
    const html = [];
    let llista = null;
    const tanca = () => { if (llista) html.push(`</${llista}>`); llista = null; };
    for (const linia of linies.map(l => l.trim()).filter(Boolean)) {
        const m = linia.match(/^(?:([-•])|(\d+)\.)\s+(.+)/);
        if (m) {
            const tipus = m[1] ? 'ul' : 'ol';
            if (llista !== tipus || m[2] === '1') {
                tanca();
                html.push(tipus === 'ol' && m[2] !== '1' ? `<ol start="${m[2]}">` : `<${tipus}>`);
                llista = tipus;
            }
            html.push(`<li>${enLinia(m[3])}</li>`);
            continue;
        }
        tanca();
        const h = linia.match(/^#+\s+(.+)/);
        html.push(h ? `<h2>${enLinia(h[1])}</h2>` : `<p>${enLinia(linia)}</p>`);
    }
    tanca();
    return html.join('\n');
}

async function persones(grup) {
    const base = path.join(CONTINGUT, grup);
    const carpetes = fs.readdirSync(base, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort(compara);
    const llista = [];
    for (const carpeta of carpetes) {
        const dir = path.join(base, carpeta);
        const fitxers = fs.readdirSync(dir).sort(compara);
        const txt = fitxers.find(f => /\.(txt|md)$/i.test(f));
        if (!txt) { avis(`${grup}/${carpeta}: falta text.txt, no es publica`); continue; }

        const camps = {};
        const resta = [];
        for (const linia of llegeix(path.join(dir, txt)).split('\n')) {
            const m = linia.match(/^\s*(nom|c[àa]rrec|portada)\s*:\s*(.*)$/i);
            if (m && !resta.length) camps[sense(m[1])] = m[2].trim();
            else if (linia.trim()) resta.push(linia.trim());
        }
        const p = {
            nom: camps.nom || carpeta.replace(/^\d+[-_. ]*/, '').replace(/-/g, ' '),
            carrec: camps.carrec || '',
            portada: /^s/.test(sense(camps.portada || '')),
            text: resta.map(enLinia).join('<br>')
        };
        const foto = fitxers.find(f => /\.(jpe?g|png|webp|heic|heif|avif|gif|tiff?)$/i.test(f));
        if (foto) {
            const sortida = `images/${grup}/${slug(carpeta)}.jpg`;
            try {
                fs.mkdirSync(path.join(DIST, 'images', grup), { recursive: true });
                await sharp(path.join(dir, foto)).rotate().resize(400, 400, { fit: 'cover', position: 'attention' })
                    .flatten({ background: '#fff' }).jpeg({ quality: 85 }).toFile(path.join(DIST, sortida));
                p.foto = sortida;
            } catch (e) { avis(`${grup}/${carpeta}/${foto}: no es pot llegir la foto (${e.message.split('\n')[0]})`); }
        }
        llista.push(p);
    }
    return llista;
}

const targeta = p => `                <div class="team-member">
                    ${p.foto
        ? `<div class="member-photo"><img src="${p.foto}" alt="${esc(p.nom)}"></div>`
        : '<div class="member-photo member-photo-empty" aria-hidden="true"><i class="fas fa-user"></i></div>'}
                    <h3>${esc(p.nom)}</h3>
                    <p class="member-role">${esc(p.carrec)}</p>
                    <p class="member-description">${p.text}</p>
                </div>`;

function noticies() {
    const base = path.join(CONTINGUT, 'blog');
    const vistes = new Set();
    const llista = [];
    for (const fitxer of fs.readdirSync(base).sort(compara)) {
        if (/^(readme|llegeix)/i.test(fitxer)) continue;
        const m = fitxer.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[-_ ]*(.*)\.(txt|md)$/i);
        const data = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
        if (!m || data.getUTCMonth() !== +m[2] - 1) {
            avis(`blog/${fitxer}: el nom ha de ser AAAA-MM-DD-titol.txt, no es publica`);
            continue;
        }
        const linies = llegeix(path.join(base, fitxer)).split('\n');
        const i = linies.findIndex(l => l.trim());
        if (i < 0) { avis(`blog/${fitxer}: és buit, no es publica`); continue; }
        const titol = linies[i].trim().replace(/^(#+\s+|t[íi]tol\s*:\s*)/i, '').replace(/\*\*/g, '');
        const html = cos(linies.slice(i + 1));

        let url = `blog-${slug(m[4]) || slug(titol) || 'noticia'}`;
        if (vistes.has(url)) url += '-' + data.toISOString().slice(0, 10);
        vistes.add(url);

        const mes = MESOS[data.getUTCMonth()];
        const pla = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        llista.push({
            titol, html, data, url: url + '.html',
            dataText: `${data.getUTCDate()} ${/^[ao]/.test(mes) ? 'd’' : 'de '}${mes} de ${data.getUTCFullYear()}`,
            resum: pla.length > 200 ? pla.slice(0, 200).replace(/\s\S*$/, '') + '…' : pla
        });
    }
    return llista.sort((a, b) => b.data - a.data);
}

const resumBlog = n => `            <article class="post-item">
                <span class="post-date">${n.dataText}</span>
                <h2><a href="${n.url}">${esc(n.titol)}</a></h2>
                <p>${n.resum}</p>
            </article>`;

function omple(html, marca, contingut) {
    const m = `<!-- ${marca} -->`;
    if (!html.includes(m)) throw new Error(`Falta la marca ${m} a la plantilla`);
    return html.replace(m, () => contingut);
}

async function main() {
    fs.rmSync(DIST, { recursive: true, force: true });
    fs.mkdirSync(DIST);
    for (const d of ['css', 'js', 'images']) fs.cpSync(path.join(ROOT, d), path.join(DIST, d), { recursive: true });

    const pagines = {};
    for (const f of fs.readdirSync(ROOT)) {
        if (f.endsWith('.html') && !NO_PUBLICAR.includes(f)) pagines[f] = fs.readFileSync(path.join(ROOT, f), 'utf8');
    }

    const equip = await persones('equip');
    const collaboradors = await persones('collaboradors');
    const blog = noticies();

    pagines['equip.html'] = omple(pagines['equip.html'], 'EQUIP', equip.map(targeta).join('\n'));
    pagines['equip.html'] = omple(pagines['equip.html'], 'COLLABORADORS', collaboradors.map(targeta).join('\n'));
    pagines['index.html'] = omple(pagines['index.html'], 'EQUIP', equip.filter(p => p.portada).map(targeta).join('\n'));

    const plantilla = pagines['blog.html'];
    for (const n of blog) {
        pagines[n.url] = omple(plantilla, 'BLOG', `            <p class="post-date">${n.dataText}</p>\n${n.html}\n            <p><a href="blog.html">&larr; Tornar al blog</a></p>`)
            .replace(/<title>.*?<\/title>/, () => `<title>${esc(n.titol)} - Requena &amp; Mazzoni Advocats</title>`)
            .replace('<h1>Blog</h1>', () => `<h1>${esc(n.titol)}</h1>`);
    }
    pagines['blog.html'] = omple(plantilla, 'BLOG', blog.map(resumBlog).join('\n'));

    for (const [f, html] of Object.entries(pagines)) fs.writeFileSync(path.join(DIST, f), html);
    console.log(`Fet: ${equip.length} persones a l'equip, ${collaboradors.length} col·laboradors, ${blog.length} notícies.`);
}

main().catch(e => { console.error(e); process.exit(1); });
