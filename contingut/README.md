# Com actualitzar el web

Tot es fa des d'aquesta pàgina, amb el navegador. Cada vegada que deses un canvi (botó verd **Commit changes**), el web s'actualitza sol en 1 o 2 minuts.

| Què vols fer? | On? |
|---|---|
| Publicar una notícia | **[➕ Nova notícia](https://github.com/DGPhoto/requenamazzoni/new/main/contingut/blog?filename=2027-01-31-titol-curt.txt&value=Escriu%20aqu%C3%AD%20el%20t%C3%ADtol%20de%20la%20not%C3%ADcia%0A%0AEscriu%20aqu%C3%AD%20el%20primer%20par%C3%A0graf.%0A%0AEscriu%20aqu%C3%AD%20el%20segon%20par%C3%A0graf.%0A%0ANom%20i%20cognoms%0ARequena%20%26%20Mazzoni%20Advocats%0A)** |
| Corregir o esborrar una notícia | [Carpeta blog](https://github.com/DGPhoto/requenamazzoni/tree/main/contingut/blog) |
| Afegir una persona a l'equip | **[➕ Nova persona](https://github.com/DGPhoto/requenamazzoni/new/main/contingut/equip?filename=06-nom-cognom/text.txt&value=Nom%3A%20Nom%20i%20Cognoms%0AC%C3%A0rrec%3A%20Especialitat%20o%20c%C3%A0rrec%0APortada%3A%20no%0A%0ADescripci%C3%B3%20breu%20de%20la%20persona.%0A)** |
| Afegir un col·laborador | **[➕ Nou col·laborador](https://github.com/DGPhoto/requenamazzoni/new/main/contingut/collaboradors?filename=07-nom-cognom/text.txt&value=Nom%3A%20Nom%20i%20Cognoms%0AC%C3%A0rrec%3A%20Especialitat%20o%20c%C3%A0rrec%0A%0ADescripci%C3%B3%20breu%20de%20la%20persona.%0A)** |
| Canviar el text o la foto d'algú | [Carpeta equip](https://github.com/DGPhoto/requenamazzoni/tree/main/contingut/equip) o [carpeta collaboradors](https://github.com/DGPhoto/requenamazzoni/tree/main/contingut/collaboradors) |

## Publicar una notícia

1. Obre **[➕ Nova notícia](https://github.com/DGPhoto/requenamazzoni/new/main/contingut/blog?filename=2027-01-31-titol-curt.txt&value=Escriu%20aqu%C3%AD%20el%20t%C3%ADtol%20de%20la%20not%C3%ADcia%0A%0AEscriu%20aqu%C3%AD%20el%20primer%20par%C3%A0graf.%0A%0AEscriu%20aqu%C3%AD%20el%20segon%20par%C3%A0graf.%0A%0ANom%20i%20cognoms%0ARequena%20%26%20Mazzoni%20Advocats%0A)**.
2. A dalt, canvia el nom del fitxer: **data + títol curt**, per exemple `2027-01-31-sentencia-guanyada.txt`. La data va sempre així: any-mes-dia.
3. Escriu el text. La **primera línia és el títol**, la resta és la notícia. Cada línia és un paràgraf. Pots enganxar-lo des del Word.
4. Prem **Commit changes** i torna a prémer **Commit changes**.

La llista del blog es crea sola, amb les notícies més noves a dalt.

Si vols (no cal):

- `**paraula**` surt en **negreta**
- una línia que comença amb `## ` és un subtítol
- una línia que comença amb `- ` és un punt d'una llista

## Equip i col·laboradors

Cada persona té una carpeta amb dues coses: `text.txt` i una foto. El número del davant (`01`, `02`...) decideix l'ordre al web.

El fitxer `text.txt` és així:

```
Nom: Carlos López Graell
Càrrec: Especialitzat en Dret Penal i Administratiu
Portada: sí

Aquí va la descripció.
```

`Portada: sí` vol dir que la persona també surt a la pàgina d'inici.

**Canviar el text:** obre la carpeta de la persona, obre `text.txt`, prem el llapis ✏️, canvia el text i prem **Commit changes**.

**Posar una foto:** obre la carpeta de la persona, prem **Add file → Upload files**, arrossega-hi la foto i prem **Commit changes**. Ha de ser JPG o PNG i de menys de 25 MB. Es retalla i s'encongeix sola. Si no hi ha foto, surt un cercle amb una silueta.

**Canviar una foto:** primer esborra l'antiga (obre-la, menú **⋯**, **Delete file**) i després puja la nova.

**Afegir una persona:** obre l'enllaç de la taula de dalt, canvia `nom-cognom` al nom del fitxer, omple el text i desa. Després entra a la carpeta nova i puja-hi la foto.

**Treure una persona:** obre la seva carpeta, menú **⋯** de dalt a la dreta, **Delete directory**.

## Si alguna cosa no surt

- Espera 2 minuts i recarrega la pàgina amb **Ctrl + F5**.
- Una notícia no surt? Mira que el nom del fitxer comenci amb la data (`2027-01-31-...`) i acabi en `.txt`. Els fitxers de Word (`.docx`) no funcionen: copia'n el text.
- No pots espatllar res per sempre: GitHub guarda totes les versions anteriors.

⚠️ **Tot el que hi ha aquí és públic**, i queda a l'historial encara que després s'esborri. No hi pugis esborranys, documents de clients ni dades confidencials.
