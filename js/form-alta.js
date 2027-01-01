// Enviament dels formularis d'alta de la pòlissa a /api/form
document.querySelectorAll('.alta-form').forEach(form => {
    const estat = form.querySelector('.form-status');
    const boto = form.querySelector('button[type="submit"]');
    const nif = form.elements.nif;

    function nifValid(v) {
        v = v.toUpperCase().replace(/[\s-]/g, '');
        if (!/^[XYZ\d]\d{7}[A-Z]$/.test(v)) return false;
        const num = Number(v.slice(0, 8).replace(/^[XYZ]/, c => 'XYZ'.indexOf(c)));
        return 'TRWAGMYFPDXBNJZSQVHLCKE'[num % 23] === v[8];
    }

    function mostra(tipus, text) {
        estat.className = 'form-status ' + tipus;
        estat.textContent = text;
    }

    nif.addEventListener('input', () => {
        nif.setCustomValidity(!nif.value || nifValid(nif.value) ? '' : 'El NIF o NIE no és correcte');
    });

    form.addEventListener('submit', async e => {
        const jaInvalid = e.defaultPrevented; // validació general de scripts.js
        e.preventDefault();
        if (jaInvalid || boto.disabled) return;

        const dades = Object.fromEntries(new FormData(form));
        dades.privacitat = form.elements.privacitat.checked;
        dades.comercial = form.elements.comercial.checked;

        boto.disabled = true;
        mostra('', 'Enviant...');
        try {
            const r = await fetch(form.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dades)
            });
            if (r.status === 400) {
                mostra('ko', 'Hi ha dades incorrectes. Revisa els camps i torna-ho a provar.');
            } else if (!r.ok) {
                throw new Error(r.status);
            } else {
                form.reset();
                mostra('ok', "Sol·licitud enviada. Ens posarem en contacte amb tu per completar l'alta.");
            }
        } catch {
            mostra('ko', "No s'ha pogut enviar la sol·licitud. Truca'ns al 93 355 49 33 o escriu a info@requenaadvocats.com.");
        }
        boto.disabled = false;
    });
});
