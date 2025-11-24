const $form = $('#filterForm');
const form = $form[0];
const $list = $('#gameList');
const $resultCount = $('.result-count');
const isAuthenticated = $('body').attr('data-authenticated') === 'true';

if ($form.length && $list.length) {
    $form.on('change', handleSubmit);

    $form.on('keyup', function (event) {
        if ($(event.target).is('input[name="search"]')) {
            clearTimeout($.data(form, 'timer'));
            $.data(form, 'timer', setTimeout(handleSubmit, 300));
        }
    });

    $form.on('submit', function (event) {
        event.preventDefault();
        handleSubmit();
    });

    handleSubmit();
}

// Note: modal behaviour removed for homepage automatic display. Require-auth links
// will now follow their href (typically `access.php?redirect=...`) which handles
// redirecting non-authenticated users to the login flow.

async function handleSubmit() {
    const params = new URLSearchParams(new FormData(form));
    const response = await fetch(`api/games.php?${params.toString()}`);
    const payload = await response.json();
    renderGames(payload.data || []);
    if ($resultCount.length) {
        $resultCount.text(`${payload.count} jeu(x) trouvé(s)`);
    }
}

function escapeHtml(unsafe) {
    if (unsafe == null) return '';
    return String(unsafe)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function renderGames(games) {
    if (!games.length) {
        $list.html('<p class="empty">Aucun jeu ne correspond à votre recherche.</p>');
        return;
    }

    const html = games
        .map((game) => {
            const detailUrl = `game.php?id=${String(game.id)}`;
            const cover = escapeHtml(game.cover_url);
            const title = escapeHtml(game.title);
            const genre = escapeHtml(game.genre);
            const size = escapeHtml(game.file_size);
            const year = escapeHtml(game.release_year);
            const desc = escapeHtml(truncate(game.description, 140));

            return `
            <article class="game-card">
                <img src="${cover}" alt="Couverture de ${title}">
                <div class="game-meta">
                    <span class="genre">${genre}</span>
                    <span class="size">${size}</span>
                    <span class="year">${year}</span>
                </div>
                <h3>${title}</h3>
                <p>${desc}</p>
                <div class="card-actions">
                    <a class="btn btn-ghost" href="${escapeHtml(detailUrl)}">Voir la fiche</a>
                    ${renderDownloadAction(detailUrl)}
                    ${renderFavoriteButton(game)}
                </div>
            </article>
        `;
        })
        .join('');

    $list.html(html);
}

function truncate(text, limit) {
    if (!text) return '';
    if (text.length <= limit) return text;
    return `${text.slice(0, limit)}...`;
}

function renderDownloadAction(detailUrl) {
    if (isAuthenticated) {
        return `<a class="btn" href="${detailUrl}#telechargement">Télécharger</a>`;
    }

    return `<a class="btn btn-outline require-auth" href="access.php?redirect=${encodeURIComponent(detailUrl)}" data-redirect="${detailUrl}">Télécharger</a>`;
}

// openAuthModal/closeAuthModal removed: homepage should not auto-show the auth modal.

function renderFavoriteButton(game) {
    // when server doesn't provide favorite state in AJAX, render neutral button
    const label = '♡ Ajouter';
    return `<button class="btn btn-outline favorite-btn" data-game-id="${escapeHtml(game.id)}" aria-pressed="false">${label}</button>`;
}

// Global delegation for favorite buttons
$(document).on('click', '.favorite-btn', async function (event) {
    const $el = $(this);
    const gameId = $el.data('game-id');
    if (!gameId) return;

    // If not authenticated, follow existing require-auth behavior: redirect to access
    if (!isAuthenticated) {
        const redirect = encodeURIComponent(`game.php?id=${gameId}`);
        window.location.href = `access.php?redirect=${redirect}`;
        return;
    }

    // optimistic UI
    const wasFav = $el.hasClass('favorited');
    $el.prop('disabled', true);
    try {
        const formData = new FormData();
        formData.append('action', 'toggle');
        formData.append('game_id', gameId);

        const res = await fetch('api/favorites.php', {
            method: 'POST',
            body: formData,
        });
        const payload = await res.json();
        if (payload.status === 'added') {
            $el.addClass('favorited');
            $el.attr('aria-pressed', 'true');
            $el.text('♥ Favori');
        } else if (payload.status === 'removed') {
            $el.removeClass('favorited');
            $el.attr('aria-pressed', 'false');
            $el.text('♡ Ajouter');
        }
    } catch (err) {
        console.error(err);
    } finally {
        $el.prop('disabled', false);
    }
});

