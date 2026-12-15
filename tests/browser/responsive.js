export function inspectResponsiveLayout() {
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight;
  const failures = [];
  if (document.documentElement.scrollWidth > viewportWidth + 2) failures.push('Page overflows horizontally');
  const visible = element => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    for (let parent = element; parent; parent = parent.parentElement) {
      if (Number(getComputedStyle(parent).opacity) === 0) return false;
    }

    return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
  };
  const canScrollHorizontally = element => {
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(parent).overflowX) && parent.scrollWidth > parent.clientWidth) return true;
    }
    return false;
  };
  const dialogOpen = document.querySelector('[role="dialog"]') !== null;
  const content = dialogOpen ? [] : document.querySelectorAll('main h1, main h2, main p, main button, header button, header a, #floating-navigation button, #floating-navigation a, #floating-navigation summary');
  for (const element of content) {
    if (!visible(element) || canScrollHorizontally(element)) continue;
    const rect = element.getBoundingClientRect();
    if (rect.left < -2 || rect.right > viewportWidth + 2) {
      failures.push(`Clipped content: ${element.textContent?.trim().slice(0, 60)}`);
    }
  }
  const buttons = [...document.querySelectorAll('header button, header a')].filter(visible);
  const solutionsTrigger = [...document.querySelectorAll('header nav button')]
    .find(button => button.parentElement?.classList.contains('group'));
  const solutionsDropdown = solutionsTrigger?.nextElementSibling;
  if (solutionsTrigger && solutionsDropdown instanceof HTMLElement && visible(solutionsDropdown) &&
      getComputedStyle(solutionsDropdown).pointerEvents !== 'none') {
    const firstItem = solutionsDropdown.querySelector('a, button');
    if (firstItem) {
      const triggerRect = solutionsTrigger.getBoundingClientRect();
      const itemRect = firstItem.getBoundingClientRect();
      const x = triggerRect.left + triggerRect.width / 2;
      for (let y = triggerRect.bottom + 0.5; y < itemRect.top; y += 1) {
        const target = document.elementFromPoint(x, y);
        if (!target || !solutionsTrigger.parentElement.contains(target)) {
          failures.push('Solutions dropdown has a gap in its pointer path');
          break;
        }
      }
    }
  }
  for (let i = 0; i < buttons.length; i++) {
    for (let j = i + 1; j < buttons.length; j++) {
      const first = buttons[i].getBoundingClientRect();
      const second = buttons[j].getBoundingClientRect();
      if (Math.min(first.right, second.right) - Math.max(first.left, second.left) > 2 &&
          Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > 2) {
        failures.push(`Overlapping navigation: ${buttons[i].textContent} / ${buttons[j].textContent}`);
      }
    }
  }
  for (const dialog of document.querySelectorAll('[role="dialog"]')) {
    const rect = dialog.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > viewportHeight || rect.left < 0 || rect.right > viewportWidth) {
      failures.push('Dialog extends outside the viewport');
    }
    const badge = document.querySelector('textPath[href="#textCircleHero"]')?.closest('button');
    const architectureAction = [...document.querySelectorAll('main button')]
      .find(button => ['Architecture', '底层原理', '底層原理'].includes(button.textContent.trim()));
    if (!dialogOpen && badge && architectureAction && visible(badge) && visible(architectureAction)) {
      const first = badge.getBoundingClientRect();
      const second = architectureAction.getBoundingClientRect();
      if (Math.min(first.right, second.right) - Math.max(first.left, second.left) > 2 &&
          Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > 2) {
        failures.push('Rotating badge covers the architecture action');
      }
    }
    if (dialog.scrollWidth > dialog.clientWidth + 2) failures.push('Dialog overflows horizontally');
  }
  const consent = document.querySelector('aside.fixed');
  const dock = document.querySelector('#floating-navigation nav');
  if (dock) {
    const bounds = dock.getBoundingClientRect();
    const controls = [...dock.children].map(element => element.tagName === 'DETAILS' ? element.querySelector('summary') : element).filter(element => element && visible(element));
    for (const control of controls) {
      const rect = control.getBoundingClientRect();
      if (rect.width < 44 || rect.height < 44) failures.push('Bottom dock touch target is smaller than 44px');
      if (rect.left < bounds.left || rect.right > bounds.right) failures.push('Bottom dock control extends beyond its glass container');
    }
  }
  if (consent && dock) {
    if (consent.getBoundingClientRect().bottom > dock.getBoundingClientRect().top) {
      failures.push('Consent banner covers the bottom dock');
    }
  }
  return failures;
}

export async function verifyMobileMenu() {
  const toggle = document.querySelector('header button[aria-controls="nav-mobile"]');
  if (!toggle || getComputedStyle(toggle).display === 'none') throw new Error('Mobile navigation requires a visible toggle.');
  const settled = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const menu = document.getElementById('nav-mobile');
  if (!menu || toggle.getAttribute('aria-expanded') !== 'true') throw new Error('Clicking the replaced menu icon must leave navigation open.');
  for (const industry of ['legal', 'healthcare', 'finance']) {
    if (!menu.querySelector(`a[href*="solutions/${industry}"]`)) throw new Error(`Mobile industry link is missing: ${industry}`);
  }
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await settled();
  if (document.getElementById('nav-mobile') || document.activeElement !== toggle) throw new Error('Escape must close mobile navigation and restore toggle focus.');
  return { opened: true, industryLinks: 3, escapeClosed: true, focusRestored: true };
}
