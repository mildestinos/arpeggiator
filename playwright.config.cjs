const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({
 testDir:'./tests/browser',
 use:{baseURL:'http://127.0.0.1:8000',headless:true},
 webServer:{command:'python3 -m http.server 8000',url:'http://127.0.0.1:8000',reuseExistingServer:true},
 projects:[{name:'desktop',use:{viewport:{width:1280,height:900}}},{name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}]
});
