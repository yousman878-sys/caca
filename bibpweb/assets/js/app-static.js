const GAMES = [
    {
        id: 1,
        title: 'Elden Ring',
        description: 'Un action-RPG en monde ouvert signé FromSoftware offrant quêtes épiques, combats exigeants et exploration libre des Terres Interdites.',
        genre: 'Action-RPG',
        file_size: 'Grand',
        release_year: 2022,
        platform: 'PC',
        developer: 'FromSoftware',
        publisher: 'Bandai Namco',
        cover_url: '../assets/img/elden-ring.jpg',
        download_url: 'https://example.com/download/elden-ring'
    },
    {
        id: 2,
        title: 'Stardew Valley',
        description: 'Simulateur de ferme relaxant mêlant agriculture, artisanat, relations sociales et exploration de mines générées procéduralement.',
        genre: 'Simulation',
        file_size: 'Petit',
        release_year: 2016,
        platform: 'PC',
        developer: 'ConcernedApe',
        publisher: 'ConcernedApe',
        cover_url: '../assets/img/stardew-valley.jpg',
        download_url: 'https://example.com/download/stardew-valley'
    },
    {
        id: 3,
        title: 'Hades',
        description: 'Rogue-lite nerveux dans lequel Zagreus tente de quitter les Enfers avec l’aide des dieux de l’Olympe.',
        genre: 'Rogue-lite',
        file_size: 'Moyen',
        release_year: 2020,
        platform: 'PC',
        developer: 'Supergiant Games',
        publisher: 'Supergiant Games',
        cover_url: '../assets/img/hades.jpg',
        download_url: 'https://example.com/download/hades'
    },
    {
        id: 4,
        title: 'The Witcher 3: Wild Hunt',
        description: 'RPG narratif réputé pour son monde ouvert dense, ses quêtes écrites et ses combats au sabre de sorceleur.',
        genre: 'RPG',
        file_size: 'Grand',
        release_year: 2015,
        platform: 'PC',
        developer: 'CD Projekt Red',
        publisher: 'CD Projekt',
        cover_url: '../assets/img/witcher3.jpg',
        download_url: 'https://example.com/download/witcher3'
    },
    {
        id: 5,
        title: 'Celeste',
        description: 'Plateformer exigeant mais bienveillant, centré sur l’ascension d’une montagne et une narration touchante.',
        genre: 'Plateforme',
        file_size: 'Petit',
        release_year: 2018,
        platform: 'PC',
        developer: 'Matt Makes Games',
        publisher: 'Matt Makes Games',
        cover_url: '../assets/img/celeste.jpg',
        download_url: 'https://example.com/download/celeste'
    },
    {
        id: 6,
        title: 'Forza Horizon 5',
        description: 'Jeu de course arcade en monde ouvert situé au Mexique, proposant des centaines de véhicules et événements multijoueur.',
        genre: 'Course',
        file_size: 'Grand',
        release_year: 2021,
        platform: 'PC',
        developer: 'Playground Games',
        publisher: 'Xbox Game Studios',
        cover_url: '../assets/img/forza5.jpg',
        download_url: 'https://example.com/download/forza5'
    },
    {
        id: 7,
        title: 'Hollow Knight',
        description: 'Metroidvania atmosphérique rempli de secrets, avec combats précis et direction artistique soignée.',
        genre: 'Metroidvania',
        file_size: 'Moyen',
        release_year: 2017,
        platform: 'PC',
        developer: 'Team Cherry',
        publisher: 'Team Cherry',
        cover_url: '../assets/img/hollow-knight.jpg',
        download_url: 'https://example.com/download/hollow-knight'
    },
    {
        id: 8,
        title: 'Disco Elysium',
        description: 'RPG narratif centré sur des dialogues à embranchements, jouable sans combats traditionnels, dans une atmosphère rétro-futuriste.',
        genre: 'RPG',
        file_size: 'Moyen',
        release_year: 2019,
        platform: 'PC',
        developer: 'ZA/UM',
        publisher: 'ZA/UM',
        cover_url: '../assets/img/disco-elysium.jpg',
        download_url: 'https://example.com/download/disco-elysium'
    }
];

const $form = $('#filterForm');
const form = $form[0];
const $list = $('#gameList');
const $resultCount = $('.result-count');
const $yearSpan = $('#year');
const $authModal = $('#authModal');
const $authModalLogin = $('#authModalLogin');
const $authModalSignup = $('#authModalSignup');
const isAuthenticated = $('body').attr('data-authenticated') === 'true';

