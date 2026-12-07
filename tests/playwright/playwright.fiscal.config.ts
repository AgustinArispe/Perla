import config from './playwright.commercial-navigation.config';
export default {...config,testMatch:'**/fiscal.spec.ts',use:{...config.use,...(process.env.PERLA_TEST_CHROME?{channel:'chrome'}:{})}};
