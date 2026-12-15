import type { InquiryContext } from './inquiry';

export const analyticsEvents = ['cta_click', 'form_start', 'form_success', 'form_failure', 'whitepaper_view'] as const;
export type AnalyticsEvent = (typeof analyticsEvents)[number];
const genericDetails = {
  hero: 'cta_hero', navigation: 'cta_navigation', 'home-products': 'cta_home_products',
  comparison: 'cta_comparison', 'home-contact': 'cta_home_contact',
  'product-overview': 'cta_product_overview', 'mobile-bar': 'cta_mobile_bar',
  tco: 'cta_tco', architecture: 'cta_architecture', 'floating-nav': 'cta_floating_nav',
} as const;
const productDetails = { CovarPri: 'cta_product_covarpri', EnclaveX: 'cta_product_enclavex', CovarGate: 'cta_product_covargate', CovarTeam: 'cta_product_covarteam' } as const;
const industryDetails = { legal: 'cta_industry_legal', healthcare: 'cta_industry_healthcare', finance: 'cta_industry_finance' } as const;
const audienceDetails = { executive: 'cta_audience_executive', security: 'cta_audience_security', developer: 'cta_audience_developer' } as const;
const deploymentDetails = { local: 'cta_deployment_local', 'private-cloud': 'cta_deployment_private_cloud', hybrid: 'cta_deployment_hybrid' } as const;
export const analyticsDetails = [...Object.values(genericDetails), ...Object.values(productDetails), ...Object.values(industryDetails), ...Object.values(audienceDetails), ...Object.values(deploymentDetails)];
export type AnalyticsDetail = (typeof analyticsDetails)[number];

export function inquiryAnalyticsDetail(context: InquiryContext): AnalyticsDetail {
  switch (context.source) {
    case 'product': return productDetails[context.product];
    case 'industry': return industryDetails[context.industry];
    case 'audience': return audienceDetails[context.audience];
    case 'deployment': return deploymentDetails[context.mode];
    default: return genericDetails[context.source];
  }
}