$(document).ready(() => {
    if (!$form.length || !$list.length) return;

    populateFilters();
    attachListeners();
    updateYear();
    renderGames(GAMES);
});

if (!isAuthenticated) {
    // Handle clicks on elements requiring authentication
    $(document).on('click', '.require-auth', function (event) {
        event.preventDefault();
        const redirect = $(this).data('redirect') || '';
        openAuthModal(redirect);
    });

    // Close modal when clicking overlay or elements with data-auth-close
    $(document).on('click', function (event) {
        const target = event.target;
        if ($authModal.length && target === $authModal[0]) {
            closeAuthModal();
        }
    });

    $(document).on('click', '[data-auth-close]', function () {
        closeAuthModal();
    });

    // Escape key to close modal
    $(document).on('keydown', function (event) {
        if (event.key === 'Escape') closeAuthModal();
    });
}

function populateFilters() {
    const genres = ['all', ...new Set(GAMES.map((game) => game.genre))].sort();
    const sizes = ['all', ...new Set(GAMES.map((game) => game.file_size))].sort();
    const years = ['all', ...new Set(GAMES.map((game) => game.release_year))].sort((a, b) => b - a);

    fillSelect('genre', genres);
    fillSelect('size', sizes);
    fillSelect('year', years);
}

function fillSelect(name, values) {
    const $select = $form.find(`select[name="${name}"]`);
    if (!$select.length) return;
    $select.empty();

    const label = name === 'genre' ? 'Genre' : name === 'size' ? 'Taille' : 'Année';
    $select.append($('<option>').val('all').text(label));

    values
        .filter((value) => value !== 'all')
        .forEach((value) => {
            $select.append($('<option>').val(value).text(value));
        });
}

function attachListeners() {
    $form.on('submit', function (event) {
        event.preventDefault();
        handleFilter();
    });

    $form.on('change', handleFilter);

    $form.on('input', 'input[name="search"]', function () {
        clearTimeout($.data(form, 'timer'));
        $.data(form, 'timer', setTimeout(handleFilter, 300));
    });
}

function handleFilter() {
    const filters = Object.fromEntries(new FormData(form));
    const filtered = GAMES.filter((game) => {
        const matchesSearch = !filters.search || game.title.toLowerCase().includes(filters.search.toLowerCase());
        const matchesGenre = filters.genre === 'all' || game.genre === filters.genre;
        const matchesSize = filters.size === 'all' || game.file_size === filters.size;
        const matchesYear = filters.year === 'all' || String(game.release_year) === filters.year;

        return matchesSearch && matchesGenre && matchesSize && matchesYear;
    });

    renderGames(filtered);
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
        updateCount(0);
        return;
    }

    const html = games
        .map((game) => {
            const detailUrl = `game.php?id=${encodeURIComponent(String(game.id))}`;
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
                    <a class="btn btn-ghost" href="${detailUrl}">Voir la fiche</a>
                    ${renderDownloadAction(game.id)}
                </div>
            </article>
        `;
        })
        .join('');

    $list.html(html);
    updateCount(games.length);
}

function truncate(text, limit) {
    if (!text) return '';
    return text.length <= limit ? text : `${text.slice(0, limit)}...`;
}

function updateCount(count) {
    if (!$resultCount.length) return;
    $resultCount.text(`${count} jeu(x) trouvé(s)`);
}

function updateYear() {
    if ($yearSpan.length) $yearSpan.text(new Date().getFullYear());
}

function renderDownloadAction(id) {
    const detailUrl = `game.php?id=${id}`;

    if (isAuthenticated) {
        return `<a class="btn" href="${detailUrl}#telechargement">Télécharger</a>`;
    }

    return `<a class="btn btn-outline require-auth" href="access.php?redirect=${encodeURIComponent(detailUrl)}" data-redirect="${detailUrl}">Télécharger</a>`;
}

function openAuthModal(redirect) {
    const encodedRedirect = encodeURIComponent(redirect);

    if (!$authModal.length || !$authModalLogin.length || !$authModalSignup.length) {
        window.location.href = `login.php?redirect=${encodedRedirect}`;
        return;
    }

    $authModalLogin.attr('href', `login.php?redirect=${encodedRedirect}`);
    $authModalSignup.attr('href', `signup.php?redirect=${encodedRedirect}`);
    $authModal.removeAttr('hidden');
    $('body').addClass('modal-open');
}

function closeAuthModal() {
    if (!$authModal.length) return;
    $authModal.attr('hidden', 'hidden');
    $('body').removeClass('modal-open');
}

