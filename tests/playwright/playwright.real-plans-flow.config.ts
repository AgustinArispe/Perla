import { defineConfig } from '@playwright/test';
const plans = ['NEGRA','NACAR','DORADA'];
export default defineConfig({testDir:'../web-e2e',testMatch:'**/real-plans-flow.spec.ts',workers:1,outputDir:'../../test-results/real-plans-flow',
projects:plans.map((name,index)=>({name,use:{baseURL:`http://localhost:${3221+index}`,trace:'retain-on-failure'}})),
webServer:plans.map((plan,index)=>({command:'node scripts/web-real-plans-test-server.mjs',env:{PERLA_TEST_PLAN:plan,BOCHA_WEB_TEST_PORT:String(3221+index)},url:`http://localhost:${3221+index}/api/v1/health`,reuseExistingServer:false,timeout:30000}))});
