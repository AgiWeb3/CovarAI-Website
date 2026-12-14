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
  const content = dialogOpen ? [] : document.querySelectorAll('main h1, main h2, main p, main button, header button, .fixed.z-40 button');
  for (const element of content) {
    if (!visible(element) || canScrollHorizontally(element)) continue;
    const rect = element.getBoundingClientRect();
    if (rect.left < -2 || rect.right > viewportWidth + 2) {
      failures.push(`Clipped content: ${element.textContent?.trim().slice(0, 60)}`);
    }
  }
  const buttons = [...document.querySelectorAll('header button')].filter(visible);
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
  const dock = document.querySelector('.fixed.z-40');
  if (dock) {
    for (const button of [...dock.querySelectorAll('button')].filter(visible)) {
      const rect = button.getBoundingClientRect();
      if (rect.width < 44 || rect.height < 44) failures.push('Bottom dock touch target is smaller than 44px');
    }
  }
  if (consent && dock) {
    if (consent.getBoundingClientRect().bottom > dock.getBoundingClientRect().top) {
      failures.push('Consent banner covers the bottom dock');
    }
  }
  return failures;
}
