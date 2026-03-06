import { db } from '$lib/server/db';
import { error } from '@sveltejs/kit';

// Dokument aus der Datenbank holen

export async function load({ params }) {
    const id = params.id;
    const [rows] = await db.execute("SELECT * FROM documents WHERE id = ?", [id]);

    if (!rows.length) throw error(404, "Dokument nicht gefunden");

    return { document: rows[0] };
}