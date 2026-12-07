const {test,expect}=require('@playwright/test');
const fs=require('fs');
test('capture final dashboard desktop and mobile previews',async({page},testInfo)=>{
 await page.goto('/');
 await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
 fs.mkdirSync('dashboard-previews',{recursive:true});
 const isMobile=testInfo.project.name.includes('mobile');
 await page.setViewportSize(isMobile?{width:390,height:844}:{width:1440,height:1000});
 await page.screenshot({path:isMobile?'dashboard-previews/main-dashboard-mobile.png':'dashboard-previews/main-dashboard-desktop.png',fullPage:true});
});
