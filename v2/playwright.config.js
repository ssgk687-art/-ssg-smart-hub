const {defineConfig}=require('@playwright/test');
const android=(width,height,deviceScaleFactor=2.75)=>({browserName:'chromium',viewport:{width,height},screen:{width,height},deviceScaleFactor,isMobile:true,hasTouch:true});
module.exports=defineConfig({
 testDir:'./tests',timeout:30000,expect:{timeout:7000},
 reporter:[['list'],['html',{outputFolder:'playwright-report',open:'never'}]],
 use:{baseURL:'http://127.0.0.1:4173',acceptDownloads:true,trace:'retain-on-failure',screenshot:'only-on-failure',video:'retain-on-failure'},
 projects:[
  {name:'android-compact-320',use:android(320,720,2)},
  {name:'android-standard-360',use:android(360,800,2.75)},
  {name:'android-modern-393',use:android(393,873,3)},
  {name:'android-large-412',use:android(412,915,3)}
 ],
 webServer:{command:'npx http-server . -p 4173 -a 127.0.0.1 -c-1',cwd:'..',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI,timeout:15000}
});
