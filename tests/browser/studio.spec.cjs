const {test,expect}=require('@playwright/test');
test('abas, biblioteca, favoritos e layout sem ativar áudio',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page).toHaveTitle('Venancio Arpeggiator Studio 5.0');
 await expect(page.locator('footer')).toContainText('Autor: Felipe Venâncio');
 await expect(page.locator('footer').getByRole('link',{name:'felipevenancio@gmail.com'})).toHaveAttribute('href','mailto:felipevenancio@gmail.com');
 for(const name of ['Tocar','Arpejo','Ritmo','Mixer','Música','Biblioteca','MIDI']){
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
