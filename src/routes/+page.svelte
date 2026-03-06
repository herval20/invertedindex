<script>
    // Svelte Lifecycle + Navigation
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';

    // Eingabefelder für neues Kapitel
    let title = '';
    let text = '';

    // Suchbegriff und Dokumentliste
    let searchQuery = '';
    let documents = [];

    // Lädt alle Dokumente vom Backend
    async function loadDocuments() {
        const res = await fetch('/api/documents');
        documents = await res.json();
    }

    // Speichert ein neues Kapitel im Backend
    async function save() {

        // einfache Validierung
        if (!title || !text) return alert("Titel/Text fehlt!");

        await fetch('/api/documents', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },

            // sendet Titel und Text als JSON
            body: JSON.stringify({ title, text })
        });

        // Eingaben zurücksetzen
        title = '';
        text = '';

        // Liste aktualisieren
        loadDocuments();
    }

    // Suche im Backend
    async function search() {
        const res = await fetch(`/api/documents?q=${searchQuery}`);
        documents = await res.json();
    }

    // Öffnet ein Kapitel
    function openDocument(id) {

        // Wenn Suche aktiv → Highlight-Wörter über URL übergeben
        if (searchQuery.trim() !== '') {
            const words = searchQuery
                .toLowerCase()
                .split(/\s+/) // mehrere Suchwörter trennen
                .join(',');

            goto(`/documents/${id}?highlight=${words}`);
        } else {
            goto(`/documents/${id}`);
        }
    }

    // Wird automatisch ausgeführt wenn die Seite geladen wird
    onMount(loadDocuments);
</script>

<svelte:head>
    <!-- Google Fonts für Buch-Optik -->
    <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=EB+Garamond&display=swap" rel="stylesheet">
</svelte:head>

<!-- Hauptseite (Layout wie eine Buchseite) -->
<div class="min-h-screen bg-amber-200 flex justify-center py-16 px-6">

    <div class="relative bg-amber-50 max-w-5xl w-full p-16 shadow-2xl border border-amber-300">

        <!-- Buchrücken links -->
        <div class="absolute left-0 top-0 h-full w-6 bg-amber-700 shadow-inner"></div>

        <!-- Titel -->
        <h1 class="text-5xl text-center mb-16 tracking-widest font-[Cinzel]">
           Cookbook
        </h1>

        <!-- Kapitel hinzufügen -->
        <h2 class="text-2xl border-b border-amber-400 pb-2 mb-6 font-semibold">
            Add chapter
        </h2>

        <!-- Titel Eingabe -->
        <input
            class="w-full bg-transparent border-b border-amber-600 p-2 mb-4 outline-none"
            placeholder="Title of Chapter..."
            bind:value={title}
        />

        <!-- Kapitel Text -->
        <textarea
            rows="5"
            class="w-full bg-transparent border-b border-amber-600 p-2 mb-6 outline-none"
            placeholder="Text of Chapter..."
            bind:value={text}
        ></textarea>

        <!-- Speichern Button -->
        <button
            type="button"
            on:click={save}
            class="bg-amber-700 text-white px-6 py-2 hover:bg-amber-900 transition"
        >
            Save
        </button>

        <!-- Suche -->
        <h2 class="text-2xl border-b border-amber-400 pb-2 mt-16 mb-6 font-semibold">
            Search in book
        </h2>

        <div class="flex gap-4 mb-10">
            <input
                class="flex-1 bg-transparent border-b border-amber-600 p-2 outline-none"
                placeholder="Search Term..."
                bind:value={searchQuery}
            />

            <!-- Suche starten -->
            <button
                type="button"
                on:click={search}
                class="bg-amber-700 text-white px-6 py-2 hover:bg-amber-900 transition"
            >
                Search
            </button>
        </div>

        <!-- Inhaltsverzeichnis -->
        <h2 class="text-2xl border-b border-amber-400 pb-2 mb-8 font-semibold">
            Table of Contents
        </h2>

        <div class="space-y-4">

            <!-- Alle Kapitel anzeigen -->
            {#each documents as doc, i}
                <button
                    type="button"
                    on:click={() => openDocument(doc.id)}
                    class="w-full text-left flex justify-between border-b border-dotted border-amber-400 pb-2 hover:pl-4 transition-all"
                >
                    <span>
                        Kapitel {i + 1}: {doc.title}
                    </span>

                    <!-- Relevanzscore bei Suche -->
                    {#if doc.score}
                        <span class="text-amber-700 text-sm">
                            Relevanz: {doc.score}
                        </span>
                    {/if}
                </button>
            {/each}

        </div>

    </div>
</div>