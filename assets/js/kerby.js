function initKerbyReference() {
    var input = document.getElementById('kerbyReferenceSearch');
    if (!input) return;
    var sections = Array.from(document.querySelectorAll('[data-reference]'));
    var indexLinks = Array.from(document.querySelectorAll('.kerby-topic-index a'));
    var searchable = sections.map(function (section) {
        return section.textContent.toLocaleLowerCase();
    });
    var status = document.getElementById('kerbySearchStatus');

    function filter() {
        var terms = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
        var count = 0;
        sections.forEach(function (section, index) {
            var matches = terms.every(function (term) { return searchable[index].includes(term); });
            section.hidden = !matches;
            indexLinks[index].hidden = !matches;
            if (matches) count++;
        });
        status.textContent = terms.length === 0 ? 'Browse all ' + count + ' topics below.' :
            count === 0 ? 'No matching topics. Try another word, or clear the search.' :
            count + (count === 1 ? ' matching topic.' : ' matching topics.');
        document.body.dispatchEvent(new CustomEvent('layoutChanged'));
    }

    function showLinkedTopic() {
        var target = document.getElementById(location.hash.slice(1));
        if (target && target.matches('[data-reference]') && target.hidden) {
            input.value = '';
            filter();
            target.scrollIntoView();
        }
    }

    input.closest('.kerby-search').hidden = false;
    input.addEventListener('input', filter);
    document.getElementById('kerbySearchClear').addEventListener('click', function () {
        input.value = '';
        filter();
        input.focus();
    });
    window.addEventListener('hashchange', showLinkedTopic);
    window.addEventListener('pageshow', function () { filter(); showLinkedTopic(); });
    filter();
    showLinkedTopic();
}

// /kerby/whats-new/ fetches its notes from changelog.html, which the plugin repo's release
// script generates from CHANGELOG.md - kept out of the page so it isn't carrying a
// generated history that grows every release. Same-origin, so the CSP's
// connect-src 'self' already allows it. no-cache revalidates rather than refetching,
// so a visitor right after a release sees the new notes, not a cached copy.
function initKerbyChangelog() {
    var container = document.getElementById('kerbyChangelog');
    if (!container) return;

    fetch('/kerby/changelog.html', { cache: 'no-cache' }).then(function (response) {
        if (!response.ok) throw new Error(response.status);
        return response.text();
    }).then(function (html) {
        container.innerHTML = html;
        // The fragment folds older versions away. On a page that is only the history,
        // show all of it.
        container.querySelectorAll('details').forEach(function (details) {
            details.open = true;
        });
    }).catch(function () {
        // A link rather than an error message: the notes still exist, the fetch just failed.
        container.innerHTML = '<p class="text-lg font-light pt-4"><a href="/kerby/changelog.html" ' +
            'class="link-underline">Read the changelog</a></p>';
    }).then(function () {
        document.body.dispatchEvent(new CustomEvent('layoutChanged'));
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initKerbyReference);
    document.addEventListener('DOMContentLoaded', initKerbyChangelog);
} else {
    initKerbyReference();
    initKerbyChangelog();
}
