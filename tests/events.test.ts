import assert from 'node:assert/strict';
import test from 'node:test';
import { validateWebsiteEvent } from '../server/events';
import { analyticsDetails, inquiryAnalyticsDetail } from '../src/utils/analytics-events';
import { initialInquiryNeed, inquiryRequestType, type InquiryContext } from '../src/utils/inquiry';
import { deploymentCopy, deploymentModes } from '../src/utils/deployment';
import { languages } from '../src/utils/routes';

test('inquiry events preserve the aggregate event and distinguish product success', () => {
  const context: InquiryContext = { source: 'product', product: 'CovarPri' };
  const detail = inquiryAnalyticsDetail(context);
  assert.deepEqual(validateWebsiteEvent({ event: 'cta_click', path: '/zh-cn/products/', detail }),
    { name: 'cta_click', path: '/zh-cn/products/', detailEvent: 'cta_product_covarpri' });
  assert.deepEqual(validateWebsiteEvent({ event: 'form_success', path: '/zh-cn/products/', detail }),
    { name: 'form_success', path: '/zh-cn/products/', detailEvent: 'success_product_covarpri' });
  assert.equal(initialInquiryNeed(context), 'privacy');
  const request = inquiryRequestType('zh-CN', 'privacy', context);
  assert.match(request, /保护推理中的敏感数据.*CovarPri.*产品详情/);
  for (const event of ['cta_click', 'form_start', 'form_success', 'form_failure']) {
    for (const detail of analyticsDetails) {
      const validated = validateWebsiteEvent({ event, path: '/en/', detail });
      assert.ok(validated?.detailEvent && validated.detailEvent.length <= 32, 'Detailed events must fit the existing database column.');
    }
  }
});

test('existing events remain valid but analytics reject unknown or personal detail and full URLs', () => {
  assert.deepEqual(validateWebsiteEvent({ event: 'form_success', path: '/en/' }), { name: 'form_success', path: '/en/', detailEvent: null });
  for (const input of [
    { event: 'cta_click', path: '/en/', detail: 'person@example.test' },
    { event: 'cta_click', path: '/en/?email=person@example.test', detail: 'cta_hero' },
    { event: 'cta_click', path: 'https://example.test/en/' },
    { event: 'whitepaper_view', path: '/en/', detail: 'cta_hero' },
    { event: 'unknown', path: '/en/' },
  ]) assert.equal(validateWebsiteEvent(input), null);
});

test('industry and audience requests retain localized interest rather than internal labels', () => {
  const industry: InquiryContext = { source: 'industry', industry: 'healthcare' };
  assert.match(inquiryRequestType('zh-TW', 'workflow', industry), /醫療與生命科學.*行業方案/);
  assert.match(inquiryRequestType('en', 'workflow', { source: 'audience', audience: 'developer' }), /Technology.*Professional perspective/);
  assert.equal(validateWebsiteEvent({ event: 'form_failure', path: '/zh-tw/solutions/healthcare/', detail: inquiryAnalyticsDetail(industry) })?.detailEvent,
    'failure_industry_healthcare');
});

test('restored TCO and architecture inquiries have safe distinct attribution and localized product context', () => {
  const tco: InquiryContext = { source: 'tco' };
  const architecture: InquiryContext = { source: 'architecture', product: 'EnclaveX' };
  assert.match(inquiryRequestType('zh-CN', 'workflow', tco), /TCO 成本测算/);
  assert.match(inquiryRequestType('zh-TW', 'execution', architecture), /EnclaveX.*洋蔥安全架構/);
  assert.match(inquiryRequestType('en', 'execution', architecture), /EnclaveX.*Onion security architecture/);
  assert.equal(initialInquiryNeed(architecture), 'execution');
  assert.equal(inquiryAnalyticsDetail(tco), 'cta_tco');
  assert.equal(validateWebsiteEvent({ event: 'form_success', path: '/en/products/', detail: inquiryAnalyticsDetail(architecture) })?.detailEvent, 'success_architecture');
});

test('deployment inquiries preserve selected mode with localized context and bounded analytics', () => {
  for (const lang of languages) {
    for (const mode of deploymentModes) {
      const context: InquiryContext = { source: 'deployment', mode };
      const requestType = inquiryRequestType(lang, 'workflow', context);
      assert.ok(requestType.includes(deploymentCopy[lang].modes[mode].name));
      assert.ok(requestType.length <= 200);
      assert.equal(initialInquiryNeed(context), 'workflow');
      const event = validateWebsiteEvent({ event: 'form_failure', path: '/en/products/', detail: inquiryAnalyticsDetail(context) });
      assert.equal(event?.detailEvent, `failure_deployment_${mode.replace('-', '_')}`);
      assert.ok(event && event.detailEvent && event.detailEvent.length <= 32);
    }
  }
});

test('restored floating navigation records its own inquiry source without reclassifying historical mobile events', () => {
  const context: InquiryContext = { source: 'floating-nav' };
  assert.equal(inquiryAnalyticsDetail(context), 'cta_floating_nav');
  assert.equal(inquiryAnalyticsDetail({ source: 'mobile-bar' }), 'cta_mobile_bar');
  assert.match(inquiryRequestType('zh-CN', 'workflow', context), /底部浮动导航/);
  assert.match(inquiryRequestType('en', 'workflow', context), /Floating navigation/);
  assert.equal(validateWebsiteEvent({ event: 'form_success', path: '/en/', detail: inquiryAnalyticsDetail(context) })?.detailEvent, 'success_floating_nav');
});
