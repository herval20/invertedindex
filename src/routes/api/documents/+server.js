import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';

// Funktion: wandelt Text in bereinigte Wörter um (Tokenisierung)
function tokenize(text) {
    return text
        .toLowerCase()              // alles klein schreiben
        .replace(/[^\w\s]/g, '')    // Sonderzeichen entfernen
        .split(/\s+/)               // Wörter trennen
        .filter(word => word.length > 2); // sehr kurze Wörter ignorieren
}


// POST → neues Dokument speichern und Index erstellen
export async function POST({ request }) {

    const { title, text } = await request.json();

    // prüfen ob Daten vorhanden sind
    if (!title || !text) {
        return json({ error: "Titel/Text fehlt" }, { status: 400 });
    }

    // Dokument in Datenbank speichern
    const [result] = await db.execute(
        "INSERT INTO documents (title, text) VALUES (?, ?)",
        [title, text]
    );



    // Datenbank gibt Ergebnis zurück -> insertId ist die ID des neuen Dokuments
    const docId = result.insertId;

    // Text zerlegt
    const words = tokenize(text);

    // Wort-Häufigkeit zählen
    const wordCount = {};
    for (const word of words) {
        wordCount[word] = (wordCount[word] || 0) + 1;
    }

    // Wörter in den Inverted Index speichern
    for (const word in wordCount) {
        await db.execute(
            "INSERT INTO inverted_index (word, doc_id, count) VALUES (?, ?, ?)",
            [word, docId, wordCount[word]]
        );
    }

    return json({ message: "Dokument gespeichert und indexiert!" });
}


// GET → Dokumente anzeigen oder Suche durchführen
export async function GET({ url }) {

    const query = url.searchParams.get('q');

    // wenn keine Suche → alle Dokumente anzeigen
    if (!query) {
        const [docs] = await db.execute(
            "SELECT * FROM documents ORDER BY id DESC"
        );
        return json(docs);
    }

    // Suchbegriffe vorbereiten
    const words = tokenize(query);
    const placeholders = words.map(() => '?').join(',');

    // Suche im Inverted Index
    const [results] = await db.execute(
        `SELECT documents.id, documents.title,
        SUM(inverted_index.count) as score
        FROM inverted_index
        JOIN documents ON documents.id = inverted_index.doc_id
        WHERE inverted_index.word IN (${placeholders})
        GROUP BY documents.id
        ORDER BY score DESC`,
        words
    );

    return json(results);
}