const {test,expect}=require('@playwright/test');
test('abas, biblioteca, favoritos e layout sem ativar áudio',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page).toHaveTitle('Venancio Arpeggiator Studio 5.0');
 await expect(page.locator('footer')).toContainText('Autor: Felipe Venâncio');
 await expect(page.locator('footer').getByRole('link',{name:'felipevenancio@gmail.com'})).toHaveAttribute('href','mailto:felipevenancio@gmail.com');
 for(const name of ['Tocar','Arpejo','Ritmo','Mixer','Música','Biblioteca','MIDI','Aprender']){
  const button=page.locator('nav').getByRole('button',{name,exact:true});await button.click();await expect(button).toHaveAttribute('aria-pressed','true');
 }
 await page.locator('nav').getByRole('button',{name:'Biblioteca'}).click();
 await page.getByLabel('Nome do projeto').fill('Projeto de teste');
 await page.getByRole('button',{name:'Salvar como novo'}).click();
 await expect(page.locator('.studio-list-row.active')).toContainText('Projeto de teste');
 await page.getByRole('button',{name:'Favoritar timbre atual'}).click();
 await expect(page.getByRole('button',{name:'Usar',exact:true})).toBeVisible();
 await page.reload();
 await page.locator('nav').getByRole('button',{name:'Biblioteca'}).click();
 await expect(page.locator('.studio-list-row.active')).toContainText('Projeto de teste');
 expect(errors).toEqual([]);
});

test('curso direto, progresso e persistência',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/#aprender');
 await expect(page.getByRole('heading',{name:'Aprender · curso prático'})).toBeVisible();
 await expect(page.locator('.learn-lesson')).toHaveCount(10);
 await page.getByRole('button',{name:'Concluir exercício 1',exact:true}).click();
 await expect(page.locator('.learn-stats')).toContainText('1 de 10');
 await page.reload();
 await expect(page.locator('.learn-stats')).toContainText('1 de 10');
 await page.getByRole('button',{name:'Desfazer conclusão do exercício 1',exact:true}).click();
 await expect(page.locator('.learn-stats')).toContainText('0 de 10');
 expect(errors).toEqual([]);
});

test('versão original 4.0 permanece independente',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/original/');
 await expect(page).toHaveTitle('Venancio Arpeggiator 4.0');
 await expect(page.locator('nav').getByRole('button',{name:'Aprender',exact:true})).toHaveCount(0);
 await expect(page.locator('nav button')).toHaveCount(5);
 expect(errors).toEqual([]);
});

test('versão Simples carrega banco de instrumentos sem iniciar reprodução',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/simples/');
 await expect(page).toHaveTitle('Venancio Arpeggiator · Simples');
 await expect(page.locator('#sample-status')).toHaveText('Timbre por amostra · IA');
 await expect(page.locator('#presets').getByRole('button',{name:'Violão'})).toHaveAttribute('aria-pressed','true');
 await page.locator('#presets').getByRole('button',{name:'Baixo',exact:true}).click();
 await expect(page.locator('#sample-status')).toHaveText('Timbre por amostra · IA');
 await page.locator('#sets').getByRole('button',{name:'Original',exact:true}).click();
 await expect(page.locator('#presets').getByRole('button',{name:'Vidro'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Tocar',exact:true})).toBeVisible();
 expect(errors).toEqual([]);
});

test('PWA Simples possui manifesto e controle de instalação',async({page})=>{
 await page.goto('/simples/');
 await expect(page.locator('link[rel=manifest]')).toHaveAttribute('href','./manifest.json');
 await expect(page.getByRole('button',{name:'Instalar aplicativo'})).toBeVisible();
 const manifest=await page.request.get('/simples/manifest.json');
 expect(manifest.ok()).toBeTruthy();
 expect((await manifest.json()).display).toBe('standalone');
});
