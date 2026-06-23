/**
 * 北京高中物理学习平台 - 主交互逻辑
 * Navigation, Search, UI Controls
 */

document.addEventListener('DOMContentLoaded', function() {

  // ========== Sidebar Navigation ==========
  const sectionTitles = document.querySelectorAll('.nav-section-title');
  sectionTitles.forEach(title => {
    title.addEventListener('click', function() {
      const section = this.parentElement;
      section.classList.toggle('collapsed');
      // Save state
      saveSidebarState();
    });
  });

  // Restore sidebar state
  function restoreSidebarState() {
    try {
      const saved = JSON.parse(localStorage.getItem('physics-sidebar-state') || '[]');
      sectionTitles.forEach(title => {
        const section = title.parentElement;
        const sectionIndex = Array.from(section.parentElement.children).indexOf(section);
        if (saved.includes(sectionIndex)) {
          section.classList.add('collapsed');
        }
      });
    } catch(e) {}
  }

  function saveSidebarState() {
    const collapsed = [];
    sectionTitles.forEach((title, i) => {
      const section = title.parentElement;
      if (section.classList.contains('collapsed')) {
        collapsed.push(i);
      }
    });
    localStorage.setItem('physics-sidebar-state', JSON.stringify(collapsed));
  }

  // Active link tracking
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('[data-section]');

  function updateActiveLink() {
    let currentSection = '';
    const scrollY = window.scrollY + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      if (scrollY >= top) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + currentSection) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink);
  updateActiveLink();

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
          document.querySelector('.sidebar').classList.remove('open');
        }
      }
    });
  });

  // ========== Mobile Menu ==========
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const sidebar = document.querySelector('.sidebar');

  if (mobileBtn) {
    mobileBtn.addEventListener('click', function() {
      sidebar.classList.toggle('open');
    });
  }

  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', function(e) {
    if (window.innerWidth <= 768 &&
        !sidebar.contains(e.target) &&
        e.target !== mobileBtn &&
        !mobileBtn.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });

  // ========== Search ==========
  const searchInput = document.getElementById('global-search');
  const searchOverlay = document.getElementById('search-overlay');
  const searchModalInput = document.getElementById('search-modal-input');
  const searchResults = document.getElementById('search-results');
  const searchClose = document.getElementById('search-close');
  const searchBtn = document.getElementById('search-btn');

  // Build search index from page content
  function buildSearchIndex() {
    const index = [];
    document.querySelectorAll('[data-searchable]').forEach(el => {
      index.push({
        id: el.getAttribute('id') || '',
        title: el.getAttribute('data-title') || el.querySelector('h2, h3')?.textContent || '',
        content: el.textContent.substring(0, 300),
        element: el
      });
    });
    return index;
  }

  const searchIndex = buildSearchIndex();

  function doSearch(query) {
    if (!searchResults) return;
    const q = query.toLowerCase().trim();

    if (q.length < 1) {
      searchResults.innerHTML = '<div class="search-empty">输入关键词搜索知识点...</div>';
      return;
    }

    const results = searchIndex.filter(item => {
      return item.title.toLowerCase().includes(q) ||
             item.content.toLowerCase().includes(q);
    });

    if (results.length === 0) {
      searchResults.innerHTML = '<div class="search-empty">未找到相关知识点，试试其他关键词</div>';
      return;
    }

    searchResults.innerHTML = results.slice(0, 20).map(r => `
      <a href="#${r.id}" class="search-result-item">
        <div class="result-title">${highlightMatch(r.title.substring(0, 60), q)}</div>
        <div class="result-preview">${highlightMatch(r.content.substring(0, 100), q)}...</div>
      </a>
    `).join('');

    // Click handler
    searchResults.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
        closeSearch();
      });
    });
  }

  function highlightMatch(text, query) {
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark style="background:#fde047;padding:0 2px;border-radius:2px;">$1</mark>');
  }

  function openSearch() {
    if (searchOverlay) {
      searchOverlay.style.display = 'block';
      if (searchModalInput) {
        searchModalInput.value = '';
        setTimeout(() => searchModalInput.focus(), 100);
      }
      doSearch('');
    }
  }

  function closeSearch() {
    if (searchOverlay) {
      searchOverlay.style.display = 'none';
    }
  }

  if (searchInput) {
    searchInput.addEventListener('focus', openSearch);
    searchInput.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closeSearch();
    });
  }

  if (searchModalInput) {
    searchModalInput.addEventListener('input', function() {
      doSearch(this.value);
    });
    searchModalInput.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closeSearch();
    });
  }

  if (searchClose) {
    searchClose.addEventListener('click', closeSearch);
  }

  if (searchOverlay) {
    searchOverlay.addEventListener('click', function(e) {
      if (e.target === this) closeSearch();
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', openSearch);
  }

  // Ctrl/Cmd+K to search
  document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openSearch();
    }
  });

  // ========== Dark Mode Toggle ==========
  const darkToggle = document.getElementById('dark-toggle');
  if (darkToggle) {
    // Load saved preference
    if (localStorage.getItem('physics-dark-mode') === 'true') {
      document.body.classList.add('dark');
      darkToggle.textContent = '☀️ 亮色';
    }

    darkToggle.addEventListener('click', function() {
      document.body.classList.toggle('dark');
      const isDark = document.body.classList.contains('dark');
      localStorage.setItem('physics-dark-mode', isDark);
      this.textContent = isDark ? '☀️ 亮色' : '🌙 暗色';
    });
  }

  // ========== Reading Progress ==========
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    window.addEventListener('scroll', function() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = Math.min(progress, 100) + '%';
    });
  }

  // ========== Topic Card Click ==========
  document.querySelectorAll('.topic-card[data-target]').forEach(card => {
    card.addEventListener('click', function() {
      const targetId = this.getAttribute('data-target');
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ========== Flash Card Toggle ==========
  document.querySelectorAll('.flash-card').forEach(card => {
    card.addEventListener('click', function() {
      this.classList.toggle('flipped');
    });
  });

  // ========== Print Button ==========
  const printBtn = document.getElementById('print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function() {
      window.print();
    });
  }

  // ========== Back to Top ==========
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', function() {
      backToTop.style.display = window.scrollY > 500 ? 'flex' : 'none';
    });
    backToTop.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ========== Initialize ==========
  restoreSidebarState();
  updateActiveLink();

  // Initialize physics animations
  if (typeof PhysicsAnimations !== 'undefined') {
    window._animCleanup = PhysicsAnimations.initAll();
  }

  console.log('📚 北京高中物理学习平台已就绪');
  console.log('   - ' + document.querySelectorAll('.nav-links a').length + ' 个知识点导航');
  console.log('   - ' + document.querySelectorAll('[data-section]').length + ' 个内容章节');
  console.log('   - 快捷键: Ctrl+K 快速搜索');
});
