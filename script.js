const API_URL = "https://api.github.com/users/";
const main = document.getElementById("main");
const input = document.getElementById("inputBox");

function formatNum(n) {
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return n;
}

async function getUser(username) {
    showLoader();
    try {
        const { data: user } = await axios.get(API_URL + username);
        const { data: repos } = await axios.get(`${API_URL}${username}/repos?sort=updated&per_page=6`);
        displayUser(user, repos);
    } catch (err) {
        if (err.response?.status === 404) showError("No user found", "Double-check the username and try again.");
        else showError("Something went wrong", "The GitHub API may be rate-limited. Try again shortly.");
    }
}

function showLoader() {
    main.innerHTML = `<div class="loader"></div>`;
}

function displayUser(user, repos) {
    const name = user.name || user.login;
    const login = user.login;

    const card = document.createElement('div');
    card.className = 'card visible';

    card.innerHTML = `
        <div class="profile-top">
          <div class="avatar-ring">
            <img src="${user.avatar_url}" alt="${name}" />
          </div>
          <div class="profile-meta">
            <h2>${name}</h2>
            <p class="profile-login">@${login}</p>
            ${user.bio ? `<p class="profile-bio">${user.bio}</p>` : ''}
            <a class="profile-link" href="https://github.com/${login}" target="_blank" rel="noopener">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
              </svg>
              github.com/${login}
            </a>
          </div>
        </div>

        <div class="stats">
          <div class="stat">
            <div class="stat-val">${formatNum(user.followers)}</div>
            <div class="stat-label">Followers</div>
          </div>
          <div class="stat">
            <div class="stat-val">${formatNum(user.following)}</div>
            <div class="stat-label">Following</div>
          </div>
          <div class="stat">
            <div class="stat-val">${formatNum(user.public_repos)}</div>
            <div class="stat-label">Repos</div>
          </div>
          ${user.public_gists ? `
          <div class="stat">
            <div class="stat-val">${formatNum(user.public_gists)}</div>
            <div class="stat-label">Gists</div>
          </div>` : ''}
        </div>

        <p class="section-label">Recent Repositories</p>
        <div id="repos"></div>
      `;

    main.innerHTML = '';
    main.appendChild(card);

    const repoContainer = document.getElementById('repos');
    if (repos.length === 0) {
        repoContainer.innerHTML = `<span style="font-size:0.85rem;color:var(--muted)">No public repositories yet.</span>`;
    } else {
        repos.slice(0, 6).forEach(repo => {
            const a = document.createElement('a');
            a.className = 'repo';
            a.href = repo.html_url;
            a.target = '_blank';
            a.rel = 'noopener';
            a.textContent = repo.name;
            repoContainer.appendChild(a);
        });
    }
}

function showError(title, detail) {
    main.innerHTML = `
        <div class="card visible error-card">
          <div class="error-icon">⚠</div>
          <h2>${title}</h2>
          <p>${detail}</p>
        </div>`;
}

input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        const username = input.value.trim();
        if (username) getUser(username);
    }
});