<script>
    import { page } from '$app/stores'; // Zugriff auf URL und Query-Parameter
    export let data; // Prop: enthält Dokument mit title und text

    let highlightedText = data.document.text; // Text, der ggf. hervorgehoben wird

    // Reaktive Funktion: läuft automatisch bei Änderung von $page.url oder data.document.text
    $: {
        // Liest URL-Parameter ?highlight=... aus
        const highlightParam = $page.url.searchParams.get('highlight');

        // Text zurücksetzen
        highlightedText = data.document.text;

        // Wenn Highlight-Wörter vorhanden sind
        if (highlightParam) {
            const words = highlightParam.split(','); // Wörter trennen

            for (const word of words) {
                if (!word) continue;

                // RegExp für alle Vorkommen (case-insensitive)
                const regex = new RegExp(`(${word})`, 'gi');

                // Vorkommen im Text durch <mark> ersetzen
                highlightedText = highlightedText.replace(
                    regex,
                    `<mark class="bg-yellow-300 px-1 rounded">$1</mark>`
                );
            }
        }
    }
</script>

<svelte:head>
    <!-- Schriftarten für Titel und Text -->
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display&family=Special+Elite&display=swap" rel="stylesheet">
</svelte:head>

<div class="min-h-screen bg-amber-200 flex items-center justify-center p-10">

    <div class="relative bg-amber-50 w-full max-w-3xl p-14 border border-amber-400 shadow-2xl">

        <!-- Branding oben rechts -->
        <div class="absolute top-6 right-10 text-xs tracking-[0.3em] text-amber-600">
            Grandma`s recipes
        </div>

        <!-- Titel des Dokuments -->
        <h1 class="text-4xl mb-8 border-b border-amber-400 pb-3 font-[Playfair_Display]">
            {data.document.title}
        </h1>

        <!-- Text mit Markierungen -->
        <div
            class="leading-8 whitespace-pre-wrap font-[Special_Elite] text-lg text-gray-800"
        >
            {@html highlightedText} <!-- HTML wird gerendert, damit <mark> sichtbar wird -->
        </div>

        <!-- Zurück-Link -->
        <a
            href="/"
            class="inline-block mt-12 border border-amber-700 px-6 py-2 text-amber-800 hover:bg-amber-800 hover:text-white transition"
        >
            ← Back
        </a>

    </div>
</div>